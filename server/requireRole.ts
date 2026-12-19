import type { RequestHandler } from 'express';
import type { User } from '../src/types/auth.ts';
import { current } from './session.ts';

export const requireRole =
  (role: User['role']): RequestHandler<Record<string, string>> =>
  (req, res, next) => {
    const user = current(req);
    if (user?.role !== role) return res.sendStatus(403);
    res.locals.user = user;
    next();
  };
