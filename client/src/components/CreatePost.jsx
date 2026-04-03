import { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined';
import SendIcon from '@mui/icons-material/Send';
import CloseIcon from '@mui/icons-material/Close';
import CircularProgress from '@mui/material/CircularProgress';

const CreatePost = ({ onPostCreated }) => {
  const { user, api } = useAuth();
  const [text, setText] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleImageSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Image must be less than 5MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async () => {
    if (!text.trim() && !imageFile) return;

    setLoading(true);
    try {
      const formData = new FormData();
      if (text.trim()) formData.append('text', text.trim());
      if (imageFile) formData.append('image', imageFile);

      const res = await api.post('/posts', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      setText('');
      removeImage();
      if (onPostCreated) onPostCreated(res.data);
    } catch (err) {
      console.error('Failed to create post:', err);
      alert(err.response?.data?.message || 'Failed to create post');
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.username
    ? user.username.slice(0, 2).toUpperCase()
    : '??';

  const canPost = (text.trim() || imageFile) && !loading;

  return (
    <div className="create-post glass-card">
      <div className="create-post-header">
        <div
          className="create-post-avatar"
          style={{ backgroundColor: user?.profilePic ? 'transparent' : (user?.avatarColor || '#7c5cfc') }}
        >
          {user?.profilePic ? (
            <img src={user.profilePic} alt={user.username} />
          ) : (
            initials
          )}
        </div>
        <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          Create Post
        </span>
      </div>

      <textarea
        className="create-post-textarea"
        placeholder="What's on your mind?"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={2000}
        disabled={loading}
      />

      {imagePreview && (
        <div className="create-post-image-preview">
          <img src={imagePreview} alt="Preview" />
          <button
            className="create-post-image-remove"
            onClick={removeImage}
            disabled={loading}
          >
            <CloseIcon style={{ fontSize: 16 }} />
          </button>
        </div>
      )}

      <div className="create-post-actions">
        <div className="create-post-tools">
          <button
            className="create-post-tool-btn"
            onClick={() => fileInputRef.current?.click()}
            disabled={loading}
            title="Add image"
          >
            <CameraAltOutlinedIcon style={{ fontSize: 22 }} />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            style={{ display: 'none' }}
          />
        </div>

        <button
          className="create-post-submit"
          onClick={handleSubmit}
          disabled={!canPost}
        >
          {loading ? (
            <CircularProgress size={18} style={{ color: '#0a0a1a' }} />
          ) : (
            <>
              <SendIcon style={{ fontSize: 16 }} />
              Post
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default CreatePost;
