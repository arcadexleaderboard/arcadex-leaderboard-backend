require('dotenv').config();
const express = require('express');
const cors = require('cors');

const publicRoutes = require('../src/routes/public');
const adminRoutes = require('../src/routes/admin');

const app = express();

// Middleware
app.use(cors({
  origin: '*', // Allow all origins (you can restrict this to your Netlify domain)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-Admin-Key']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Wager Leaderboard API',
    version: '1.0.0',
    endpoints: {
      public: [
        'GET /leaderboard?code=ArcadeX',
        'GET /timer',
        'GET /rewards',
        'GET /stats/last14days?code=ArcadeX'
      ],
      admin: [
        'POST /admin/start',
        'POST /admin/reset',
        'POST /admin/update-wagers',
        'GET /admin/status'
      ]
    }
  });
});

// Mount routes
app.use('/', publicRoutes);
app.use('/admin', adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: 'Internal server error'
  });
});

// Export for Vercel
module.exports = app;