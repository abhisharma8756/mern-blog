const Loader = ({ label = 'Loading…' }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-3">
    <div className="w-8 h-8 border-2 border-forest-500 border-t-transparent rounded-full animate-spin" />
    <p className="text-sm text-ink/50">{label}</p>
  </div>
);

export default Loader;
