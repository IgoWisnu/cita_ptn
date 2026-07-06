import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

// Middleware
import { errorHandler } from './middleware/error.middleware.js';

// Feature Routes
import authRoutes from './features/auth/auth.routes.js';
import universityRoutes from './features/university/university.routes.js';
import tryoutRoutes from './features/tryout/tryout.routes.js';
import dashboardRoutes from './features/dashboard/dashboard.routes.js';

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors());

// HTTP request logging
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Parse JSON request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'healthy',
    timestamp: new Date(),
    uptime: process.uptime()
  });
});

// Feature API Routes mappings
app.use('/api/auth', authRoutes);
app.use('/api/universities', universityRoutes);
app.use('/api/tryouts', tryoutRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Catch 404 (Not Found)
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Centralized error handler
app.use(errorHandler);

export default app;
