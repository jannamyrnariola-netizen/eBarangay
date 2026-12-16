import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import session from 'express-session';
import helmet from 'helmet';
import pool from './config/db.js';
import authRoutes from './routes/auth.js';
import requestRoutes from './routes/requests.js';
import requestTypeRoutes from './routes/requestTypes.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:'],
      'upgrade-insecure-requests': null, // keeps http://localhost and LAN testing working
    },
  },
}));
app.use(express.json({ limit: '10kb' }));

if (!process.env.SESSION_SECRET) console.warn('Warning: SESSION_SECRET is not set. Copy .env.example to .env.');
app.use(session({
  name: 'ebarangay.sid',
  secret: process.env.SESSION_SECRET || 'dev-only-secret-change-me',
  resave: false,
  saveUninitialized: false,
  // For a real deployment behind HTTPS, set secure: true and use a persistent session store.
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8 },
}));

app.use('/api/auth', authRoutes);
app.use('/api/request-types', requestTypeRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api', notFound);

app.use(express.static(path.join(__dirname, '..', 'public')));
app.use(errorHandler);

const port = Number(process.env.PORT) || 3000;
app.listen(port, async () => {
  console.log(`eBarangay running at http://localhost:${port}`);
  try {
    await pool.query('SELECT 1 FROM requests LIMIT 1');
    console.log('Database connected.');
  } catch (err) {
    console.error(`Database problem: ${err.message}`);
    console.error('Start MySQL in XAMPP, then run "npm run setup" (or import database/ebarangay.sql in phpMyAdmin).');
  }
});
