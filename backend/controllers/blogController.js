const Blog = require('../models/Blog');
const Comment = require('../models/Comment');

// @route GET /api/blogs
// Public: only published blogs, with filters: category, tag, search, author, page, limit
exports.getBlogs = async (req, res, next) => {
  try {
    const { category, tag, search, author, page = 1, limit = 9 } = req.query;
    const filter = { status: 'published' };

    if (category) filter.category = category;
    if (tag) filter.tags = tag;
    if (author) filter.author = author;
    if (search) filter.$text = { $search: search };

    const skip = (Number(page) - 1) * Number(limit);

    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate('author', 'name avatar')
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Blog.countDocuments(filter)
    ]);

    res.json({
      blogs,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/blogs/:slug
// Public for published blogs; author/admin can view their own non-published blogs
exports.getBlogBySlug = async (req, res, next) => {
  try {
    const blog = await Blog.findOne({ slug: req.params.slug })
      .populate('author', 'name avatar bio')
      .populate('category', 'name slug');

    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    const isOwner = req.user && blog.author._id.toString() === req.user._id.toString();
    const isAdmin = req.user && req.user.role === 'admin';

    if (blog.status !== 'published' && !isOwner && !isAdmin) {
      return res.status(403).json({ message: 'This blog is not published yet' });
    }

    if (blog.status === 'published') {
      await Blog.findByIdAndUpdate(blog._id, { $inc: { views: 1 } });
      blog.views += 1;
    }

    res.json({ blog });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/blogs/mine/list
// Logged-in user's own blogs, any status
exports.getMyBlogs = async (req, res, next) => {
  try {
    const blogs = await Blog.find({ author: req.user._id })
      .populate('category', 'name slug')
      .sort({ createdAt: -1 });
    res.json({ blogs });
  } catch (err) {
    next(err);
  }
};

// @route POST /api/blogs
exports.createBlog = async (req, res, next) => {
  try {
    const { title, content, excerpt, coverImage, category, tags, submitForReview } = req.body;
    if (!title || !content || !category) {
      return res.status(400).json({ message: 'Title, content and category are required' });
    }

    // Admin-authored posts publish immediately; regular users submit for review or save as draft
    let status = 'draft';
    if (req.user.role === 'admin') {
      status = 'published';
    } else if (submitForReview) {
      status = 'pending';
    }

    const blog = await Blog.create({
      title,
      content,
      excerpt,
      coverImage,
      category,
      tags: Array.isArray(tags) ? tags : (tags ? tags.split(',').map((t) => t.trim()) : []),
      author: req.user._id,
      status
    });

    res.status(201).json({ blog });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/blogs/:id
// Owner can edit their own blog (edits reset a published blog back to pending, unless admin).
// Admin can edit any blog without affecting status.
exports.updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    const isOwner = blog.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to edit this blog' });
    }

    const { title, content, excerpt, coverImage, category, tags, submitForReview } = req.body;
    if (title) blog.title = title;
    if (content) blog.content = content;
    if (excerpt !== undefined) blog.excerpt = excerpt;
    if (coverImage !== undefined) blog.coverImage = coverImage;
    if (category) blog.category = category;
    if (tags !== undefined) {
      blog.tags = Array.isArray(tags) ? tags : tags.split(',').map((t) => t.trim());
    }

    if (!isAdmin) {
      // Any content edit by a non-admin author re-triggers moderation on a previously published/rejected post
      if (['published', 'rejected'].includes(blog.status)) {
        blog.status = submitForReview ? 'pending' : 'draft';
        blog.rejectionReason = '';
      } else if (blog.status === 'draft' && submitForReview) {
        blog.status = 'pending';
      }
    }

    await blog.save();
    res.json({ blog });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/blogs/:id
// Owner or admin can delete
exports.deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    const isOwner = blog.author.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to delete this blog' });
    }

    await Comment.deleteMany({ blog: blog._id });
    await blog.deleteOne();

    res.json({ message: 'Blog deleted successfully' });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/blogs/:id/like
exports.toggleLike = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    if (blog.status !== 'published') {
      return res.status(400).json({ message: 'Cannot like an unpublished blog' });
    }

    const userId = req.user._id.toString();
    const alreadyLiked = blog.likes.some((id) => id.toString() === userId);

    if (alreadyLiked) {
      blog.likes = blog.likes.filter((id) => id.toString() !== userId);
    } else {
      blog.likes.push(req.user._id);
    }

    await blog.save();
    res.json({ likesCount: blog.likes.length, liked: !alreadyLiked });
  } catch (err) {
    next(err);
  }
};
