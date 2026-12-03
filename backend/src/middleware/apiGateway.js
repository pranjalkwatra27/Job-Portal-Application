import crypto from 'crypto';
import { resolveServiceForPath, recordServiceMetric } from '../services/serviceRegistry.js';

export const apiGatewayMiddleware = (req, res, next) => {
  const start = Date.now();
  const requestId = req.headers['x-request-id'] || crypto.randomUUID().slice(0, 8);
  const targetService = resolveServiceForPath(req.originalUrl || req.url);

  req.requestId = requestId;
  req.targetService = targetService;

  res.setHeader('X-Request-Id', requestId);
  res.setHeader('X-Gateway', 'Pathlit-API-Gateway/2.0');
  res.setHeader('X-Target-Service', targetService);

  const originalEnd = res.end;
  res.end = function (...args) {
    const duration = Date.now() - start;
    if (!res.headersSent) {
      res.setHeader('X-Response-Time', `${duration}ms`);
    }
    recordServiceMetric(targetService, duration);
    return originalEnd.apply(this, args);
  };

  next();
};
