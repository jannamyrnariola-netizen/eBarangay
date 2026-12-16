// Consistent JSON responses: { success, data, message, errors? }
export const ok = (res, data = null, message = 'OK', status = 200) =>
  res.status(status).json({ success: true, data, message });

export const fail = (res, status, message, errors) =>
  res.status(status).json({ success: false, data: null, message, ...(errors ? { errors } : {}) });

// Express 4 does not catch rejected promises, so wrap async handlers.
export const wrap = (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
