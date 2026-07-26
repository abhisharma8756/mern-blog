import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import Loader from '../components/Loader';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => setError('Could not load categories. Make sure the backend is running.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;

  return (
    <div className="max-w-4xl mx-auto px-5 py-16">
      <h1 className="font-display text-3xl font-medium mb-2">Browse by Category</h1>
      <p className="text-ink/50 mb-10">Explore articles organized by topic.</p>

      {error && <p className="text-red-600 text-sm mb-6">{error}</p>}

      {!error && categories.length === 0 && (
        <p className="text-ink/50 py-8 text-center">No categories yet. An admin can add them from the admin panel.</p>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        {categories.map((c) => (
          <Link
            key={c._id}
            to={`/?category=${c._id}`}
            className="border border-ink/10 rounded-sm p-6 hover:border-forest-500 transition-colors group"
          >
            <h3 className="font-display text-xl font-medium group-hover:text-forest-500">{c.name}</h3>
            {c.description && <p className="text-sm text-ink/50 mt-1">{c.description}</p>}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default Categories;
