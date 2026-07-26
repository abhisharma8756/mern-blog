const Comment = require('../models/Comment');
const Blog = require('../models/Blog');

// @route GET /api/comments/blog/:blogId
exports.getCommentsForBlog = async (req, res, next) => {
  try {
    const comments = await Comment.find({ blog: req.params.blogId })
      .populate('author', 'name avatar')
      .sort({ createdAt: 1 });
    res.json({ comments });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/comments/blog/:blogId
exports.addComment = async (req, res, next) => {
  try {
    const { text, parentComment } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const blog = await Blog.findById(req.params.blogId);
    if (!blog || blog.status !== 'published') {
      return res.status(404).json({ message: 'Blog not found or not published' });
    }

    if (parentComment) {
      const parent = await Comment.findById(parentComment);
      if (!parent || parent.blog.toString() !== blog._id.toString()) {
        return res.status(400).json({ message: 'Parent comment is invalid' });
      }
    }

    const comment = await Comment.create({
      blog: blog._id,
      author: req.user._id,
      text: text.trim(),
      parentComment: parentComment || null
    });

    const populated = await comment.populate('author', 'name avatar');
    res.status(201).json({ comment: populated });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/comments/:id/like
// Toggle like for a comment
exports.toggleCommentLike = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    const userId = req.user._id.toString();
    const alreadyLiked = comment.likes.some((like) => like.toString() === userId);

    if (alreadyLiked) {
      comment.likes = comment.likes.filter((like) => like.toString() !== userId);
    } else {
      comment.likes.push(req.user._id);
    }

    await comment.save();
    res.json({ likes: comment.likes });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/comments/:id
// Comment author, blog owner, or admin can delete
exports.deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    const blog = await Blog.findById(comment.blog);
    const isCommentAuthor = comment.author.toString() === req.user._id.toString();
    const isBlogOwner = blog && blog.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCommentAuthor && !isBlogOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this comment' });
    }

    await Comment.deleteMany({ parentComment: comment._id });
    await comment.deleteOne();
    res.json({ message: 'Comment deleted' });
  } catch (err) {
    next(err);
  }
};
