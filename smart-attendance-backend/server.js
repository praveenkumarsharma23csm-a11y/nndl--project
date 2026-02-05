import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import { errorHandler } from './middleware/errorMiddleware.js';

// Import routes
import authRoutes from './routes/auth.js';
import studentRoutes from './routes/students.js';
import attendanceRoutes from './routes/attendance.js';
import testEmailRoutes from './routes/testEmail.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB (non-blocking)
connectDB().catch((error) => {
  console.error('MongoDB connection failed:', error.message);
  console.error('Server will start but database operations will fail.');
  console.error('Please check your MONGODB_URI in .env file');
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware (for debugging)
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Root route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Smart Attendance System API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      students: '/api/students',
      attendance: '/api/attendance',
      health: '/api/health'
    }
  });
});

// API info endpoint
app.get('/api', (req, res) => {
  res.json({
    message: 'Smart Attendance System API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        me: 'GET /api/auth/me',
        profile: 'PUT /api/auth/profile'
      },
      students: {
        getAll: 'GET /api/students',
        create: 'POST /api/students',
        getById: 'GET /api/students/:id',
        update: 'PUT /api/students/:id',
        delete: 'DELETE /api/students/:id'
      },
      attendance: {
        getAll: 'GET /api/attendance',
        mark: 'POST /api/attendance',
        stats: 'GET /api/attendance/stats',
        byStudent: 'GET /api/attendance/student/:studentId'
      },
      health: 'GET /api/health',
      testEmail: 'POST /api/test-email'
    }
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/test-email', testEmailRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState;
  const dbStates = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting'
  };
  
  res.json({ 
    status: 'OK', 
    message: 'Smart Attendance API is running',
    database: {
      status: dbStates[dbStatus] || 'unknown',
      connected: dbStatus === 1
    }
  });
});

// Ignore favicon and other static file requests
app.get('/favicon.ico', (req, res) => res.status(204).end());

// 404 handler - must be after all routes
app.use((req, res) => {
  // Log the request for debugging
  console.log(`404 - ${req.method} ${req.originalUrl}`);
  res.status(404).json({ 
    message: 'Route not found',
    path: req.originalUrl,
    method: req.method,
    availableRoutes: [
      'POST /api/auth/register',
      'POST /api/auth/login',
      'GET /api/auth/me',
      'PUT /api/auth/profile',
      'GET /api/students',
      'POST /api/students',
      'GET /api/attendance',
      'POST /api/attendance',
      'GET /api/attendance/stats',
    ]
  });
});

// Error handling middleware (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

