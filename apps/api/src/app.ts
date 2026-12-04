import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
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
    // In production the API sits behind the Vercel rewrite and Railway's proxy;
    // trust X-Forwarded-For there so the rate limit counts real clients rather
    // than one shared proxy address. Trade-off: a client calling Railway
    // directly can forge the header to dodge the limit, never to block others.
    trustProxy: env.NODE_ENV === 'production',
  });

  await app.register(cors, { origin: env.CORS_ORIGINS, methods: ['GET', 'POST'] });

  // Opt-in per route (`config: { rateLimit: {} }`): reads stay unlimited.
  await app.register(rateLimit, {
    global: false,
    max: env.RATE_LIMIT_MAX,
    timeWindow: '15 minutes',
    errorResponseBuilder: (_request, context) =>
      new AppError(
        429,
        'rate_limited',
        `Too many requests from this connection. Please try again in ${context.after}.`,
      ),
  });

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
