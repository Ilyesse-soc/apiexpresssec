import 'dotenv/config'

const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000', 10),
  MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/my_secure_api',
  JWT_SECRET: process.env.JWT_SECRET,
  CORS_ORIGINS: (process.env.CORS_ORIGINS || 'http://localhost:5173').split(',').map(s => s.trim())
}

if (!env.JWT_SECRET) throw new Error('JWT_SECRET missing')

export default env
