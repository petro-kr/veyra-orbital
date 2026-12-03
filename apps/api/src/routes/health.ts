import type { FastifyPluginCallback } from 'fastify';

export const healthRoutes: FastifyPluginCallback = (app, _options, done) => {
  app.get('/health', () => ({
    status: 'ok' as const,
    uptime: Math.round(process.uptime()),
  }));
  done();
};
