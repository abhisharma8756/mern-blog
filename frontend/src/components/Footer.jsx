import { useNavigate } from "react-router-dom";


const Footer = () => {

  const navigate = useNavigate();

  const handleContactClick = () => {
    navigate('/contact');
  };

  const now = new Date();
  const currentDateTime = now.toLocaleString(undefined, {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <footer className="border-t border-ink/10 mt-20 bg-slate-950 text-slate-200">
      <div className="max-w-6xl mx-auto px-5 py-12 grid gap-10 lg:grid-cols-3">
        <div className="space-y-4">
          <p className="font-display text-2xl text-white">Ink<span className="text-forest-500">well</span></p>
          <p className="max-w-sm text-sm text-slate-400">
            A place to write, read and discuss ideas. Discover stories, connect with writers, and keep your thoughts alive.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="font-semibold text-slate-100">Explore</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><a href="/" className="transition hover:text-white">Home</a></li>
              <li><a href="/categories" className="transition hover:text-white">Categories</a></li>
              <li><a href="/my-blogs" className="transition hover:text-white">My Blogs</a></li>
              <li><a href="/profile" className="transition hover:text-white">Profile</a></li>
            </ul>
          </div>

          <div>
            <p className="font-semibold text-slate-100">Support</p>
            <ul className="mt-3 space-y-2 text-sm text-slate-400">
              <li><a href="/login" className="transition hover:text-white">Login</a></li>
              <li><a href="/register" className="transition hover:text-white">Register</a></li>
              <li><a href="#" className="transition hover:text-white" onClick={handleContactClick}>
                Contact Us
              </a></li>
              <li><a href="/" className="transition hover:text-white">Privacy</a></li>
            </ul>
          </div>
        </div>

        <div className="space-y-4">
          <p className="font-semibold text-slate-100">Stay connected</p>
          <p className="text-sm text-slate-400">
            Follow us for updates, blog highlights, and community stories.
          </p>
          <div className="flex gap-3 text-slate-400">
            <a href="#" className="transition hover:text-white">Twitter</a>
            <a href="#" className="transition hover:text-white">LinkedIn</a>
            <a href="#" className="transition hover:text-white">GitHub</a>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 bg-slate-950/95 py-4">
        <div className="max-w-6xl mx-auto px-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-sm text-slate-500">
          <p>{currentDateTime} · © {now.getFullYear()} Inkwell. All rights reserved.</p>
          <p>Created By Abhishek💗, Built for writers, readers, and storytellers.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
