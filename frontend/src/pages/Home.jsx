import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../api/axios';
import BlogCard from '../components/BlogCard';
import Loader from '../components/Loader';

const Home = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState(searchParams.get('search') || '');

  const page = Number(searchParams.get('page') || 1);
  const categoryFilter = searchParams.get('category') || '';

  useEffect(() => {
    api.get('/categories')
      .then(({ data }) => setCategories(data.categories || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = { page };
    if (categoryFilter) params.category = categoryFilter;
    if (searchParams.get('search')) params.search = searchParams.get('search');

    api.get('/blogs', { params })
      .then(({ data }) => {
        setBlogs(data.blogs);
        setPages(data.pages);
      })
      .finally(() => setLoading(false));
  }, [page, categoryFilter, searchParams]);

  const handleSearch = (e) => {
    e.preventDefault();
    setSearchParams(search ? { search } : {});
  };

  return (
    <div>
      <section className="max-w-6xl mx-auto px-5 pt-16 pb-12 border-b border-ink/10">
        <p className="text-forest-500 text-sm font-semibold tracking-widest uppercase mb-3">Welcome to Inkwell</p>
        <h1 className="font-display text-4xl md:text-5xl font-medium leading-tight max-w-2xl">
          Stories, ideas and perspectives worth reading.
        </h1>
        <form onSubmit={handleSearch} className="mt-8 flex gap-3 max-w-md">
          <input
            className="input-field"
            placeholder="Search articles…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button type="submit" className="btn-primary shrink-0">Search</button>
        </form>
      </section>

      <div className="max-w-6xl mx-auto px-5 py-10 flex gap-2 flex-wrap">
        <button
          onClick={() => setSearchParams({})}
          className={`px-4 py-1.5 rounded-full text-sm border ${!categoryFilter ? 'bg-forest-500 text-paper border-forest-500' : 'border-ink/15 text-ink/60 hover:border-forest-500'}`}
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c._id}
            onClick={() => setSearchParams({ category: c._id })}
            className={`px-4 py-1.5 rounded-full text-sm border ${categoryFilter === c._id ? 'bg-forest-500 text-paper border-forest-500' : 'border-ink/15 text-ink/60 hover:border-forest-500'}`}
          >
            {c.name}
          </button>
        ))}
      </div>

      <section className="max-w-6xl mx-auto px-5 pb-20">
        {loading ? (
          <Loader />
        ) : blogs.length === 0 ? (
          <p className="text-ink/50 py-16 text-center">No blogs found. Try a different search or category.</p>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
            </div>
            {pages > 1 && (
              <div className="flex justify-center gap-2 mt-14">
                {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setSearchParams({ ...(categoryFilter && { category: categoryFilter }), page: p })}
                    className={`w-9 h-9 rounded-full text-sm ${p === page ? 'bg-forest-500 text-paper' : 'text-ink/60 hover:bg-forest-50'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default Home;
