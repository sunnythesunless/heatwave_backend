const express = require('express');
const connectDB = require('./config/db');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const helmet = require('helmet');
const cors = require('cors');

const { rateLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');
const shelterRoutes = require('./routes/shelter.routes');

const logger = require('./utils/logger');

const app = express();

// Create logs directory if it doesn't exist
const logsDir = path.join(__dirname, 'logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir);
}

// Connect to database
connectDB();

// Security middleware
app.use(helmet());
app.use(cors({ 
  origin: process.env.BASE_URL || 'http://localhost:3000',
  credentials: true 
}));
app.use(rateLimiter);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl} - ${req.ip}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/shelters', shelterRoutes);

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  });
});

// Error handler (must be last)
app.use(errorHandler);

// Add this to your server.js file
const { closeTransporter } = require('./utils/sendEmail');

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received');
  closeTransporter();
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received');
  closeTransporter();
  process.exit(0);
});


const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, () => {
  logger.info(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});

module.exports = app;
