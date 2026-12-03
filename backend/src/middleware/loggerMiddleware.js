import morgan from 'morgan';
import { logger } from '../utils/logger.js';

morgan.token('request-id', (req) => req.requestId || '-');
morgan.token('target-service', (req) => req.targetService || 'core-gateway');

const stream = {
  write: (message) => {
    const trimmed = message.trim();
    try {
      const parsed = JSON.parse(trimmed);
      logger.http(`${parsed.method} ${parsed.url} ${parsed.status} - ${parsed.responseTimeMs}ms`, parsed);
    } catch {
      logger.http(trimmed);
    }
  },
};

export const requestLogger = morgan(
  (tokens, req, res) =>
    JSON.stringify({
      requestId: tokens['request-id'](req, res),
      service: tokens['target-service'](req, res),
      method: tokens.method(req, res),
      url: tokens.url(req, res),
      status: Number(tokens.status(req, res) || 0),
      responseTimeMs: Number(tokens['response-time'](req, res) || 0),
      ip: tokens['remote-addr'](req, res) || '127.0.0.1',
    }),
  { stream }
);
