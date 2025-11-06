import mongoose from 'mongoose';

const recipeSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 140
  },
  description: {
    type: String,
    trim: true,
    maxlength: 2000
  },
  ingredients: [{
    type: String,
    required: true
  }],
  tags: [{
    type: String,
    trim: true
  }],
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

recipeSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

recipeSchema.index({ title: 'text', description: 'text' });
recipeSchema.index({ tags: 1 });
recipeSchema.index({ author: 1 });

export default mongoose.model('Recipe', recipeSchema);