import { fail } from '../utils/http.js';

export function requireAuth(req, res, next) {
  if (!req.session.user) return fail(res, 401, 'Please log in to continue.');
  next();
}

export const requireRole = (role) => (req, res, next) =>
  req.session.user?.role === role ? next() : fail(res, 403, 'You do not have access to this.');
