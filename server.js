/**
 * Campus Saathi System
 * Main Express Server
 * SDG 4 - Quality Education | SDG 10 - Reduced Inequality | SDG 16 - Peace & Justice
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

// Import route handlers
const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const suggestionRoutes = require('./routes/suggestionRoutes');
const voteRoutes = require('./routes/voteRoutes');
const donationRoutes = require('./routes/donationRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// =============================================
// MIDDLEWARE
// =============================================
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Serve frontend static files
app.use(express.static(path.join(__dirname, 'frontend')));

// =============================================
// API ROUTES
// =============================================
app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/suggestions', suggestionRoutes);
app.use('/api/votes', voteRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Campus Saathi API is running',
    timestamp: new Date().toISOString(),
    sdgs: ['SDG 4 - Quality Education', 'SDG 10 - Reduced Inequality', 'SDG 16 - Peace, Justice and Strong Institutions']
  });
});

// =============================================
// SERVE FRONTEND (catch-all for SPA routing)
// =============================================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend/index.html'));
});

// =============================================
// GLOBAL ERROR HANDLER
// =============================================
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.stack}`);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error'
  });
});

// 404 handler for API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found' });
});

// =============================================
// START SERVER
// =============================================
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════════╗
║   Campus Saathi - Smart Campus Governance            ║
║   Server running at http://localhost:${PORT}           ║
║   SDG 4 | SDG 10 | SDG 16                           ║
╚══════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
