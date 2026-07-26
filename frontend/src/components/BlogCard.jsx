import { Link } from 'react-router-dom';

const formatDate = (d) =>
  new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

const BlogCard = ({ blog }) => {
  return (
    <Link to={`/blog/${blog.slug}`} className="group block">
      <div className="aspect-[16/10] bg-forest-50 rounded-sm overflow-hidden mb-4 border border-ink/10">
        {blog.coverImage ? (
          <img
            src={blog.coverImage}
            alt={blog.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center font-display text-4xl text-forest-500/30">
            {blog.title?.charAt(0)}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 mb-2">
        {blog.category && (
          <span className="text-xs uppercase tracking-wider text-forest-500 font-semibold">
            {blog.category.name}
          </span>
        )}
        <span className="text-xs text-ink/40">· {formatDate(blog.createdAt)}</span>
      </div>
      <h3 className="font-display text-xl font-medium leading-snug group-hover:text-forest-500 transition-colors">
        {blog.title}
      </h3>
      <p className="text-sm text-ink/60 mt-2 line-clamp-2">{blog.excerpt}</p>
      <div className="flex items-center gap-2 mt-3 text-xs text-ink/50">
        <span>{blog.author?.name}</span>
        <span>· {blog.views ?? 0} views</span>
        <span>· {blog.likes?.length ?? 0} likes</span>
      </div>
    </Link>
  );
};

export default BlogCard;
