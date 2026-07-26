const Category = require('../models/Category');
const Blog = require('../models/Blog');

// @route GET /api/categories
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/categories/:slug
exports.getCategory = async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug });
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ category });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/categories (admin only)
exports.createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ message: 'Category name is required' });
    const category = await Category.create({ name, description });
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/categories/:id (admin only)
exports.updateCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    if (name) category.name = name;
    if (description !== undefined) category.description = description;
    await category.save();
    res.json({ category });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/categories/:id (admin only)
exports.deleteCategory = async (req, res, next) => {
  try {
    const inUse = await Blog.countDocuments({ category: req.params.id });
    if (inUse > 0) {
      return res.status(400).json({
        message: `Cannot delete: ${inUse} blog(s) use this category`
      });
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ message: 'Category not found' });
    res.json({ message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
};
