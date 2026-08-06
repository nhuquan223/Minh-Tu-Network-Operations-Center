const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const https = require('https');
const fs = require('fs');
require('dotenv').config();

const { sequelize } = require('./models');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const transactionRoutes = require('./routes/transactions');
const ticketRoutes = require('./routes/tickets');
const alertRoutes = require('./routes/alerts');
const analyticsRoutes = require('./routes/analytics');
const dashboardRoutes = require('./routes/dashboard');
const networkRoutes = require('./routes/network');
const errorHandler = require('./middleware/error');
const { startScheduler } = require('./services/alertScheduler');

const app = express();

// 1. Security Headers Configuration (Helmet)
app.use(helmet());

// 2. CORS policy Configuration
const corsOrigin = process.env.CORS_ORIGIN || 'http://localhost:5173';
app.use(
  cors({
    origin: corsOrigin === '*' ? '*' : corsOrigin.split(','),
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
  })
);

// 3. Payload limitation (DoS protection)
app.use(express.json({ limit: '10kb' })); // Limits request body size to 10kb
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// 4. Request Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// 5. Mount API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/network', networkRoutes);

// Health check endpoint
app.get('/', (req, res) => {
  res.json({
    status: 'healthy',
    message: 'Welcome to Minh Tú Telecom Dashboard Backend API.'
  });
});

// Fallback for non-existent routes
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: 'API Endpoint không tồn tại.'
  });
});

// 6. Centralized Error Handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

/**
 * Initializes database connection, starts background tasks, and starts Express server.
 */
const startServer = async () => {
  try {
    // Authenticate and sync Sequelize models
    await sequelize.authenticate();
    console.log('[Database] Kết nối cơ sở dữ liệu thành công.');
    
    // Sync schemas (creates files and schemas if they don't exist, alters existing ones)
    await sequelize.sync({ alter: true });
    console.log('[Database] Đồng bộ hóa các bảng dữ liệu thành công.');

    // Start background node-cron worker tasks
    startScheduler();

    // Infrastructure Security (HTTPS/SSL setup example code)
    const isHttpsConfigured =
      fs.existsSync(path.join(__dirname, 'certs', 'server.key')) &&
      fs.existsSync(path.join(__dirname, 'certs', 'server.cert'));

    if (isHttpsConfigured) {
      const options = {
        key: fs.readFileSync(path.join(__dirname, 'certs', 'server.key')),
        cert: fs.readFileSync(path.join(__dirname, 'certs', 'server.cert'))
      };
      https.createServer(options, app).listen(PORT, () => {
        console.log(`[HTTPS Server] Đang chạy an toàn trên cổng ${PORT}`);
      });
    } else {
      // Fallback to HTTP for development
      app.listen(PORT, () => {
        console.log(`[HTTP Server] Đang chạy trên cổng ${PORT} (Vui lòng cấu hình SSL cho môi trường production)`);
      });
    }
  } catch (error) {
    console.error('[Error] Lỗi khởi động hệ thống:', error.message);
    process.exit(1);
  }
};

startServer();
module.exports = app;
