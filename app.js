/**
 * app.js
 * Cấu hình Express application: middleware toàn cục, routes, error handler
 */

const express = require('express');
const logger = require('./middlewares/logger');
const errorHandler = require('./middlewares/errorHandler');
const studentRoutes = require('./routes/student.routes');

const app = express();

// ─── Middleware toàn cục ──────────────────────────────────────
app.use(express.json());             // Parse JSON body
app.use(express.urlencoded({ extended: true }));
app.use(logger);                     // Ghi log mọi request

// ─── Health check ─────────────────────────────────────────────
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: 'Student Management API đang hoạt động 🎓',
    version: '1.0.0',
    author: 'N23DCCN163',
  });
});

// ─── Routes ───────────────────────────────────────────────────
app.use('/api/students', studentRoutes);

// ─── 404 handler ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Không tìm thấy route: [${req.method}] ${req.originalUrl}`,
  });
});

// ─── Global Error Handler (phải đặt cuối cùng) ────────────────
app.use(errorHandler);

module.exports = app;
