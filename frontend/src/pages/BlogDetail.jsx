import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';
import CommentSection from '../components/CommentSection';
import { useAuth } from '../context/AuthContext';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const BlogDetail = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [liking, setLiking] = useState(false);

  const fetchBlog = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/blogs/${slug}`);
      setBlog(data.blog);
    } catch (err) {
      setError(err.response?.data?.message || 'Blog not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlog();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  const handleDelete = async () => {
    if (!window.confirm('Delete this blog permanently?')) return;
    try {
      await api.delete(`/blogs/${blog._id}`);
      navigate('/my-blogs');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  const handleLike = async () => {
    if (!user) return navigate('/login');
    setLiking(true);
    try {
      const { data } = await api.put(`/blogs/${blog._id}/like`);
      setBlog((prev) => ({
        ...prev,
        likes: data.liked
          ? [...prev.likes, user._id]
          : prev.likes.filter((id) => id !== user._id)
      }));
    } finally {
      setLiking(false);
    }
  };

  if (loading) return <Loader />;
  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-24 text-center">
        <p className="text-ink/60">{error}</p>
        <Link to="/" className="text-forest-500 font-medium mt-4 inline-block">← Back to home</Link>
      </div>
    );
  }
  if (!blog) return null;

  const isOwner = user && blog.author._id === user._id;
  const isAdmin = user?.role === 'admin';
  const liked = user && blog.likes.includes(user._id);

  return (
    <article className="max-w-3xl mx-auto px-5 py-16">
      {blog.status !== 'published' && (
        <div className="mb-8 flex items-center gap-3 bg-gold-400/10 border border-gold-400/40 rounded-sm px-4 py-3">
          <StatusBadge status={blog.status} />
          <span className="text-sm text-ink/70">
            {blog.status === 'pending' && 'This post is awaiting admin review and is only visible to you.'}
            {blog.status === 'draft' && 'This is a draft, only visible to you.'}
            {blog.status === 'rejected' && `Rejected: ${blog.rejectionReason}`}
          </span>
        </div>
      )}

      <div className="flex items-center gap-2 mb-4">
        {blog.category && (
          <Link to={`/?category=${blog.category._id}`} className="text-xs uppercase tracking-wider text-forest-500 font-semibold">
            {blog.category.name}
          </Link>
        )}
        <span className="text-xs text-ink/40">· {formatDate(blog.createdAt)}</span>
      </div>

      <h1 className="font-display text-3xl md:text-4xl font-medium leading-tight mb-6">{blog.title}</h1>

      <div className="flex items-center justify-between mb-8 pb-8 border-b border-ink/10">
        <div className="flex items-center gap-3">
          {blog.author?.avatar ? (
            <img
              src={blog.author.avatar}
              alt={blog.author?.name || 'Author avatar'}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-forest-100 flex items-center justify-center text-forest-600 font-medium">
              {blog.author?.name?.charAt(0)?.toUpperCase()}
            </div>
          )}
          <div>
            <p className="font-medium text-sm">{blog.author?.name}</p>
            <p className="text-xs text-ink/40">{blog.views} views</p>
          </div>
        </div>

        {(isOwner || isAdmin) && (
          <div className="flex gap-2">
            <Link to={`/edit-blog/${blog._id}`} className="btn-secondary !px-4 !py-1.5 text-sm">Edit</Link>
            <button onClick={handleDelete} className="btn-danger">Delete</button>
          </div>
        )}
      </div>

      {blog.coverImage && (
        <img src={blog.coverImage} alt={blog.title} className="w-full rounded-sm mb-8 border border-ink/10" />
      )}

      <div className="prose-content text-ink/85 text-lg">{blog.content}</div>

      {blog.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-8">
          {blog.tags.map((t) => (
            <span key={t} className="text-xs px-3 py-1 rounded-full bg-forest-50 text-forest-600">#{t}</span>
          ))}
        </div>
      )}

      {blog.status === 'published' && (
        <button
          onClick={handleLike}
          disabled={liking}
          className={`mt-8 flex items-center gap-2 text-sm px-4 py-2 rounded-full border ${
            liked ? 'bg-forest-500 text-paper border-forest-500' : 'border-ink/15 text-ink/60 hover:border-forest-500'
          }`}
        >
          {liked ? '♥ Liked' : '♡ Like'} · {blog.likes.length}
        </button>
      )}

      {blog.status === 'published' && <CommentSection blogId={blog._id} blogAuthorId={blog.author._id} />}
    </article>
  );
};

export default BlogDetail;
