const express = require('express');
const cors = require('cors');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const AppError = require('./utils/AppError');
const errorHandler = require('./middleware/error.middleware');
const userRoutes = require('./routes/user.routes');
const profileRoutes = require('./routes/profile.routes');
const opportunityRoutes = require('./routes/opportunity.routes');
const mentorshipRoutes = require('./routes/mentorship.routes');
const adminRoutes = require('./routes/admin.routes');
const notificationRoutes = require('./routes/notification.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const analyticsRoutes = require('./routes/analytics.routes');
const skillRoutes = require('./routes/skill.routes');
const careerPathRoutes = require('./routes/careerPath.routes');
const learningResourceRoutes = require('./routes/learningResource.routes');
const applicationRoutes = require('./routes/application.routes');

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to the SkillBridge API',
  });
});

app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/mentorships', mentorshipRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/career-paths', careerPathRoutes);
app.use('/api/learning-resources', learningResourceRoutes);
app.use('/api/applications', applicationRoutes);

// Handle unknown routes
app.use((req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

// Centralized error handler (must be registered last)
app.use(errorHandler);

module.exports = app;
