import createError from 'http-errors';
import Recipe from '../models/Recipe.js';
import { paginate } from '../utils/paginator.js';

export const getRecipes = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, q, tags, sort = 'createdAt' } = req.query;
    
    const filter = {};
    
    if (q) {
      filter.$text = { $search: q };
    }
    
    if (tags) {
      const tagArray = Array.isArray(tags) ? tags : tags.split(',');
      filter.tags = { $in: tagArray };
    }

    const sortOptions = {};
    const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
    const sortDirection = sort.startsWith('-') ? -1 : 1;
    sortOptions[sortField] = sortDirection;

    const result = await paginate(Recipe, filter, {
      page: parseInt(page),
      limit: Math.min(parseInt(limit), 100),
      sort: sortOptions,
      populate: [{ path: 'author', select: 'name email' }]
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getRecipeById = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate('author', 'name email');
    
    if (!recipe) {
      return next(createError(404, 'Recipe not found'));
    }

    res.json(recipe);
  } catch (error) {
    next(error);
  }
};

export const createRecipe = async (req, res, next) => {
  try {
    const { title, description, ingredients, tags } = req.body;

    const recipe = new Recipe({
      title,
      description,
      ingredients,
      tags,
      author: req.user.id
    });

    await recipe.save();
    await recipe.populate('author', 'name email');

    res.status(201).json(recipe);
  } catch (error) {
    next(error);
  }
};

export const updateRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    
    if (!recipe) {
      return next(createError(404, 'Recipe not found'));
    }

    if (recipe.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return next(createError(403, 'Not authorized to update this recipe'));
    }

    const { title, description, ingredients, tags } = req.body;

    Object.assign(recipe, {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(ingredients !== undefined && { ingredients }),
      ...(tags !== undefined && { tags })
    });

    await recipe.save();
    await recipe.populate('author', 'name email');

    res.json(recipe);
  } catch (error) {
    next(error);
  }
};

export const deleteRecipe = async (req, res, next) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    
    if (!recipe) {
      return next(createError(404, 'Recipe not found'));
    }

    if (req.user.role !== 'admin') {
      return next(createError(403, 'Admin access required'));
    }

    await Recipe.findByIdAndDelete(req.params.id);

    res.status(204).send();
  } catch (error) {
    next(error);
  }
};