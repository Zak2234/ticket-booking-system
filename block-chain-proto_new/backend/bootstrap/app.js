const express = require('express');
const cors = require('cors');

const authRoutes = require('../routes/auth');
const eventRoutes = require('../routes/events');
const ticketRoutes = require('../routes/tickets');
const verifyRoutes = require('../routes/verify');
const emailRoutes = require('../routes/email');
const registrationRoutes = require('../routes/registrations');
const calendarRoutes = require('../routes/calendars');
const notificationRoutes = require('../routes/notifications');
require('dotenv').config();
const app = express();


// ── Middleware ──────────────────────────────────────────────
app.use(cors({ origin: '*', credentials: true }));
app.use(express.json({ limit: '10mb' }));

// ── API Routes ─────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/verify', verifyRoutes);
app.use('/api/email', emailRoutes);
app.use('/api/registrations', registrationRoutes);
app.use('/api/calendars', calendarRoutes);
app.use('/api/notifications', notificationRoutes);

// ── Health check ───────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = app;
