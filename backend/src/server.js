import http from 'http';
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import mongoSanitize from 'express-mongo-sanitize';

import { connectDB, closeDB } from './config/db.js';
import { apiGatewayMiddleware } from './middleware/apiGateway.js';
import { requestLogger } from './middleware/loggerMiddleware.js';
import { errorHandler } from './middleware/errorHandler.js';
import { initCache, closeCache, getCacheStats } from './utils/cache.js';
import { logger } from './utils/logger.js';

import authRoutes from './routes/authRoutes.js';
import jobRoutes from './routes/jobRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import gatewayRoutes from './routes/gatewayRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const requiredEnv = ['PORT', 'JWT_SECRET'];
const missingEnv = requiredEnv.filter((key) => !process.env[key]);
if (missingEnv.length > 0) {
  console.error(`Missing required environment variables: ${missingEnv.join(', ')}`);
  process.exit(1);
}

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  })
);

app.use(mongoSanitize());

const clientOrigin = process.env.CLIENT_URL || 'http://localhost:5173';
app.use(
  cors({
    origin: [clientOrigin, 'http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(apiGatewayMiddleware);
app.use(requestLogger);

app.get('/', (req, res) => {
  res.status(200).json({
    status: 'online',
    service: 'Pathlit API',
    gateway: 'Pathlit-API-Gateway/2.0',
    version: '2.0.0',
    frontend: clientOrigin,
    endpoints: {
      health: '/api/health',
      gateway: '/api/gateway/services',
      jobs: '/api/jobs',
      auth: '/api/auth',
      applications: '/api/applications',
      profile: '/api/profile',
      admin: '/api/admin',
    },
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    service: 'Pathlit API',
    gateway: 'Pathlit-API-Gateway/2.0',
    version: '2.0.0',
    environment: process.env.NODE_ENV || 'development',
    cache: getCacheStats().provider,
    timestamp: new Date().toISOString(),
    uptime: `${Math.round(process.uptime())}s`,
  });
});

app.use('/api/gateway', gatewayRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/jobs', jobRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/public', publicRoutes);
app.use('/api/admin', adminRoutes);

app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint '${req.originalUrl}' not found.`,
  });
});

app.use(errorHandler);

const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  await initCache();
  server.listen(PORT, () => {
    logger.info(`Pathlit API Gateway running on port ${PORT}`, {
      port: PORT,
      environment: process.env.NODE_ENV || 'development',
    });
  });
};

startServer();

const gracefulShutdown = async (signal) => {
  logger.info(`Received ${signal}. Shutting down...`);
  server.close(async () => {
    await closeCache();
    await closeDB();
    process.exit(0);
  });

  setTimeout(() => {
    process.exit(1);
  }, 10000);
};

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Promise Rejection:', err);
});
