import app from './app.js'
import connectDB from './config/db.js'
import env from './config/env.js'

try {
  await connectDB()
  
  app.listen(env.PORT, () => {
    console.log(`Server running on http://localhost:${env.PORT}`)
    console.log(`API base URL: http://localhost:${env.PORT}/api`)
  })
} catch (error) {
  console.error('Failed to start server:', error)
  process.exit(1)
}
