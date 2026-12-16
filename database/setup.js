// Creates the database and demo data by running ebarangay.sql.
// Usage: npm run setup   (or import database/ebarangay.sql in phpMyAdmin instead)
import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';

const sqlPath = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ebarangay.sql');

try {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });
  await connection.query(await fs.readFile(sqlPath, 'utf8'));
  await connection.end();
  console.log('Database "ebarangay" is ready with demo data.');
  console.log('  staff    staff@ebarangay.test / Staff1234');
  console.log('  resident juan@example.com     / Resident1234');
} catch (err) {
  console.error('Setup failed:', err.message);
  console.error('Is MySQL running (XAMPP Control Panel -> MySQL -> Start)? Check DB_* values in .env.');
  process.exit(1);
}
