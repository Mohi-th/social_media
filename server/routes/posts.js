const express = require('express');
const multer = require('multer');
const Post = require('../models/Post');
const auth = require('../middleware/auth');
const { uploadToCloudinary } = require('../config/cloudinary');

const router = express.Router();

// Multer config — memory storage for Cloudinary upload
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// POST /api/posts — Create a new post
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const { text } = req.body;
    let imageUrl = null;
    let imagePublicId = null;

    // Upload image to Cloudinary if provided
    if (req.file) {
      const result = await uploadToCloudinary(req.file.buffer);
      imageUrl = result.secure_url;
      imagePublicId = result.public_id;
    }

    if (!text && !imageUrl) {
      return res.status(400).json({ message: 'Post must have either text or an image' });
    }

    const post = new Post({
      author: req.user._id,
      text: text || null,
      image: imageUrl,
      imagePublicId,
    });

    await post.save();
    await post.populate('author', 'username email avatarColor profilePic');

    // Emit new post event via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.emit('newPost', post);
    }

    res.status(201).json(post);
  } catch (error) {
    console.error('Create post error:', error);
    if (error.message === 'Only image files are allowed') {
      return res.status(400).json({ message: error.message });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/posts — Get all posts (feed)
router.get('/', async (req, res) => {
  try {
    const { sort } = req.query;
    let sortOption = { createdAt: -1 }; // default: newest first

    const posts = await Post.find()
      .populate('author', 'username email avatarColor profilePic')
      .sort(sortOption)
      .lean();

    // Apply sorting based on query
    if (sort === 'most-liked') {
      posts.sort((a, b) => b.likes.length - a.likes.length);
    } else if (sort === 'most-commented') {
      posts.sort((a, b) => b.comments.length - a.comments.length);
    }

    res.json(posts);
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/posts/:id/like — Toggle like on a post
router.put('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const existingLikeIndex = post.likes.findIndex(
      (like) => like.userId.toString() === req.user._id.toString()
    );

    if (existingLikeIndex > -1) {
      // Unlike
      post.likes.splice(existingLikeIndex, 1);
    } else {
      // Like
      post.likes.push({
        userId: req.user._id,
        username: req.user.username,
      });
    }

    await post.save();
    await post.populate('author', 'username email avatarColor profilePic');

    // Emit like update via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.emit('postLiked', {
        postId: post._id,
        likes: post.likes,
      });
    }

    res.json(post);
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/posts/:id/comment — Add comment to a post
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ message: 'Comment text is required' });
    }

    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    const newComment = {
      userId: req.user._id,
      username: req.user.username,
      text: text.trim(),
    };

    post.comments.push(newComment);
    await post.save();
    await post.populate('author', 'username email avatarColor profilePic');

    const addedComment = post.comments[post.comments.length - 1];

    // Emit comment update via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.emit('postCommented', {
        postId: post._id,
        comment: addedComment,
        commentsCount: post.comments.length,
      });
    }

    res.status(201).json(post);
  } catch (error) {
    console.error('Comment post error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
