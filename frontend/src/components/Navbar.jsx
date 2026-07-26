import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm tracking-wide transition-colors ${
      isActive ? 'text-forest-500 font-semibold' : 'text-ink/70 hover:text-forest-500'
    }`;

  return (
    <header className="border-b border-ink/10 bg-paper/95 backdrop-blur sticky top-0 z-40">
      <div className="max-w-6xl mx-auto px-5 py-4 flex items-center justify-between">
        <Link to="/" className="font-display text-2xl font-semibold tracking-tight">
          Ink<span className="text-forest-500">well</span>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>Home</NavLink>
          {user && <NavLink to="/create-blog" className={navLinkClass}>Write</NavLink>}
          <NavLink to="/categories" className={navLinkClass}>Categories</NavLink>
          <NavLink to="/contact" className={navLinkClass}>Contact</NavLink>
          {user && <NavLink to="/my-blogs" className={navLinkClass}>My Blogs</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin" className={navLinkClass}>Admin</NavLink>}
        </nav>

        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <Link to="/profile" className="text-sm text-ink/70 hover:text-forest-500">
                {user.name}
              </Link>
              <button onClick={handleLogout} className="btn-secondary !px-4 !py-1.5 text-sm">
                Logout
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="btn-secondary !px-4 !py-1.5 text-sm">Login</Link>
              <Link to="/register" className="btn-primary !px-4 !py-1.5 text-sm">Sign up</Link>
            </div>
          )}
        </div>

        <button
          className="md:hidden text-ink"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <svg width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 6h18M3 12h18M3 18h18" />
          </svg>
        </button>
      </div>

      {menuOpen && (
        <div className="md:hidden border-t border-ink/10 px-5 py-4 flex flex-col gap-3 bg-paper">
          <NavLink to="/" end className={navLinkClass} onClick={() => setMenuOpen(false)}>Home</NavLink>
          <NavLink to="/categories" className={navLinkClass} onClick={() => setMenuOpen(false)}>Categories</NavLink>
          <NavLink to="/contact" className={navLinkClass} onClick={() => setMenuOpen(false)}>Contact</NavLink>
          {user && <NavLink to="/my-blogs" className={navLinkClass} onClick={() => setMenuOpen(false)}>My Blogs</NavLink>}
          {user && <NavLink to="/create-blog" className={navLinkClass} onClick={() => setMenuOpen(false)}>Write</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin" className={navLinkClass} onClick={() => setMenuOpen(false)}>Admin</NavLink>}
          {user ? (
            <>
              <Link to="/profile" className={navLinkClass} onClick={() => setMenuOpen(false)}>{user.name}</Link>
              <button onClick={handleLogout} className="btn-secondary w-fit !px-4 !py-1.5 text-sm">Logout</button>
            </>
          ) : (
            <div className="flex gap-3">
              <Link to="/login" className="btn-secondary !px-4 !py-1.5 text-sm">Login</Link>
              <Link to="/register" className="btn-primary !px-4 !py-1.5 text-sm">Sign up</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
