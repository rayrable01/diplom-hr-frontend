import { Router } from 'express';
import { currentUser, endSession, users } from '../session';
import { userSchema } from '../../src/types/auth';

export const authRouter = Router();

authRouter.get('/auth/me', (request, response) => {
  response.json(currentUser(request) ?? null);
});

authRouter.post('/auth/logout', (request, response) => {
  endSession(request, response);
  response.sendStatus(204);
});

authRouter.patch('/auth/me', (request, response) => {
  const user = currentUser(request);

  if (!user) return response.sendStatus(401);

  const profile = userSchema.safeParse({
    ...user,
    ...request.body,
    id: user.id,
    role: user.role,
    createdAt: user.createdAt,
  });

  if (!profile.success || !profile.data.fullName.trim()) return response.sendStatus(400);

  const emailTaken = users.some(
    (account) => account !== user && account.email === profile.data.email,
  );

  if (emailTaken) return response.sendStatus(409);

  Object.assign(user, profile.data);
  response.json(user);
});
