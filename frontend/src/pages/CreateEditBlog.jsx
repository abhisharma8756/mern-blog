import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';

const CreateEditBlog = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '', content: '', excerpt: '', coverImage: '', category: '', tags: ''
  });
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/categories').then(({ data }) => setCategories(data.categories));
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    api.get(`/blogs/mine/list`).then(({ data }) => {
      const blog = data.blogs.find((b) => b._id === id);
      if (blog) {
        setForm({
          title: blog.title,
          content: blog.content,
          excerpt: blog.excerpt || '',
          coverImage: blog.coverImage || '',
          category: blog.category?._id || '',
          tags: (blog.tags || []).join(', ')
        });
      }
      setLoading(false);
    });
  }, [id, isEdit]);

  const handleSubmit = async (e, submitForReview) => {
    e.preventDefault();
    setError('');
    if (!form.title || !form.content || !form.category) {
      setError('Title, content and category are required');
      return;
    }
    setSaving(true);
    const payload = { ...form, submitForReview };
    try {
      if (isEdit) {
        const { data } = await api.put(`/blogs/${id}`, payload);
        navigate(`/blog/${data.blog.slug}`);
      } else {
        const { data } = await api.post('/blogs', payload);
        navigate(`/blog/${data.blog.slug}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save blog');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-2xl mx-auto px-5 py-16">
      <h1 className="font-display text-3xl font-medium mb-2">{isEdit ? 'Edit blog' : 'Write a new blog'}</h1>
      <p className="text-ink/50 mb-8">
        {user?.role === 'admin'
          ? 'As an admin, your posts publish immediately.'
          : 'Save as a draft, or submit it for admin review to get it published.'}
      </p>

      <form className="space-y-5">
        <div>
          <label className="label">Title</label>
          <input
            className="input-field"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </div>

        <div>
          <label className="label">Category</label>
          <select
            className="input-field"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
          >
            <option value="">Select a category</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="label">Cover image URL (optional)</label>
          <input
            className="input-field"
            placeholder="https://…"
            value={form.coverImage}
            onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
          />
        </div>

        <div>
          <label className="label">Excerpt (optional, shown in blog lists)</label>
          <input
            className="input-field"
            maxLength={300}
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          />
        </div>

        <div>
          <label className="label">Content</label>
          <textarea
            className="input-field min-h-[280px] resize-y"
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
        </div>

        <div>
          <label className="label">Tags (comma separated)</label>
          <input
            className="input-field"
            placeholder="react, mongodb, tutorial"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
          />
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <div className="flex gap-3 pt-2">
          <button
            onClick={(e) => handleSubmit(e, false)}
            disabled={saving}
            className="btn-secondary"
          >
            {saving ? 'Saving…' : 'Save as draft'}
          </button>
          <button
            onClick={(e) => handleSubmit(e, true)}
            disabled={saving}
            className="btn-primary"
          >
            {saving ? 'Saving…' : user?.role === 'admin' ? 'Publish' : 'Submit for review'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEditBlog;
