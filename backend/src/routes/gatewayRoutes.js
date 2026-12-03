import express from 'express';
import { getDiscoveredServices } from '../services/serviceRegistry.js';
import { getCacheStats } from '../utils/cache.js';

const router = express.Router();

router.get('/services', (req, res) => {
  const services = getDiscoveredServices();
  res.status(200).json({
    success: true,
    gateway: 'Pathlit-API-Gateway/2.0',
    totalServices: services.length,
    services,
  });
});

router.get('/status', (req, res) => {
  res.status(200).json({
    success: true,
    gateway: 'Pathlit-API-Gateway/2.0',
    environment: process.env.NODE_ENV || 'development',
    uptimeSeconds: Math.round(process.uptime()),
    cache: getCacheStats(),
    services: getDiscoveredServices().length,
    timestamp: new Date().toISOString(),
  });
});

export default router;
