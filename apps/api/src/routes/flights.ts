import { type FlightList } from '@veyra/shared';
import { type FastifyPluginCallback } from 'fastify';
import { type Db } from '../db/client.js';
import { listFlights } from '../services/flights.js';

export const flightRoutes: FastifyPluginCallback<{ db: Db }> = (app, { db }, done) => {
  app.get('/flights', async (_request, reply): Promise<FlightList> => {
    // Seat counts must be fresh: the form refetches them right after a 409.
    void reply.header('cache-control', 'no-store');
    return { flights: await listFlights(db) };
  });
  done();
};
