const StatusBadge = ({ status }) => {
  const map = {
    published: 'badge-published',
    pending: 'badge-pending',
    draft: 'badge-draft',
    rejected: 'badge-rejected'
  };
  return <span className={`badge ${map[status] || 'badge-draft'}`}>{status}</span>;
};

export default StatusBadge;
