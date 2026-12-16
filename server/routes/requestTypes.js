import { Router } from 'express';
import pool from '../config/db.js';
import { ok, wrap } from '../utils/http.js';

const router = Router();

router.get('/', wrap(async (req, res) => {
  const [rows] = await pool.execute(
    `SELECT id, name, description, fee, processing_days AS processingDays
       FROM request_types ORDER BY id`,
  );
  ok(res, rows.map((row) => ({ ...row, fee: Number(row.fee) })));
}));

export default router;
