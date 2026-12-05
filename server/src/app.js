const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const env = require('./config/env');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const paperRoutes = require('./routes/paper.routes');
const chapterRoutes = require('./routes/chapter.routes');
const topicRoutes = require('./routes/topic.routes');
const subtopicRoutes = require('./routes/subtopic.routes');
const catalogueRoutes = require('./routes/catalogue.routes');
const resourceRoutes = require('./routes/resource.routes');
const quizRoutes = require('./routes/quiz.routes');
const questionRoutes = require('./routes/question.routes');
const challengeRoutes = require('./routes/challenge.routes');
const subscriptionRoutes = require('./routes/subscription.routes');
const paymentRoutes = require('./routes/payment.routes');
const attemptRoutes = require('./routes/attempt.routes');
const exerciseRoutes = require('./routes/exercise.routes');
const progressRoutes = require('./routes/progress.routes');
const achievementRoutes = require('./routes/achievement.routes');
const leaderboardRoutes = require('./routes/leaderboard.routes');
const adminMonitoringRoutes = require('./routes/adminMonitoring.routes');

const notFoundHandler = require('./middleware/notFoundHandler');
const errorHandler = require('./middleware/errorHandler');
const { registerObservers } = require('./observers');

registerObservers();

const app = express();

// Security middleware
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

// CORS configuration
const allowedOrigins = [
  env.CLIENT_URL,
  'http://localhost:5173',
  'http://127.0.0.1:5173',
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        origin.endsWith('.vercel.app')
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files (uploaded resources: PDFs, Word documents, Diagrams)
app.use(
  '/uploads',
  (req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.removeHeader('X-Frame-Options');
    next();
  },
  express.static(path.join(__dirname, '../uploads'))
);

// API Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/papers', paperRoutes);
app.use('/api/chapters', chapterRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/subtopics', subtopicRoutes);
app.use('/api/catalogue', catalogueRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/attempts', attemptRoutes);
app.use('/api/exercises', exerciseRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/leaderboard', leaderboardRoutes);
app.use('/api/admin/quiz-monitoring', adminMonitoringRoutes);
app.use('/api/admin/analytics', adminMonitoringRoutes);

// Route Aliases (in case client baseURL is missing the /api prefix)
app.use('/health', healthRoutes);
app.use('/auth', authRoutes);
app.use('/papers', paperRoutes);
app.use('/chapters', chapterRoutes);
app.use('/topics', topicRoutes);
app.use('/subtopics', subtopicRoutes);
app.use('/catalogue', catalogueRoutes);
app.use('/resources', resourceRoutes);
app.use('/quizzes', quizRoutes);
app.use('/questions', questionRoutes);
app.use('/challenges', challengeRoutes);
app.use('/subscriptions', subscriptionRoutes);
app.use('/payments', paymentRoutes);
app.use('/attempts', attemptRoutes);
app.use('/exercises', exerciseRoutes);
app.use('/progress', progressRoutes);
app.use('/achievements', achievementRoutes);
app.use('/leaderboard', leaderboardRoutes);
app.use('/admin/quiz-monitoring', adminMonitoringRoutes);
app.use('/admin/analytics', adminMonitoringRoutes);

// Root path informational endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    name: 'BioLearn BD API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      auth: '/api/auth',
      papers: '/api/papers',
      chapters: '/api/chapters',
      topics: '/api/topics',
      catalogue: '/api/catalogue',
    },
  });
});

// 404 Handler for undefined routes
app.use(notFoundHandler);

// Centralized Error Handling Middleware
app.use(errorHandler);

module.exports = app;
