import createError from 'http-errors';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import User from '../models/User.js';

export const register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return next(createError(409, 'User already exists'));
    }

    const user = new User({ email, password, name });
    await user.save();

    res.status(201).json({
      message: 'User registered successfully',
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return next(createError(401, 'Invalid credentials'));
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return next(createError(401, 'Invalid credentials'));
    }

    const token = jwt.sign(
      { sub: user._id, role: user.role },
      env.JWT_SECRET,
      { expiresIn: '2h' }
    );

    res.json({ token });
  } catch (error) {
    next(error);
  }
};