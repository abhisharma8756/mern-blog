import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="max-w-lg mx-auto px-5 py-32 text-center">
    <p className="font-display text-6xl text-forest-500 mb-4">404</p>
    <p className="text-ink/60 mb-6">This page doesn't exist.</p>
    <Link to="/" className="btn-primary">Back to home</Link>
  </div>
);

export default NotFound;
