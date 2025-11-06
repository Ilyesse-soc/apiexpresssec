// src/middlewares/error.js
export default function errorMiddleware(err, req, res, next) {
  const code = err.status || err.statusCode || 500
  const msg = code === 500 && process.env.NODE_ENV !== 'development' ? 'Server error' : String(err.message || err)
  res.status(code).json({ error: msg })
}
