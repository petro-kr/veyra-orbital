import cors from '@fastify/cors';
import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import type { Env } from './env.js';
import { healthRoutes } from './routes/health.js';

/** Builds the Fastify instance without listening, so tests can inject requests. */
export async function buildApp(env: Env): Promise<FastifyInstance> {
  const app = Fastify({
    logger: env.NODE_ENV === 'development' ? { level: 'info' } : { level: 'warn' },
  });

  await app.register(cors, { origin: env.CORS_ORIGINS, methods: ['GET', 'POST'] });

  // Thrown errors are not always FastifyErrors, so code/statusCode may be missing.
  app.setErrorHandler<Error & Partial<FastifyError>>((error, _request, reply) => {
    app.log.error(error);
    const statusCode = error.statusCode ?? 500;
    void reply.status(statusCode).send({
      error: {
        code: statusCode >= 500 ? 'internal_error' : (error.code ?? 'bad_request'),
        message: statusCode >= 500 ? 'Something went wrong on our side.' : error.message,
      },
    });
  });

  app.setNotFoundHandler((request, reply) => {
    void reply.status(404).send({
      error: { code: 'not_found', message: `Route ${request.method} ${request.url} not found` },
    });
  });

  await app.register(healthRoutes, { prefix: '/api' });

  return app;
}
