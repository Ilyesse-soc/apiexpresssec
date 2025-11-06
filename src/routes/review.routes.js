import { Router } from 'express';
import { body, param } from 'express-validator';
import * as reviewController from '../controllers/review.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { requireRole } from '../middlewares/roles.js';
import { handleValidation } from '../middlewares/validate.js';

const router = Router();

const reviewValidation = [
  body('rating')
    .optional()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be an integer between 1 and 5'),
  body('comment')
    .optional()
    .isLength({ max: 1000 })
    .trim()
    .withMessage('Comment must be less than 1000 characters')
];

const paramValidation = [
  param('id')
    .isMongoId()
    .withMessage('Valid review ID is required')
];

router.patch('/:id', authenticate, paramValidation, reviewValidation, handleValidation, reviewController.updateReview);
router.delete('/:id', authenticate, requireRole('admin'), paramValidation, handleValidation, reviewController.deleteReview);

export default router;