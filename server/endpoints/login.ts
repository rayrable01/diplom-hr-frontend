import { Router } from 'express';
import { login } from '../session.ts';
import { loginRequestSchema } from '../../src/types/auth.ts';
const router = Router();
router.post('/login', (req, res) => {
  const data = loginRequestSchema.safeParse(req.body).data;
  const user = data && login(data.email, data.password, res);
  if (!user) return res.sendStatus(401);
  res.json({ user, accessToken: 'mock-access-token', tokenType: 'Bearer' });
});
export default router;
