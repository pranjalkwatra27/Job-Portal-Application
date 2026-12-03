import crypto from 'crypto';

const registry = new Map();

const defaultServices = [
  { name: 'auth-service', basePath: '/api/auth', description: 'Authentication, JWT tokens, and user sessions' },
  { name: 'jobs-service', basePath: '/api/jobs', description: 'Job listings, search filters, and caching' },
  { name: 'applications-service', basePath: '/api/applications', description: 'Job applications, hiring stages, and skill quiz' },
  { name: 'profile-service', basePath: '/api/profile', description: 'Candidate profiles, resumes, and match scores' },
  { name: 'notifications-service', basePath: '/api/notifications', description: 'Real-time SSE alerts and user notifications' },
  { name: 'public-service', basePath: '/api/public', description: 'Public candidate profiles and company directory' },
  { name: 'admin-service', basePath: '/api/admin', description: 'Platform analytics, job approvals, and user management' },
];

export const initServiceRegistry = () => {
  const now = new Date().toISOString();
  defaultServices.forEach((svc) => {
    registry.set(svc.name, {
      ...svc,
      instanceId: `${svc.name}-${crypto.randomBytes(3).toString('hex')}`,
      version: '2.0.0',
      status: 'healthy',
      registeredAt: now,
      lastHeartbeat: now,
      requestCount: 0,
      totalLatencyMs: 0,
      avgLatencyMs: 0,
    });
  });
};

export const resolveServiceForPath = (urlPath) => {
  for (const svc of registry.values()) {
    if (urlPath.startsWith(svc.basePath)) {
      return svc.name;
    }
  }
  return 'api-gateway';
};

export const recordServiceMetric = (serviceName, latencyMs) => {
  const svc = registry.get(serviceName);
  if (!svc) return;
  svc.requestCount += 1;
  svc.totalLatencyMs += latencyMs;
  svc.avgLatencyMs = Number((svc.totalLatencyMs / svc.requestCount).toFixed(2));
  svc.lastHeartbeat = new Date().toISOString();
};

export const getDiscoveredServices = () => {
  return Array.from(registry.values()).map(({ totalLatencyMs, ...rest }) => rest);
};

initServiceRegistry();
