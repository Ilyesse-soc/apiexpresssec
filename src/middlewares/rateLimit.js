import rateLimit from 'express-rate-limit'

export const globalLimiter = rateLimit({ 
  windowMs: 60_000, 
  max: 100, 
  standardHeaders: true, 
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' }
})

export const authLimiter = rateLimit({ 
  windowMs: 15 * 60_000, 
  max: 10, 
  standardHeaders: true, 
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts, please try again later' },
  skipSuccessfulRequests: true
})
