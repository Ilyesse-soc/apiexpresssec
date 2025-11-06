import mongoose from 'mongoose'
import env from './env.js'

export default async function connectDB() {
  try {
    await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    })
    console.log('MongoDB connected successfully')
  } catch (error) {
    console.error('MongoDB connection failed:', error.message)
    console.log('Continuing without database connection...')
    
    // En développement, on peut continuer sans DB pour tester les routes
    if (env.NODE_ENV === 'development') {
      console.warn('⚠️  Running in development mode without database')
      return
    }
    
    // En production, on arrête l'application
    process.exit(1)
  }
}
