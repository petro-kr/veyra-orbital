import cors from '@fastify/cors';
import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import { type Db } from './db/client.js';
import type { Env } from './env.js';
import { AppError } from './errors.js';
import { flightRoutes } from './routes/flights.js';
import { healthRoutes } from './routes/health.js';
import { reservationRoutes } from './routes/reservations.js';

interface AppDeps {
  env: Env;
  db: Db;
}

/** Builds the Fastify instance without listening, so tests can inject requests. */
export async function buildApp({ env, db }: AppDeps): Promise<FastifyInstance> {
  const app = Fastify({
    logger: env.NODE_ENV === 'development' ? { level: 'info' } : { level: 'warn' },
  });

  await app.register(cors, { origin: env.CORS_ORIGINS, methods: ['GET', 'POST'] });

  // Thrown errors are not always FastifyErrors, so code/statusCode may be missing.
  app.setErrorHandler<Error & Partial<FastifyError>>((error, request, reply) => {
    if (error instanceof AppError) {
      // Expected outcomes (validation, sold out): not worth an error-level log.
      request.log.info({ code: error.code }, error.message);
      return reply.status(error.statusCode).send(error.toBody());
    }
    const statusCode = error.statusCode ?? 500;
    if (statusCode >= 500) request.log.error(error);
    else request.log.info({ code: error.code }, error.message);
    return reply.status(statusCode).send({
      error: {
        code: statusCode >= 500 ? 'internal_error' : 'bad_request',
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
  await app.register(flightRoutes, { prefix: '/api', db });
  await app.register(reservationRoutes, { prefix: '/api', db });

  return app;
}
