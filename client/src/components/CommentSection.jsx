import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import SendIcon from '@mui/icons-material/Send';

const CommentSection = ({ postId, comments = [], onCommentAdded }) => {
  const { user, api } = useAuth();
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || loading) return;

    setLoading(true);
    try {
      const res = await api.post(`/posts/${postId}/comment`, {
        text: commentText.trim(),
      });
      setCommentText('');
      if (onCommentAdded) onCommentAdded(res.data);
    } catch (err) {
      console.error('Failed to add comment:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateStr) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now - date;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHour = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'just now';
    if (diffMin < 60) return `${diffMin}m ago`;
    if (diffHour < 24) return `${diffHour}h ago`;
    if (diffDay < 7) return `${diffDay}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="comment-section">
      {comments.length > 0 && (
        <div className="comment-list">
          {comments.map((comment, index) => {
            const initial = comment.username
              ? comment.username.charAt(0).toUpperCase()
              : '?';

            return (
              <div key={comment._id || index} className="comment-item">
                <div
                  className="comment-avatar"
                  style={{
                    backgroundColor: `hsl(${
                      comment.username
                        ? comment.username.charCodeAt(0) * 15
                        : 200
                    }, 60%, 50%)`,
                  }}
                >
                  {initial}
                </div>
                <div className="comment-body">
                  <div className="comment-username">{comment.username}</div>
                  <div className="comment-text">{comment.text}</div>
                  {comment.createdAt && (
                    <div className="comment-time">
                      {formatTime(comment.createdAt)}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <form className="comment-input-row" onSubmit={handleSubmit}>
        <input
          className="comment-input"
          type="text"
          placeholder="Write a comment..."
          value={commentText}
          onChange={(e) => setCommentText(e.target.value)}
          maxLength={500}
          disabled={loading}
        />
        <button
          className="comment-send-btn"
          type="submit"
          disabled={!commentText.trim() || loading}
          title="Send comment"
        >
          <SendIcon style={{ fontSize: 16 }} />
        </button>
      </form>
    </div>
  );
};

export default CommentSection;
