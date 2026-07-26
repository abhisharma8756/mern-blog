import { useEffect, useState } from 'react';
import api from '../../api/axios';
import Loader from '../../components/Loader';
import { useAuth } from '../../context/AuthContext';

const AdminUsers = () => {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/users').then(({ data }) => {
      setUsers(data.users);
      setLoading(false);
    });
  }, []);

  const toggleRole = async (u) => {
    const newRole = u.role === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Change ${u.name}'s role to ${newRole}?`)) return;
    const { data } = await api.put(`/admin/users/${u._id}/role`, { role: newRole });
    setUsers((prev) => prev.map((x) => (x._id === u._id ? data.user : x)));
  };

  const toggleBan = async (u) => {
    if (!window.confirm(`${u.isBanned ? 'Unban' : 'Ban'} ${u.name}?`)) return;
    const { data } = await api.put(`/admin/users/${u._id}/ban`);
    setUsers((prev) => prev.map((x) => (x._id === u._id ? data.user : x)));
  };

  if (loading) return <Loader />;

  return (
    <div>
      <h1 className="font-display text-3xl font-medium mb-8">Manage Users</h1>
      <div className="divide-y divide-ink/10">
        {users.map((u) => (
          <div key={u._id} className="py-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-sm flex items-center gap-2">
                {u.name}
                {u.role === 'admin' && <span className="badge badge-published">admin</span>}
                {u.isBanned && <span className="badge badge-rejected">banned</span>}
              </p>
              <p className="text-xs text-ink/40">{u.email}</p>
            </div>
            {u._id !== me._id && (
              <div className="flex gap-2 shrink-0">
                <button onClick={() => toggleRole(u)} className="btn-secondary !px-3 !py-1.5 text-xs">
                  Make {u.role === 'admin' ? 'user' : 'admin'}
                </button>
                <button onClick={() => toggleBan(u)} className="btn-danger !px-3 !py-1.5 text-xs">
                  {u.isBanned ? 'Unban' : 'Ban'}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminUsers;
