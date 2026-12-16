// Uniform API response: { success, message, data }
const ok = (res, status, message, data = null) => res.status(status).json({ success: true, message, data });
const fail = (res, status, message, data = null) => res.status(status).json({ success: false, message, data });

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { ok, fail, HttpError, asyncHandler };
