import {
  type ReservationCreated,
  type ReservationFound,
  reservationLookupSchema,
  reservationSchema,
} from '@veyra/shared';
import { type FastifyPluginCallback } from 'fastify';
import { type Db } from '../db/client.js';
import { parseBody } from '../errors.js';
import { createReservation, findReservation } from '../services/reservations.js';

export const reservationRoutes: FastifyPluginCallback<{ db: Db }> = (app, { db }, done) => {
  // Both routes write or reveal guest data, so both count against the rate limit.
  const limited = { config: { rateLimit: {} } };

  app.post('/reservations', limited, async (request, reply): Promise<ReservationCreated> => {
    // The same schema the form uses: trims, lower-cases the email, checks the cabin size.
    const input = parseBody(reservationSchema, request.body);
    const reservation = await createReservation(db, input);
    request.log.info({ reference: reservation.reference }, 'reservation held');
    void reply.status(201);
    return { reservation };
  });

  app.post('/reservations/lookup', limited, async (request): Promise<ReservationFound> => {
    const input = parseBody(reservationLookupSchema, request.body);
    return { reservation: await findReservation(db, input) };
  });

  done();
};
