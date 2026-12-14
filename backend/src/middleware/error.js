export function notFound(req, res) { res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.originalUrl}` }); }
export function errorHandler(err, _req, res, _next) {
  if (err.code === 11000) return res.status(409).json({ success: false, error: 'A record with that value already exists' });
  const status = err.statusCode || 500;
  res.status(status).json({ success: false, error: status === 500 ? 'Internal server error' : err.message });
}

