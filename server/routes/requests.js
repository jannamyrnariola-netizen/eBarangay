import { Router } from 'express';
import pool from '../config/db.js';
import { ok, fail, wrap } from '../utils/http.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { validateRequestForm, validateStatusUpdate, calculateAge } from '../../public/js/utils/validators.js';
import { computeFee, computeExpectedReleaseDate } from '../../public/js/utils/fees.js';
import { STATUSES, canTransition } from '../../public/js/utils/status.js';

const router = Router();
router.use(requireAuth);

const SELECT_REQUESTS = `
  SELECT r.id, r.purpose, r.status, r.rejection_reason AS rejectionReason, r.fee,
         r.date_requested AS dateRequested, r.expected_release_date AS expectedReleaseDate,
         r.date_released AS dateReleased, t.name AS typeName,
         u.full_name AS residentName, p.purok
    FROM requests r
    JOIN request_types t ON t.id = r.request_type_id
    JOIN users u ON u.id = r.user_id
    LEFT JOIN resident_profiles p ON p.user_id = u.id`;

const present = (row) => ({ ...row, fee: Number(row.fee) });

async function findRequest(id) {
  const [rows] = await pool.execute(`${SELECT_REQUESTS} WHERE r.id = ?`, [id]);
  return rows[0] ? present(rows[0]) : null;
}

const idFrom = (req) => {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
};

// Resident: create a request. Fee and release date are computed on the server.
router.post('/', requireRole('resident'), wrap(async (req, res) => {
  const { valid, errors, values } = validateRequestForm(req.body);
  if (!valid) return fail(res, 400, 'Please fix the highlighted fields.', errors);

  const [types] = await pool.execute('SELECT id, fee, processing_days FROM request_types WHERE id = ?', [values.requestTypeId]);
  if (!types[0]) return fail(res, 400, 'Please fix the highlighted fields.', { requestTypeId: 'That document is not available.' });

  const [profiles] = await pool.execute('SELECT birthdate FROM resident_profiles WHERE user_id = ?', [req.session.user.id]);
  const age = profiles[0] ? calculateAge(profiles[0].birthdate) : null;

  const fee = computeFee(types[0].fee, age);
  const expectedReleaseDate = computeExpectedReleaseDate(new Date(), types[0].processing_days);

  const [result] = await pool.execute(
    `INSERT INTO requests (user_id, request_type_id, purpose, fee, expected_release_date)
     VALUES (?, ?, ?, ?, ?)`,
    [req.session.user.id, values.requestTypeId, values.purpose, fee, expectedReleaseDate],
  );
  ok(res, await findRequest(result.insertId), 'Request submitted.', 201);
}));

// Resident: own requests.
router.get('/mine', requireRole('resident'), wrap(async (req, res) => {
  const [rows] = await pool.execute(`${SELECT_REQUESTS} WHERE r.user_id = ? ORDER BY r.id DESC`, [req.session.user.id]);
  ok(res, rows.map(present));
}));

// Staff: counts per status.
router.get('/stats', requireRole('staff'), wrap(async (req, res) => {
  const [rows] = await pool.execute('SELECT status, COUNT(*) AS total FROM requests GROUP BY status');
  const stats = Object.fromEntries(STATUSES.map((status) => [status, 0]));
  rows.forEach((row) => { stats[row.status] = Number(row.total); });
  ok(res, stats);
}));

// Staff: all requests, optional ?status= and ?q= (resident name, document or purpose).
router.get('/', requireRole('staff'), wrap(async (req, res) => {
  const { status, q } = req.query;
  const conditions = [];
  const params = [];
  if (status) {
    if (!STATUSES.includes(status)) return fail(res, 400, 'Unknown status filter.');
    conditions.push('r.status = ?');
    params.push(status);
  }
  if (typeof q === 'string' && q.trim()) {
    conditions.push('(u.full_name LIKE ? OR t.name LIKE ? OR r.purpose LIKE ?)');
    params.push(`%${q.trim()}%`, `%${q.trim()}%`, `%${q.trim()}%`);
  }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  const [rows] = await pool.execute(`${SELECT_REQUESTS} ${where} ORDER BY r.id DESC LIMIT 200`, params);
  ok(res, rows.map(present));
}));

// Staff: move a request to its next status.
router.patch('/:id/status', requireRole('staff'), wrap(async (req, res) => {
  const id = idFrom(req);
  if (!id) return fail(res, 400, 'Invalid request id.');

  const { valid, errors, values } = validateStatusUpdate(req.body);
  if (!valid) return fail(res, 400, 'Please fix the highlighted fields.', errors);

  const current = await findRequest(id);
  if (!current) return fail(res, 404, 'Request not found.');
  if (!canTransition(current.status, values.status)) {
    return fail(res, 409, `A ${current.status} request cannot be changed to ${values.status}.`);
  }

  await pool.execute(
    `UPDATE requests
        SET status = ?, rejection_reason = ?, updated_by = ?,
            date_released = IF(? = 'Released', NOW(), date_released)
      WHERE id = ?`,
    [values.status, values.status === 'Rejected' ? values.rejectionReason : null, req.session.user.id, values.status, id],
  );
  ok(res, await findRequest(id), `Request marked ${values.status}.`);
}));

// Resident: cancel own request while it is still Pending.
router.patch('/:id/cancel', requireRole('resident'), wrap(async (req, res) => {
  const id = idFrom(req);
  if (!id) return fail(res, 400, 'Invalid request id.');

  const [rows] = await pool.execute('SELECT status FROM requests WHERE id = ? AND user_id = ?', [id, req.session.user.id]);
  if (!rows[0]) return fail(res, 404, 'Request not found.');
  if (rows[0].status !== 'Pending') return fail(res, 409, 'Only pending requests can be cancelled.');

  await pool.execute("UPDATE requests SET status = 'Cancelled' WHERE id = ?", [id]);
  ok(res, await findRequest(id), 'Request cancelled.');
}));

export default router;
