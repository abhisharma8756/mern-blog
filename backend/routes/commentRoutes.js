const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const {
  getCommentsForBlog,
  addComment,
  deleteComment,
  toggleCommentLike
} = require('../controllers/commentController');

router.get('/blog/:blogId', getCommentsForBlog);
router.post('/blog/:blogId', protect, addComment);
router.put('/:id/like', protect, toggleCommentLike);
router.delete('/:id', protect, deleteComment);

module.exports = router;
