import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import authRoutes from './modules/auth/interface/routes/auth.routes';
import bookRoutes from './modules/books/interface/routes/book.routes';
import notificationRoutes from './modules/notifications/interface/routes/notification.routes';
import searchRoutes from './modules/search/interface/routes/search.routes';
import cartRoutes from './modules/bookshelf/interface/routes/cart.routes';
import paymentRoutes from './modules/payments/interface/routes/payment.routes';
import libraryRoutes from './modules/bookshelf/interface/routes/library.routes';
import savedBooksRoutes from './modules/bookshelf/interface/routes/savedBooks.routes';
import shortsRoutes from './modules/shorts/interface/routes/shorts.routes';
import summaryRoutes from './modules/summaries/interface/routes/summary.routes';
import communityRoutes from './modules/community/interface/routes/community.routes';
import messageRoutes from './modules/messages/interface/routes/message.routes';
import audiobookRoutes from './modules/audiobooks/interface/routes/audiobook.routes';
import coReadingRoutes from './modules/co_reading/interface/routes/coReading.routes';
import friendshipRoutes from './modules/friends/interface/routes/friendship.routes';
import gamificationRoutes from './modules/gamification/interface/routes/gamification.routes';
import adminRoutes from './modules/admin/interface/routes/admin.routes';
import bookDisputeRoutes from './modules/book_disputes/interface/routes/bookDispute.routes';
import { errorHandler } from './shared/middleware/errorHandler';
import pool from './shared/database/config';

const app = express();
const PORT: number = process.env.PORT ? parseInt(process.env.PORT) : 3000;

// Middleware
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
}));

// Increase limits for file uploads
app.use(express.json({ limit: '1gb' }));
app.use(express.urlencoded({ extended: true, limit: '1gb' }));

// Serve static files (uploaded files)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Serve admin panel (built via: cd backend/admin-panel && npm run build)
const adminPanelPath = path.join(__dirname, '../public/admin');
app.use('/admin', express.static(adminPanelPath));
// SPA fallback — any /admin/* route returns index.html
app.get(/^\/admin\/.*/, (_req, res) => {
  res.sendFile(path.join(adminPanelPath, 'index.html'));
});

// Request logging middleware (less verbose to avoid memory accumulation)
let requestCount = 0;
app.use((req, res, next) => {
  if (process.env.VERBOSE_LOGGING === 'true') {
    console.log(`📨 ${req.method} ${req.path}`);
  }
  requestCount++;
  // Log stats every 1000 requests instead of every request
  if (requestCount % 1000 === 0) {
    console.log(`✓ Processed ${requestCount} requests`);
  }
  next();
});

// Health check route
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'OK', message: 'Server is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/audiobooks', audiobookRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/library', libraryRoutes);
app.use('/api/saved-books', savedBooksRoutes);
app.use('/api/shorts', shortsRoutes);
app.use('/api/summaries', summaryRoutes);
app.use('/api/communities', communityRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/co-reading', coReadingRoutes);
app.use('/api/friends', friendshipRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/book-disputes', bookDisputeRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

// Test database connection on startup
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('❌ Database connection failed:', err);
  } else {
    console.log('✅ Database connected successfully');
  }
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📱 Android emulator can access via http://10.0.2.2:${PORT}`);
}).on('connection', (socket) => {
  // Increase socket timeout for large file uploads (10 minutes)
  socket.setTimeout(600000);
});

const gracefulShutdown = () => {
  console.log('🛑 Graceful shutdown initiated');
  server.close(() => {
    console.log('✅ Server closed');
    pool.end(() => {
      console.log('✅ Database pool closed');
      process.exit(0);
    });
  });
  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('⚠️ Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

// Handle signals for graceful shutdown
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception:', error);
  gracefulShutdown();
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
});