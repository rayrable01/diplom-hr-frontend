import { Router } from 'express';
import { loginRequestSchema } from '../../src/types/auth';
import { authenticate, startSession } from '../session';

export const loginRouter = Router();

loginRouter.post('/login', async (request, response) => {
  const credentials = loginRequestSchema.safeParse(request.body);

  if (!credentials.success) return response.sendStatus(400);

  const { email, password } = credentials.data;
  const user = await authenticate(email, password);

  if (!user) return response.sendStatus(401);

  startSession(request, response, user);
  response.json({ user });
});
