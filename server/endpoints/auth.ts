import { Router } from 'express';
import { current, logout } from '../session.ts';
const router = Router();
router.get(['/auth/me', '/api/auth/me'], (req, res) => {
  const user = current(req);
  res.status(user ? 200 : 401).json(user ?? null);
});
router.post('/auth/logout', (req, res) => {
  logout(req);
  res.clearCookie('demoSession').sendStatus(204);
});
export default router;
