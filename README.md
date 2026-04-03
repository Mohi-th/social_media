# 🌐 Social Media App

A full-stack social media application built with **React.js** and **Node.js** featuring real-time interactions, image uploads, and a premium dark-themed glassmorphism UI.

---

## ✨ Features

- **User Authentication** — Secure signup & login with JWT-based authentication
- **Profile Avatars** — Optional profile picture upload via Cloudinary, with auto-generated colored initials as fallback
- **Create Posts** — Share text posts, image posts, or both
- **Image Uploads** — Cloudinary-powered image hosting with automatic optimization
- **Like & Unlike** — Toggle likes on posts with real-time count updates
- **Comments** — Add comments on any post with instant visibility
- **Real-Time Updates** — Socket.IO powered live feed — see new posts, likes, and comments instantly without refreshing
- **Feed Sorting** — Filter the feed by newest, most liked, or most commented
- **Responsive Design** — Fully responsive glassmorphism UI with skeleton loading states
- **Protected Routes** — Route guards for authenticated and public pages

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 19** | UI library |
| **React Router v7** | Client-side routing |
| **Axios** | HTTP client |
| **Socket.IO Client** | Real-time WebSocket communication |
| **MUI (Material UI)** | Icon components |
| **Vite 8** | Build tool & dev server |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js** | Runtime environment |
| **Express.js** | Web framework |
| **MongoDB (Mongoose)** | Database & ODM |
| **Socket.IO** | Real-time bidirectional communication |
| **JWT (jsonwebtoken)** | Authentication tokens |
| **bcrypt.js** | Password hashing |
| **Cloudinary** | Image upload & storage |
| **Multer** | Multipart form data handling |

---

## 📁 Project Structure

```
social_media/
├── client/                     # React frontend (Vite)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── CommentSection.jsx   # Comment list & input
│   │   │   ├── CreatePost.jsx       # New post form with image upload
│   │   │   ├── FilterTabs.jsx       # Feed sorting tabs
│   │   │   ├── Navbar.jsx           # Top navigation bar
│   │   │   └── PostCard.jsx         # Individual post card
│   │   ├── context/
│   │   │   └── AuthContext.jsx      # Auth state & API helpers
│   │   ├── hooks/
│   │   │   └── useSocket.js         # Socket.IO connection hook
│   │   ├── pages/
│   │   │   ├── Feed.jsx             # Main feed page
│   │   │   ├── Login.jsx            # Login page
│   │   │   └── Signup.jsx           # Signup page
│   │   ├── App.jsx                  # Root component & routing
│   │   ├── App.css                  # Global styles (glassmorphism theme)
│   │   └── main.jsx                 # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── server/                     # Node.js backend
│   ├── config/
│   │   ├── cloudinary.js            # Cloudinary configuration
│   │   └── db.js                    # MongoDB connection
│   ├── middleware/
│   │   └── auth.js                  # JWT authentication middleware
│   ├── models/
│   │   ├── Post.js                  # Post schema (likes, comments)
│   │   └── User.js                  # User schema (auth, avatar)
│   ├── routes/
│   │   ├── auth.js                  # Auth endpoints (signup, login, me)
│   │   └── posts.js                 # Post endpoints (CRUD, like, comment)
│   ├── server.js                    # Express + Socket.IO entry point
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **MongoDB** (local instance or [MongoDB Atlas](https://www.mongodb.com/atlas))
- **Cloudinary** account ([sign up free](https://cloudinary.com/))

### 1. Clone the repository

```bash
git clone https://github.com/Mohi-th/social_media.git
cd social_media
```

### 2. Setup the Backend

```bash
cd server
npm install
```

Create a `.env` file in the `server/` directory:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

Start the server:

```bash
# Development (with hot reload)
npm run dev

# Production
npm start
```

### 3. Setup the Frontend

```bash
cd client
npm install
```

Create a `.env` file in the `client/` directory:

```env
VITE_API_URL=http://localhost:5000
```

Start the dev server:

```bash
npm run dev
```

The app will be available at **http://localhost:5173**

---

## 📡 API Endpoints

### Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `POST` | `/api/auth/signup` | Register a new user (supports profile pic upload) | ❌ |
| `POST` | `/api/auth/login` | Login with email & password | ❌ |
| `GET` | `/api/auth/me` | Get current authenticated user | ✅ |

### Posts

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| `GET` | `/api/posts` | Get all posts (supports `?sort=most-liked\|most-commented`) | ❌ |
| `POST` | `/api/posts` | Create a new post (text and/or image) | ✅ |
| `PUT` | `/api/posts/:id/like` | Toggle like on a post | ✅ |
| `POST` | `/api/posts/:id/comment` | Add a comment to a post | ✅ |

### Health Check

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Server health status |

---

## 🔌 Real-Time Events (Socket.IO)

| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `newPost` | Server → Client | `Post` object | Emitted when a new post is created |
| `postLiked` | Server → Client | `{ postId, likes }` | Emitted when a post is liked/unliked |
| `postCommented` | Server → Client | `{ postId, comment, commentsCount }` | Emitted when a new comment is added |

---

## 🗄️ Database Models

### User
| Field | Type | Description |
|-------|------|-------------|
| `username` | String | Unique, 3–30 characters |
| `email` | String | Unique, valid email format |
| `password` | String | Hashed with bcrypt (12 salt rounds) |
| `avatarColor` | String | Random hex color for initials avatar |
| `profilePic` | String | Cloudinary URL (optional) |

### Post
| Field | Type | Description |
|-------|------|-------------|
| `author` | ObjectId → User | Post creator reference |
| `text` | String | Post content (max 2000 chars) |
| `image` | String | Cloudinary URL (optional) |
| `likes` | Array | `[{ userId, username }]` |
| `comments` | Array | `[{ userId, username, text, timestamps }]` |

---

## 🎨 UI Design

The application features a **dark-themed glassmorphism** design with:

- Frosted glass card effects with backdrop blur
- Smooth gradient accent colors
- Skeleton loading animations for content placeholders
- Staggered entry animations on post cards
- Responsive layout optimized for mobile and desktop
- Auto-generated colorful avatar initials

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).
