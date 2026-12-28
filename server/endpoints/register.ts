import { Router } from 'express';
import { registerRequestSchema } from '../../src/types/auth';
import { createAccount, startSession } from '../session';

export const registerRouter = Router();

registerRouter.post('/register', async (request, response) => {
  const registration = registerRequestSchema.safeParse(request.body);

  if (!registration.success) return response.sendStatus(400);

  const { password, ...profile } = registration.data;
  const user = await createAccount(profile, password);

  if (!user) return response.sendStatus(409);

  startSession(request, response, user);
  response.status(201).json(user);
});
