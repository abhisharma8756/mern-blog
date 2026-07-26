import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';
import StatusBadge from '../components/StatusBadge';

const MyBlogs = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBlogs = () => {
    api.get('/blogs/mine/list').then(({ data }) => {
      setBlogs(data.blogs);
      setLoading(false);
    });
  };

  useEffect(fetchBlogs, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog permanently?')) return;
    await api.delete(`/blogs/${id}`);
    setBlogs((prev) => prev.filter((b) => b._id !== id));
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-4xl mx-auto px-5 py-16">
      <div className="flex items-center justify-between mb-10">
        <h1 className="font-display text-3xl font-medium">My Blogs</h1>
        <Link to="/create-blog" className="btn-primary">Write new</Link>
      </div>

      {blogs.length === 0 ? (
        <p className="text-ink/50">You haven't written anything yet.</p>
      ) : (
        <div className="divide-y divide-ink/10">
          {blogs.map((b) => (
            <div key={b._id} className="py-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge status={b.status} />
                  <span className="text-xs text-ink/40">{b.category?.name}</span>
                </div>
                <Link to={`/blog/${b.slug}`} className="font-display text-lg font-medium hover:text-forest-500 truncate block">
                  {b.title}
                </Link>
                {b.status === 'rejected' && b.rejectionReason && (
                  <p className="text-xs text-red-600 mt-1">Reason: {b.rejectionReason}</p>
                )}
              </div>
              <div className="flex gap-2 shrink-0">
                <Link to={`/edit-blog/${b._id}`} className="btn-secondary !px-4 !py-1.5 text-sm">Edit</Link>
                <button onClick={() => handleDelete(b._id)} className="btn-danger">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyBlogs;
