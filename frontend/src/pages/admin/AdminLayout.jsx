import { NavLink, Outlet } from 'react-router-dom';

const linkClass = ({ isActive }) =>
  `block px-4 py-2.5 rounded-sm text-sm font-medium transition-colors ${
    isActive ? 'bg-forest-500 text-paper' : 'text-ink/70 hover:bg-forest-50'
  }`;

const AdminLayout = () => {
  return (
    <div className="max-w-6xl mx-auto px-5 py-12 grid md:grid-cols-[200px_1fr] gap-10">
      <aside className="space-y-1">
        <p className="font-display text-lg font-medium mb-4">Admin Panel</p>
        <NavLink to="/admin" end className={linkClass}>Dashboard</NavLink>
        <NavLink to="/admin/blogs" className={linkClass}>Manage Blogs</NavLink>
        <NavLink to="/admin/users" className={linkClass}>Manage Users</NavLink>
        <NavLink to="/admin/categories" className={linkClass}>Categories</NavLink>
      </aside>
      <main>
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
