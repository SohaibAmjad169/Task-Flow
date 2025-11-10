# Real-Time Collaborative Task Timer

A full-stack real-time collaborative task tracking system where multiple users can manage tasks and synchronized timers across devices using WebSockets.

![Tech Stack](https://img.shields.io/badge/Stack-MERN-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.0-green)

## 🚀 Features

✅ **Real-time Collaboration** - Multiple users can work on tasks simultaneously  
✅ **Live Timer Synchronization** - See timer updates across all connected devices  
✅ **User Authentication** - Secure JWT-based authentication  
✅ **Task Management** - Create, edit, delete, and organize tasks  
✅ **Priority & Status Tracking** - Color-coded priorities and status indicators  
✅ **Responsive Design** - Beautiful gradient UI with glass morphism effects  
✅ **WebSocket Integration** - Instant updates without page refresh  

## 🏗️ Architecture

### Technology Stack

#### Backend
- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Real-time**: Socket.IO for WebSocket communication
- **Authentication**: JWT (JSON Web Tokens)
- **Security**: Helmet, CORS, bcrypt

#### Frontend
- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite
- **Routing**: React Router DOM v7
- **Real-time**: Socket.IO Client
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS
- **Notifications**: React Hot Toast

### Project Structure

```
Real-Time-Collaborative/
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── config/      # Database configuration
│   │   ├── controllers/ # Request handlers
│   │   ├── middlewares/ # Auth & error handling
│   │   ├── models/      # Mongoose schemas
│   │   ├── repositories/# Data access layer
│   │   ├── services/    # Business logic
│   │   ├── sockets/     # WebSocket management
│   │   ├── routes/      # API endpoints
│   │   └── utils/       # Helper functions
│   └── package.json
│
├── frontend/            # React + Vite app
│   ├── src/
│   │   ├── api/        # API client & endpoints
│   │   ├── components/ # Reusable components
│   │   ├── context/    # Auth & Socket contexts
│   │   ├── pages/      # Page components
│   │   ├── routes/     # Route configuration
│   │   └── utils/      # Helper functions
│   └── package.json
│
└── README.md           # This file
```

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **MongoDB** (v5.0 or higher)
- **npm** or **yarn**

## 🚀 Quick Start

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Real-Time-Collaborative
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your configuration
# PORT=5000
# MONGO_URI=mongodb://localhost:27017/collaborative-tasks
# JWT_SECRET=your_super_secret_jwt_key_change_in_production
# NODE_ENV=development

# Start MongoDB (if not running)
mongod

# Run the backend server
npm run dev
```

Backend will be running at `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory (from root)
cd frontend

# Install dependencies
npm install

# Create environment file
echo "VITE_API_BASE_URL=http://localhost:5000/api" > .env

# Run the frontend development server
npm run dev
```

Frontend will be running at `http://localhost:5173`

### 4. Access the Application

1. Open your browser and navigate to `http://localhost:5173`
2. Register a new account
3. Create tasks and start tracking time
4. Open multiple browser tabs to see real-time synchronization!

## 📡 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Tasks (Protected Routes)
- `GET /api/tasks` - List user's tasks
- `POST /api/tasks` - Create new task
- `GET /api/tasks/:id` - Get task details
- `PATCH /api/tasks/:id` - Update task
- `DELETE /api/tasks/:id` - Delete task
- `POST /api/tasks/:id/start` - Start timer
- `POST /api/tasks/:id/stop` - Stop timer

## 🔌 WebSocket Events

### Server → Client
- `task:created` - New task notification
- `task:updated` - Task modification updates
- `task:deleted` - Task deletion notification
- `task:timers:update` - Real-time timer synchronization

### Client → Server
- `join:task` - Join a task room for updates
- `leave:task` - Leave a task room

## 🎨 UI Features

### Modern Design
- **Gradient Background** - Purple to indigo gradient
- **Glass Morphism** - Frosted glass effect on cards
- **Smooth Animations** - Fade-in, hover effects, and transitions
- **Color-Coded Status** - Visual priority and status indicators
- **Responsive Layout** - Works on desktop, tablet, and mobile

### View Modes
- **List View** - Table layout with inline editing
- **Grid View** - Card-based layout

### Real-time Indicators
- Green pulse animation for active timers
- Live time tracking updates every second
- Instant status/priority changes across all users

## 🔐 Security

- JWT token authentication
- Bcrypt password hashing (10 rounds)
- CORS protection
- Helmet security headers
- Protected API routes
- Socket.IO authentication middleware
- Input validation and sanitization

## ⏱️ Timer System

The collaborative timer system supports multiple users:

1. **Server-Side Logic** - All calculations on the backend for accuracy
2. **Atomic Operations** - MongoDB transactions prevent race conditions
3. **Multi-User Support** - Each user can run their own timer
4. **Real-Time Updates** - All connected clients receive instant updates
5. **Aggregated Time** - Combines all completed timer sessions

## 🧪 Testing

### Manual Testing Steps

1. Start both backend and frontend servers
2. Register multiple users (use different browsers or incognito mode)
3. Create a task with multiple members
4. Start timers from different users simultaneously
5. Verify real-time updates across all clients
6. Change task status/priority and observe instant updates

### Example API Testing with cURL

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Create Task (use token from login)
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"title":"Test Task","description":"Testing API"}'
```

## 🏗️ Build for Production

### Backend

```bash
cd backend
npm run build
npm start
```

### Frontend

```bash
cd frontend
npm run build
npm run preview
```

The frontend build will be in `frontend/dist/` directory.

## 🚀 Deployment

### Backend Deployment
- Deploy to platforms like Heroku, Railway, Render, or AWS
- Set environment variables for production
- Use MongoDB Atlas for database hosting

### Frontend Deployment
- Deploy to Vercel, Netlify, or any static hosting
- Set production API URL in environment variables
- Build the project before deployment

### Environment Variables

**Backend (.env)**
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_secret_key
NODE_ENV=production
```

**Frontend (.env)**
```env
VITE_API_BASE_URL=https://your-backend-url.com/api
```

## 🐛 Troubleshooting

### Backend Issues
- **MongoDB connection error**: Ensure MongoDB is running
- **Port already in use**: Change PORT in .env or kill the process
- **JWT errors**: Verify JWT_SECRET is set correctly

### Frontend Issues
- **API connection error**: Check VITE_API_BASE_URL in .env
- **401 Unauthorized**: Re-login to get a fresh token
- **WebSocket not connecting**: Verify backend is running and CORS is configured

### Real-time Issues
- **Timer not updating**: Check browser console for WebSocket errors
- **Status not syncing**: Ensure you're joined to the task room
- **Multiple tabs not syncing**: Clear localStorage and re-login

## 📝 Development Scripts

### Backend
```bash
npm run dev      # Development mode with auto-reload
npm run build    # Build TypeScript to JavaScript
npm start        # Production mode
npm run lint     # Run linter
```

### Frontend
```bash
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Preview production build
npm run lint     # Run linter
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

