const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const {
  getAllBlogs,
  updateBlogStatus,
  adminDeleteBlog,
  getAllUsers,
  updateUserRole,
  toggleBanUser,
  getStats
} = require('../controllers/adminController');

// All admin routes require login + admin role
router.use(protect, adminOnly);

router.get('/stats', getStats);
router.get('/blogs', getAllBlogs);
router.put('/blogs/:id/status', updateBlogStatus);
router.delete('/blogs/:id', adminDeleteBlog);
router.get('/users', getAllUsers);
router.put('/users/:id/role', updateUserRole);
router.put('/users/:id/ban', toggleBanUser);

module.exports = router;
