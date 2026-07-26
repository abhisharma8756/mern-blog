import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Loader from '../../components/Loader';

const StatCard = ({ label, value }) => (
  <div className="border border-ink/10 rounded-sm p-6">
    <p className="text-3xl font-display font-medium text-forest-500">{value}</p>
    <p className="text-sm text-ink/50 mt-1">{label}</p>
  </div>
);

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    api.get('/admin/stats').then(({ data }) => setStats(data));
  }, []);

  if (!stats) return <Loader />;

  return (
    <div>
      <h1 className="font-display text-3xl font-medium mb-8">Dashboard</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard label="Total blogs" value={stats.totalBlogs} />
        <StatCard label="Published" value={stats.published} />
        <StatCard label="Pending review" value={stats.pending} />
        <StatCard label="Drafts" value={stats.draft} />
        <StatCard label="Rejected" value={stats.rejected} />
        <StatCard label="Total users" value={stats.totalUsers} />
        <StatCard label="Total comments" value={stats.totalComments} />
      </div>
    </div>
  );
};

export default AdminDashboard;
