import createError from 'http-errors';
import Recipe from '../models/Recipe.js';
import Review from '../models/Review.js';

export const getRecipeReviews = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.recipeId);
    if (!recipe) {
      return next(createError(404, 'Recipe not found'));
    }

    const reviews = await Review.find({ recipe: req.params.recipeId })
      .populate('author', 'name email')
      .sort({ createdAt: -1 });

    res.json(reviews);
  } catch (error) {
    next(error);
  }
};

export const createReview = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.recipeId);
    if (!recipe) {
      return next(createError(404, 'Recipe not found'));
    }

    const existingReview = await Review.findOne({
      recipe: req.params.recipeId,
      author: req.user.id
    });

    if (existingReview) {
      return next(createError(409, 'Review already exists for this recipe'));
    }

    const { rating, comment } = req.body;

    const review = new Review({
      recipe: req.params.recipeId,
      author: req.user.id,
      rating,
      comment
    });

    await review.save();
    await review.populate('author', 'name email');

    res.status(201).json(review);
  } catch (error) {
    next(error);
  }
};

export const updateReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return next(createError(404, 'Review not found'));
    }

    if (review.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(createError(403, 'Not authorized to update this review'));
    }

    const { rating, comment } = req.body;

    Object.assign(review, {
      ...(rating !== undefined && { rating }),
      ...(comment !== undefined && { comment })
    });

    await review.save();
    await review.populate('author', 'name email');

    res.json(review);
  } catch (error) {
    next(error);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    
    if (!review) {
      return next(createError(404, 'Review not found'));
    }

    if (req.user.role !== 'admin') {
      return next(createError(403, 'Admin access required'));
    }

    await Review.findByIdAndDelete(req.params.id);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};