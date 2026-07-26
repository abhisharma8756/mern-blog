import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';

const TABS = [
  { key: '', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'published', label: 'Published' },
  { key: 'draft', label: 'Draft' },
  { key: 'rejected', label: 'Rejected' }
];

const AdminBlogs = () => {
  const [status, setStatus] = useState('');
  const [blogs, setBlogs] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState('');

  const fetchBlogs = () => {
    setLoading(true);
    const params = { page };
    if (status) params.status = status;
    api.get('/admin/blogs', { params }).then(({ data }) => {
      setBlogs(data.blogs);
      setPages(data.pages);
      setLoading(false);
    });
  };

  useEffect(fetchBlogs, [status, page]);

  const setBlogStatus = async (id, newStatus, rejectionReason) => {
    await api.put(`/admin/blogs/${id}/status`, { status: newStatus, rejectionReason });
    setBlogs((prev) => prev.map((b) => (b._id === id ? { ...b, status: newStatus, rejectionReason: rejectionReason || '' } : b)));
    setRejectingId(null);
    setReason('');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this blog?')) return;
    await api.delete(`/admin/blogs/${id}`);
    setBlogs((prev) => prev.filter((b) => b._id !== id));
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-medium mb-6">Manage Blogs</h1>

      <div className="flex gap-2 mb-8 flex-wrap">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => { setStatus(t.key); setPage(1); }}
            className={`px-4 py-1.5 rounded-full text-sm border ${status === t.key ? 'bg-forest-500 text-paper border-forest-500' : 'border-ink/15 text-ink/60 hover:border-forest-500'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : blogs.length === 0 ? (
        <p className="text-ink/50">No blogs found for this filter.</p>
      ) : (
        <div className="divide-y divide-ink/10">
          {blogs.map((b) => (
            <div key={b._id} className="py-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <StatusBadge status={b.status} />
                    <span className="text-xs text-ink/40">{b.category?.name}</span>
                  </div>
                  <Link to={`/blog/${b.slug}`} className="font-display text-lg font-medium hover:text-forest-500 block">
                    {b.title}
                  </Link>
                  <p className="text-xs text-ink/40 mt-1">by {b.author?.name} ({b.author?.email})</p>
                </div>

                <div className="flex gap-2 shrink-0 flex-wrap justify-end">
                  {b.status !== 'published' && (
                    <button onClick={() => setBlogStatus(b._id, 'published')} className="btn-secondary !px-3 !py-1.5 text-xs">
                      Publish
                    </button>
                  )}
                  {b.status === 'published' && (
                    <button onClick={() => setBlogStatus(b._id, 'draft')} className="btn-secondary !px-3 !py-1.5 text-xs">
                      Unpublish
                    </button>
                  )}
                  {b.status !== 'rejected' && (
                    <button onClick={() => setRejectingId(b._id)} className="btn-secondary !px-3 !py-1.5 text-xs">
                      Reject
                    </button>
                  )}
                  <button onClick={() => handleDelete(b._id)} className="btn-danger !px-3 !py-1.5 text-xs">
                    Delete
                  </button>
                </div>
              </div>

              {rejectingId === b._id && (
                <div className="mt-3 flex gap-2">
                  <input
                    className="input-field text-sm"
                    placeholder="Reason for rejection…"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                  <button
                    onClick={() => setBlogStatus(b._id, 'rejected', reason || 'Did not meet publishing guidelines')}
                    className="btn-primary !px-4 !py-1.5 text-sm shrink-0"
                  >
                    Confirm
                  </button>
                  <button onClick={() => setRejectingId(null)} className="btn-secondary !px-4 !py-1.5 text-sm shrink-0">
                    Cancel
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-10">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-full text-sm ${p === page ? 'bg-forest-500 text-paper' : 'text-ink/60 hover:bg-forest-50'}`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminBlogs;
