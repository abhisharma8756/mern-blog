import Skeleton from 'react-loading-skeleton';
import 'react-loading-skeleton/dist/skeleton.css';

const PageSkeleton = () => (
  <div className="max-w-6xl mx-auto px-5 py-10 space-y-6">
    <Skeleton height={36} width="42%" />
    <Skeleton height={18} width="70%" />
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div key={index} className="space-y-3 rounded-sm border border-ink/10 bg-white p-4">
          <Skeleton height={180} />
          <Skeleton height={16} width="75%" />
          <Skeleton height={12} width="55%" />
          <Skeleton height={12} width="85%" />
        </div>
      ))}
    </div>
  </div>
);

export default PageSkeleton;
