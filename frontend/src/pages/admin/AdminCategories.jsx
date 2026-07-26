import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Loader from '../../components/Loader';

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const fetchCategories = () => {
    api.get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => setError('Could not load categories'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchCategories, []);

  const resetForm = () => {
    setForm({ name: '', description: '' });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) return;
    try {
      if (editingId) {
        const { data } = await api.put(`/categories/${editingId}`, form);
        setCategories((prev) => prev.map((c) => (c._id === editingId ? data.category : c)));
      } else {
        const { data } = await api.post('/categories', form);
        setCategories((prev) => [...prev, data.category].sort((a, b) => a.name.localeCompare(b.name)));
      }
      resetForm();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save category');
    }
  };

  const handleEdit = (c) => {
    setForm({ name: c.name, description: c.description || '' });
    setEditingId(c._id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try {
      await api.delete(`/categories/${id}`);
      setCategories((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete category');
    }
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="font-display text-3xl font-medium mb-8">Categories</h1>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 mb-10">
        <input
          className="input-field"
          placeholder="Category name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          className="input-field"
          placeholder="Description (optional)"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <button type="submit" className="btn-primary shrink-0">{editingId ? 'Update' : 'Add'}</button>
        {editingId && (
          <button type="button" onClick={resetForm} className="btn-secondary shrink-0">Cancel</button>
        )}
      </form>
      {error && <p className="text-red-600 text-sm -mt-6 mb-6">{error}</p>}

      <div className="divide-y divide-ink/10">
        {categories.map((c) => (
          <div key={c._id} className="py-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium">{c.name}</p>
              {c.description && <p className="text-sm text-ink/50">{c.description}</p>}
            </div>
            <div className="flex gap-2 shrink-0">
              <button onClick={() => handleEdit(c)} className="btn-secondary !px-3 !py-1.5 text-xs">Edit</button>
              <button onClick={() => handleDelete(c._id)} className="btn-danger !px-3 !py-1.5 text-xs">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminCategories;
