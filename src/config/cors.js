import cors from 'cors'
import env from './env.js'

const origins = new Set(env.CORS_ORIGINS)

const corsMiddleware = cors({
  origin: (origin, cb) => {
    if (!origin) return cb(null, true)
    if (origins.has(origin)) return cb(null, true)
    cb(new Error('CORS blocked'))
  },
  credentials: false
})

export default corsMiddleware
