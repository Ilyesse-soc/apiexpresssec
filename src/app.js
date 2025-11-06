import express from 'express'
import helmet from 'helmet'
import morgan from 'morgan'
import corsMiddleware from './config/cors.js'
import errorMiddleware from './middlewares/error.js'
import { globalLimiter } from './middlewares/rateLimit.js'
import router from './routes/index.js'

const app = express()

app.use(helmet())
app.use(morgan('combined'))
app.use(corsMiddleware)
app.use(globalLimiter)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

app.use('/api', router)

app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

app.use(errorMiddleware)

export default app
