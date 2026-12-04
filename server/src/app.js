const express = require('express');
const cors = require('cors');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const AppError = require('./utils/AppError');
const errorHandler = require('./middleware/error.middleware');
const userRoutes = require('./routes/user.routes');
const skillRoutes = require('./routes/skill.routes');
const careerPathRoutes = require('./routes/careerPath.routes');
const learningResourceRoutes = require('./routes/learningResource.routes');
const opportunityRoutes = require('./routes/opportunity.routes');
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
app.use('/api/skills', skillRoutes);
app.use('/api/career-paths', careerPathRoutes);
app.use('/api/learning-resources', learningResourceRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/applications', applicationRoutes);

// Handle unknown routes
app.use((req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

// Centralized error handler (must be registered last)
app.use(errorHandler);

module.exports = app;
