import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import CreatePost from '../components/CreatePost';
import PostCard from '../components/PostCard';
import FilterTabs from '../components/FilterTabs';

const Feed = () => {
  const { api } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState('all');

  // Fetch posts
  const fetchPosts = useCallback(async (filter = 'all') => {
    try {
      const params = filter !== 'all' ? { sort: filter } : {};
      const res = await api.get('/posts', { params });
      setPosts(res.data);
    } catch (err) {
      console.error('Failed to fetch posts:', err);
    } finally {
      setLoading(false);
    }
  }, [api]);

  useEffect(() => {
    fetchPosts(activeFilter);
  }, [activeFilter, fetchPosts]);

  // Socket.IO event handlers for real-time updates
  const socketHandlers = useMemo(() => ({
    newPost: (newPost) => {
      setPosts((prev) => [newPost, ...prev]);
    },
    postLiked: ({ postId, likes }) => {
      setPosts((prev) =>
        prev.map((post) =>
          post._id === postId ? { ...post, likes } : post
        )
      );
    },
    postCommented: ({ postId, comment, commentsCount }) => {
      setPosts((prev) =>
        prev.map((post) => {
          if (post._id === postId) {
            const commentExists = post.comments?.some(
              (c) => c._id === comment._id
            );
            if (!commentExists) {
              return {
                ...post,
                comments: [...(post.comments || []), comment],
              };
            }
          }
          return post;
        })
      );
    },
  }), []);

  useSocket(socketHandlers);

  // Handle new post created locally (optimistic — socket will also fire)
  const handlePostCreated = (newPost) => {
    setPosts((prev) => {
      // Avoid duplicates if socket already added it
      if (prev.some((p) => p._id === newPost._id)) return prev;
      return [newPost, ...prev];
    });
  };

  // Handle post updated (from like/comment actions done by current user)
  const handlePostUpdated = (updatedPost) => {
    setPosts((prev) =>
      prev.map((post) =>
        post._id === updatedPost._id ? updatedPost : post
      )
    );
  };

  const handleFilterChange = (filter) => {
    setActiveFilter(filter);
    setLoading(true);
  };

  return (
    <div className="feed-container">
      <CreatePost onPostCreated={handlePostCreated} />

      <FilterTabs activeFilter={activeFilter} onFilterChange={handleFilterChange} />

      {loading ? (
        // Loading skeletons
        Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="glass-card skeleton-post">
            <div className="skeleton-header">
              <div className="skeleton skeleton-avatar" />
              <div style={{ flex: 1 }}>
                <div className="skeleton skeleton-line short" />
                <div
                  className="skeleton skeleton-line"
                  style={{ width: '25%', height: 10 }}
                />
              </div>
            </div>
            <div className="skeleton skeleton-line long" />
            <div className="skeleton skeleton-line medium" />
            {i === 1 && <div className="skeleton skeleton-image" />}
          </div>
        ))
      ) : posts.length === 0 ? (
        <div className="empty-feed">
          <div className="empty-feed-icon">✨</div>
          <h3 className="empty-feed-title">No posts yet</h3>
          <p className="empty-feed-text">
            Be the first to share something with the community!
          </p>
        </div>
      ) : (
        posts.map((post, index) => (
          <PostCard
            key={post._id}
            post={post}
            onPostUpdated={handlePostUpdated}
            style={{ animationDelay: `${index * 0.08}s` }}
          />
        ))
      )}
    </div>
  );
};

export default Feed;
