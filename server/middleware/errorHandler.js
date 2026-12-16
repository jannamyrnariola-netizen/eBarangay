import { fail } from '../utils/http.js';

export const notFound = (req, res) => fail(res, 404, 'Not found.');

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') return fail(res, 400, 'Request body must be valid JSON.');
  console.error(err);
  if (err.code === 'ECONNREFUSED' || err.code === 'ER_BAD_DB_ERROR' || err.code === 'ER_NO_SUCH_TABLE') {
    return fail(res, 500, 'Database is not ready. Start MySQL and import database/ebarangay.sql.');
  }
  return fail(res, 500, 'Something went wrong on our side. Please try again.');
}
