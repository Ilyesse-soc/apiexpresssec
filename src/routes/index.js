import { Router } from 'express'
import authRoutes from './auth.routes.js'
import recipeRoutes from './recipe.routes.js'
import reviewRoutes from './review.routes.js'

const router = Router()

router.get('/status', (req, res) => {
  res.json({ status: 'ok' })
})

router.use('/auth', authRoutes)
router.use('/recipes', recipeRoutes)
router.use('/reviews', reviewRoutes)

export default router
