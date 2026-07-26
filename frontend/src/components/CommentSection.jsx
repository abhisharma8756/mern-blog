import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - new Date(date)) / 1000);
  const intervals = [
    ['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60]
  ];
  for (const [label, secs] of intervals) {
    const count = Math.floor(seconds / secs);
    if (count >= 1) return `${count} ${label}${count > 1 ? 's' : ''} ago`;
  }
  return 'just now';
};

const CommentSection = ({ blogId, blogAuthorId }) => {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [replyText, setReplyText] = useState({});
  const [replyingTo, setReplyingTo] = useState(null);
  const [replySubmitting, setReplySubmitting] = useState({});
  const [likeLoading, setLikeLoading] = useState({});
  const [error, setError] = useState('');

  const fetchComments = async () => {
    try {
      const { data } = await api.get(`/comments/blog/${blogId}`);
      setComments(data.comments);
    } catch (err) {
      // silent
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [blogId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const { data } = await api.post(`/comments/blog/${blogId}`, { text });
      setComments((prev) => [...prev, data.comment]);
      setText('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post comment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await api.delete(`/comments/${id}`);
      setComments((prev) => prev.filter((c) => c._id !== id && c.parentComment !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete comment');
    }
  };

  const handleCommentLike = async (commentId) => {
    if (!user) return;
    setLikeLoading((prev) => ({ ...prev, [commentId]: true }));

    try {
      const { data } = await api.put(`/comments/${commentId}/like`);
      setComments((prev) => prev.map((comment) =>
        comment._id === commentId ? { ...comment, likes: data.likes } : comment
      ));
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to like comment');
    } finally {
      setLikeLoading((prev) => ({ ...prev, [commentId]: false }));
    }
  };

  const handleReplySubmit = async (parentCommentId) => {
    const reply = (replyText[parentCommentId] || '').trim();
    if (!reply) return;

    setReplySubmitting((prev) => ({ ...prev, [parentCommentId]: true }));
    setError('');

    try {
      const { data } = await api.post(`/comments/blog/${blogId}`, {
        text: reply,
        parentComment: parentCommentId
      });
      setComments((prev) => [...prev, data.comment]);
      setReplyText((prev) => ({ ...prev, [parentCommentId]: '' }));
      setReplyingTo(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to post reply');
    } finally {
      setReplySubmitting((prev) => ({ ...prev, [parentCommentId]: false }));
    }
  };

  const canDelete = (comment) =>
    user && (user._id === comment.author?._id || user._id === blogAuthorId || user.role === 'admin');

  const topLevelComments = comments.filter((comment) => !comment.parentComment);
  const commentReplies = (commentId) =>
    comments.filter((comment) => comment.parentComment === commentId);

  const getLikeCount = (comment) => comment.likes?.length || 0;
  const isCommentLiked = (comment) =>
    user && comment.likes?.some((id) => id === user._id);

  return (
    <section className="mt-14 pt-10 border-t border-ink/10">
      <h2 className="font-display text-2xl font-medium mb-6">
        Discussion {comments.length > 0 && <span className="text-ink/40 text-lg">({comments.length})</span>}
      </h2>

      {user ? (
        <form onSubmit={handleSubmit} className="mb-10">
          <textarea
            className="input-field min-h-[100px] resize-y"
            placeholder="Share your thoughts…"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={1000}
          />
          {error && <p className="text-red-600 text-sm mt-2">{error}</p>}
          <button type="submit" disabled={submitting} className="btn-primary mt-3">
            {submitting ? 'Posting…' : 'Post comment'}
          </button>
        </form>
      ) : (
        <p className="text-ink/60 mb-10">
          <Link to="/login" className="text-forest-500 font-medium">Log in</Link> to join the discussion.
        </p>
      )}

      {loading ? (
        <p className="text-ink/40 text-sm">Loading comments…</p>
      ) : comments.length === 0 ? (
        <p className="text-ink/40 text-sm">No comments yet. Be the first to share your thoughts.</p>
      ) : (
        <ul className="space-y-6">
          {topLevelComments.map((c) => (
            <li key={c._id} className="space-y-4">
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-full bg-forest-100 flex items-center justify-center text-forest-600 font-medium text-sm shrink-0">
                  {c.author?.name?.charAt(0)?.toUpperCase() || '?'}
                </div>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-sm">{c.author?.name || 'Deleted user'}</span>
                    <span className="text-xs text-ink/40">{timeAgo(c.createdAt)}</span>
                  </div>
                  <p className="text-ink/80 text-sm mt-1 whitespace-pre-wrap">{c.text}</p>

                  <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-ink/60">
                    <button
                      type="button"
                      onClick={() => {
                        if (!user) return;
                        setReplyingTo(replyingTo === c._id ? null : c._id);
                      }}
                      className="hover:text-forest-500"
                    >
                      Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCommentLike(c._id)}
                      disabled={!user || likeLoading[c._id]}
                      className="hover:text-forest-500"
                    >
                      {isCommentLiked(c) ? 'Unlike' : 'Like'} ({getLikeCount(c)})
                    </button>
                    {canDelete(c) && (
                      <button
                        type="button"
                        onClick={() => handleDelete(c._id)}
                        className="text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    )}
                  </div>

                  {replyingTo === c._id && (
                    <div className="mt-4">
                      <textarea
                        className="input-field min-h-[80px] resize-y"
                        value={replyText[c._id] || ''}
                        onChange={(e) => setReplyText((prev) => ({ ...prev, [c._id]: e.target.value }))}
                        placeholder="Write a reply…"
                        maxLength={1000}
                      />
                      <div className="mt-2 flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleReplySubmit(c._id)}
                          disabled={replySubmitting[c._id]}
                          className="btn-primary"
                        >
                          {replySubmitting[c._id] ? 'Replying…' : 'Reply'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setReplyingTo(null)}
                          className="text-sm text-ink/60 hover:text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {commentReplies(c._id).length > 0 && (
                    <ul className="mt-5 space-y-4 pl-12 border-l border-ink/10">
                      {commentReplies(c._id).map((reply) => (
                        <li key={reply._id} className="space-y-2">
                          <div className="flex gap-3">
                            <div className="w-8 h-8 rounded-full bg-forest-100 flex items-center justify-center text-forest-600 font-medium text-sm shrink-0">
                              {reply.author?.name?.charAt(0)?.toUpperCase() || '?'}
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-sm">{reply.author?.name || 'Deleted user'}</span>
                                <span className="text-xs text-ink/40">{timeAgo(reply.createdAt)}</span>
                              </div>
                              <p className="text-ink/80 text-sm mt-1 whitespace-pre-wrap">{reply.text}</p>
                              <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-ink/60">
                                <button
                                  type="button"
                                  onClick={() => handleCommentLike(reply._id)}
                                  disabled={!user || likeLoading[reply._id]}
                                  className="hover:text-forest-500"
                                >
                                  {isCommentLiked(reply) ? 'Unlike' : 'Like'} ({getLikeCount(reply)})
                                </button>
                                {canDelete(reply) && (
                                  <button
                                    type="button"
                                    onClick={() => handleDelete(reply._id)}
                                    className="text-red-600 hover:underline"
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default CommentSection;
