import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler } from './middleware/error.middleware';
import { apiLimiter } from './middleware/rateLimit.middleware';
import { apiV1Routes } from './routes';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // Strict CORS configuration allowing credentials for HTTP-only auth cookies
  app.use(
    cors({
      origin: env.FRONTEND_URL.split(',').map((u) => u.trim()),
      credentials: true,
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.use(cookieParser(env.COOKIE_SECRET));
  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true, limit: '2mb' }));

  // Health check endpoint for uptime monitoring & deployment readiness
  app.get('/health', (_req, res) => {
    res.status(200).json({
      success: true,
      service: 'docmind-backend',
      company: 'Dareem',
      status: 'healthy',
      neon: {
        branch: env.NEON_BRANCH || null,
        postgres: Boolean(env.DATABASE_URL),
        objectStorage: Boolean(env.AWS_ENDPOINT_URL_S3 && env.AWS_ACCESS_KEY_ID),
        aiGateway: Boolean(env.NEON_AI_GATEWAY_BASE_URL && env.NEON_AI_GATEWAY_TOKEN),
        auth: Boolean(env.NEON_AUTH_BASE_URL),
        realtime: Boolean(env.NEON_REALTIME_URL && env.NEON_REALTIME_SECRET),
        functions: Boolean(env.NEON_FUNCTION_HOST_SUFFIX),
      },
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/v1', apiLimiter, apiV1Routes);

  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: {
        code: 'ROUTE_NOT_FOUND',
        message: 'The requested API endpoint does not exist',
      },
    });
  });

  app.use(errorHandler);

  return app;
}
