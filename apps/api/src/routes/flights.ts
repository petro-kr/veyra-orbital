import { type FlightList } from '@veyra/shared';
import { type FastifyPluginCallback } from 'fastify';
import { type Db } from '../db/client.js';
import { listFlights } from '../services/flights.js';

export const flightRoutes: FastifyPluginCallback<{ db: Db }> = (app, { db }, done) => {
  app.get('/flights', async (_request, reply): Promise<FlightList> => {
    // Seats change as people book; allow a short shared cache, never a stale page.
    void reply.header('cache-control', 'public, max-age=10');
    return { flights: await listFlights(db) };
  });
  done();
};
