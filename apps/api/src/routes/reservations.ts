import { type ReservationCreated, reservationSchema } from '@veyra/shared';
import { type FastifyPluginCallback } from 'fastify';
import { type Db } from '../db/client.js';
import { parseBody } from '../errors.js';
import { createReservation } from '../services/reservations.js';

export const reservationRoutes: FastifyPluginCallback<{ db: Db }> = (app, { db }, done) => {
  app.post('/reservations', async (request, reply): Promise<ReservationCreated> => {
    // The same schema the form uses: trims, lower-cases the email, checks the cabin size.
    const input = parseBody(reservationSchema, request.body);
    const reservation = await createReservation(db, input);
    request.log.info({ reference: reservation.reference }, 'reservation held');
    void reply.status(201);
    return { reservation };
  });
  done();
};
