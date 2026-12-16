import { Router } from 'express';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';
import pool from '../config/db.js';
import { ok, fail, wrap } from '../utils/http.js';
import { requireAuth } from '../middleware/auth.js';
import { validateLogin, validateRegistration } from '../../public/js/utils/validators.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => fail(res, 429, 'Too many attempts. Please wait 15 minutes and try again.'),
});

// A fresh session id on login prevents session fixation.
const startSession = (req, user) =>
  new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.user = user;
      req.session.save((saveErr) => (saveErr ? reject(saveErr) : resolve()));
    });
  });

router.post('/register', authLimiter, wrap(async (req, res) => {
  const { valid, errors, values } = validateRegistration(req.body);
  if (!valid) return fail(res, 400, 'Please fix the highlighted fields.', errors);

  const passwordHash = await bcrypt.hash(values.password, 10);
  const connection = await pool.getConnection();
  let userId;
  try {
    await connection.beginTransaction();
    const [result] = await connection.execute(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [values.fullName, values.email, passwordHash, 'resident'],
    );
    userId = result.insertId;
    await connection.execute(
      'INSERT INTO resident_profiles (user_id, purok, address, birthdate, contact_number) VALUES (?, ?, ?, ?, ?)',
      [userId, values.purok, values.address, values.birthdate, values.contactNumber],
    );
    await connection.commit();
  } catch (err) {
    await connection.rollback();
    if (err.code === 'ER_DUP_ENTRY') {
      return fail(res, 409, 'That email is already registered.', { email: 'That email is already registered.' });
    }
    throw err;
  } finally {
    connection.release();
  }

  const user = { id: userId, fullName: values.fullName, email: values.email, role: 'resident', birthdate: values.birthdate };
  await startSession(req, user);
  return ok(res, user, 'Account created.', 201);
}));

router.post('/login', authLimiter, wrap(async (req, res) => {
  const { valid, errors, values } = validateLogin(req.body);
  if (!valid) return fail(res, 400, 'Please fix the highlighted fields.', errors);

  const [rows] = await pool.execute(
    `SELECT u.id, u.full_name, u.email, u.password_hash, u.role, p.birthdate
       FROM users u LEFT JOIN resident_profiles p ON p.user_id = u.id
      WHERE u.email = ?`,
    [values.email],
  );
  const row = rows[0];
  const matches = row ? await bcrypt.compare(values.password, row.password_hash) : false;
  if (!matches) return fail(res, 401, 'Incorrect email or password.');

  const user = { id: row.id, fullName: row.full_name, email: row.email, role: row.role, birthdate: row.birthdate };
  await startSession(req, user);
  return ok(res, user, 'Logged in.');
}));

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('ebarangay.sid');
    ok(res, null, 'Logged out.');
  });
});

router.get('/me', requireAuth, (req, res) => ok(res, req.session.user));

export default router;
