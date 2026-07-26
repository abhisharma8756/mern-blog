const express = require('express');
const router = express.Router();
const { protect, optionalAuth } = require('../middleware/auth');
const {
  getBlogs,
  getBlogBySlug,
  getMyBlogs,
  createBlog,
  updateBlog,
  deleteBlog,
  toggleLike
} = require('../controllers/blogController');

router.get('/', getBlogs);
router.get('/mine/list', protect, getMyBlogs);
router.get('/:slug', optionalAuth, getBlogBySlug);
router.post('/', protect, createBlog);
router.put('/:id', protect, updateBlog);
router.delete('/:id', protect, deleteBlog);
router.put('/:id/like', protect, toggleLike);

module.exports = router;
