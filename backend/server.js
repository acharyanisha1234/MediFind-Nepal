
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const morgan = require('morgan');

dotenv.config();

const connectDB = require('./src/config/db');

// Routes
const authRoutes = require('./src/routes/authRoutes');
const otpRoutes = require('./src/routes/otpRoutes');
const pharmacyRoutes = require('./src/routes/pharmacyRoutes');
const adminRoutes = require('./src/routes/adminRoutes');

// Services
const {
  startApplicationDeadlineScheduler
} = require('./src/services/applicationDeadlineScheduler');

const {
  verifyEmailConnection
} = require('./src/services/emailService');

const app = express();

// Allow one or multiple frontend URLs from environment variables.
const allowedOrigins = (
  process.env.CLIENT_URL || 'http://localhost:5173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header, such as Postman.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error('Not allowed by CORS'));
    },
    credentials: true
  })
);

// Request body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// HTTP request logging in development
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/auth', otpRoutes);
app.use('/api/pharmacy', pharmacyRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'MediFind Nepal API is running'
  });
});

// API 404 handler
app.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API route not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err.message);

  if (res.headersSent) {
    return next(err);
  }

  const statusCode = err.status || err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message:
      statusCode !== 500
        ? err.message
        : 'Internal server error',

    ...(process.env.NODE_ENV === 'development' && {
      error: err.message
    })
  });
});

// Start server only after MongoDB connection
const startServer = async () => {
  try {
    // Connect MongoDB
    await connectDB();
    console.log('MongoDB connected successfully.');

    // Verify Gmail SMTP connection
    console.log('Checking Gmail SMTP connection...');

    await verifyEmailConnection();

    // Start pharmacy application deadline scheduler
    console.log(
      'Starting pharmacy application deadline scheduler...'
    );

    startApplicationDeadlineScheduler();

    // Start Express server
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`MediFind Nepal server running on port ${PORT}`);
      console.log(
        `Environment: ${process.env.NODE_ENV || 'development'}`
      );
    });

  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();

module.exports = app;
