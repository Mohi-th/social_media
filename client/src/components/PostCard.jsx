import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import CommentSection from './CommentSection';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';

const PostCard = ({ post, onPostUpdated, style }) => {
  const { user, api } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [likeAnimating, setLikeAnimating] = useState(false);
  const [lightbox, setLightbox] = useState(false);

  const isLiked = post.likes?.some(
    (like) => like.userId === user?._id
  );

  const handleLike = async () => {
    try {
      setLikeAnimating(true);
      const res = await api.put(`/posts/${post._id}/like`);
      if (onPostUpdated) onPostUpdated(res.data);
      setTimeout(() => setLikeAnimating(false), 500);
    } catch (err) {
      console.error('Failed to like post:', err);
      setLikeAnimating(false);
    }
  };

  const handleCommentAdded = (updatedPost) => {
    if (onPostUpdated) onPostUpdated(updatedPost);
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
    return date.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const authorName = post.author?.username || 'Unknown';
  const authorColor = post.author?.avatarColor || '#7c5cfc';
  const authorPic = post.author?.profilePic || null;
  const initials = authorName.slice(0, 2).toUpperCase();

  return (
    <>
      <div className="post-card glass-card" style={style}>
        {/* Header */}
        <div className="post-card-header">
          <div
            className="post-avatar"
            style={{ backgroundColor: authorPic ? 'transparent' : authorColor }}
          >
            {authorPic ? (
              <img src={authorPic} alt={authorName} />
            ) : (
              initials
            )}
          </div>
          <div className="post-user-info">
            <div className="post-username">{authorName}</div>
            <div className="post-time">{formatTime(post.createdAt)}</div>
          </div>
        </div>

        {/* Text content */}
        {post.text && <p className="post-text">{post.text}</p>}

        {/* Image */}
        {post.image && (
          <img
            className="post-image"
            src={post.image}
            alt="Post"
            loading="lazy"
            onClick={() => setLightbox(true)}
          />
        )}

        {/* Actions */}
        <div className="post-actions">
          <button
            className={`post-action-btn ${isLiked ? 'liked' : ''}`}
            onClick={handleLike}
          >
            {isLiked ? (
              <FavoriteIcon
                className={`like-icon ${likeAnimating ? 'animating' : ''}`}
                style={{ fontSize: 20 }}
              />
            ) : (
              <FavoriteBorderIcon style={{ fontSize: 20 }} />
            )}
            <span>{post.likes?.length || 0}</span>
          </button>

          <button
            className="post-action-btn comment-btn"
            onClick={() => setShowComments(!showComments)}
          >
            <ChatBubbleOutlineIcon style={{ fontSize: 19 }} />
            <span>{post.comments?.length || 0}</span>
          </button>
        </div>

        {/* Comments */}
        {showComments && (
          <CommentSection
            postId={post._id}
            comments={post.comments || []}
            onCommentAdded={handleCommentAdded}
          />
        )}
      </div>

      {/* Lightbox */}
      {lightbox && post.image && (
        <div className="lightbox-overlay" onClick={() => setLightbox(false)}>
          <img
            className="lightbox-image"
            src={post.image}
            alt="Full size"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
};

export default PostCard;
