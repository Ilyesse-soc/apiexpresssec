import { Router } from 'express';
import { body, param } from 'express-validator';
import * as recipeController from '../controllers/recipe.controller.js';
import * as reviewController from '../controllers/review.controller.js';
import { authenticate } from '../middlewares/auth.js';
import { requireRole } from '../middlewares/roles.js';
import { handleValidation } from '../middlewares/validate.js';

const router = Router();

const recipeValidation = [
  body('title')
    .isLength({ min: 2, max: 140 })
    .trim()
    .withMessage('Title must be between 2 and 140 characters'),
  body('description')
    .optional()
    .isLength({ max: 2000 })
    .trim()
    .withMessage('Description must be less than 2000 characters'),
  body('ingredients')
    .isArray({ min: 1 })
    .withMessage('At least one ingredient is required'),
  body('ingredients.*')
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Each ingredient must be a non-empty string'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .isString()
    .trim()
    .withMessage('Each tag must be a string')
];

const reviewValidation = [
  body('rating')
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
    .withMessage('Valid ID is required'),
  param('recipeId')
    .isMongoId()
    .withMessage('Valid recipe ID is required')
];

router.get('/', recipeController.getRecipes);
router.get('/:id', paramValidation, handleValidation, recipeController.getRecipeById);
router.post('/', authenticate, recipeValidation, handleValidation, recipeController.createRecipe);
router.patch('/:id', authenticate, paramValidation, recipeValidation, handleValidation, recipeController.updateRecipe);
router.delete('/:id', authenticate, requireRole('admin'), paramValidation, handleValidation, recipeController.deleteRecipe);

router.get('/:recipeId/reviews', paramValidation, handleValidation, reviewController.getRecipeReviews);
router.post('/:recipeId/reviews', authenticate, paramValidation, reviewValidation, handleValidation, reviewController.createReview);

export default router;