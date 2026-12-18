import { Router } from 'express';
import { register } from '../session.ts';
import { registerRequestSchema } from '../../src/types/auth.ts';
const router = Router();
router.post('/register', (req, res) => {
  const data = registerRequestSchema.safeParse(req.body).data;
  if (!data || data.password.length < 6) return res.sendStatus(422);
  const user = register(data.email, data.password, data.fullName, data.role);
  res.status(user ? 201 : 409).json(user ?? null);
});
export default router;
