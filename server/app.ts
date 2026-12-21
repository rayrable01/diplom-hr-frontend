import express from 'express';
import cors from 'cors';
import healthRouter from './endpoints/health.ts';
import configRouter from './endpoints/config.ts';
import authRouter from './endpoints/auth.ts';
import registerRouter from './endpoints/register.ts';
import loginRouter from './endpoints/login.ts';
import vacanciesRouter from './endpoints/vacancies.ts';

import resumesRouter from './endpoints/resumes.ts';
import applicationsRouter from './endpoints/applications.ts';
import scoringRouter from './endpoints/scoring.ts';

export const app = express();

app.use(cors());
app.use(express.json());

// Роуты эндпоинтов
app
  .use(healthRouter)
  .use(configRouter)
  .use(authRouter)
  .use(registerRouter)
  .use(loginRouter)
  .use(vacanciesRouter)
  .use(resumesRouter)
  .use(applicationsRouter)
  .use(scoringRouter);
