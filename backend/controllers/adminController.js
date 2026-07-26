const Blog = require('../models/Blog');
const User = require('../models/User');
const Comment = require('../models/Comment');

// @route GET /api/admin/blogs
// Admin sees all blogs regardless of status, with optional status filter
exports.getAllBlogs = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 12 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const skip = (Number(page) - 1) * Number(limit);
    const [blogs, total] = await Promise.all([
      Blog.find(filter)
        .populate('author', 'name email')
        .populate('category', 'name slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Blog.countDocuments(filter)
    ]);

    res.json({ blogs, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/admin/blogs/:id/status
// Admin approves, rejects, publishes, or unpublishes any blog
exports.updateBlogStatus = async (req, res, next) => {
  try {
    const { status, rejectionReason } = req.body;
    const allowed = ['draft', 'pending', 'published', 'rejected'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ message: `Status must be one of: ${allowed.join(', ')}` });
    }

    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });

    blog.status = status;
    blog.rejectionReason = status === 'rejected' ? (rejectionReason || 'Did not meet publishing guidelines') : '';
    await blog.save();

    res.json({ blog });
  } catch (err) {
    next(err);
  }
};

// @route DELETE /api/admin/blogs/:id
exports.adminDeleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findById(req.params.id);
    if (!blog) return res.status(404).json({ message: 'Blog not found' });
    await Comment.deleteMany({ blog: blog._id });
    await blog.deleteOne();
    res.json({ message: 'Blog deleted by admin' });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/admin/users
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/admin/users/:id/role
exports.updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Role must be user or admin' });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot change your own role' });
    }
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// @route PUT /api/admin/users/:id/ban
exports.toggleBanUser = async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot ban yourself' });
    }
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    user.isBanned = !user.isBanned;
    await user.save();
    res.json({ user });
  } catch (err) {
    next(err);
  }
};

// @route GET /api/admin/stats
exports.getStats = async (req, res, next) => {
  try {
    const [totalBlogs, published, pending, draft, rejected, totalUsers, totalComments] = await Promise.all([
      Blog.countDocuments(),
      Blog.countDocuments({ status: 'published' }),
      Blog.countDocuments({ status: 'pending' }),
      Blog.countDocuments({ status: 'draft' }),
      Blog.countDocuments({ status: 'rejected' }),
      User.countDocuments(),
      Comment.countDocuments()
    ]);

    res.json({
      totalBlogs,
      published,
      pending,
      draft,
      rejected,
      totalUsers,
      totalComments
    });
  } catch (err) {
    next(err);
  }
};
