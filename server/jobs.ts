import type { Application } from '../src/types/applications';
import type { Progress, Ranking, Evaluation, EvaluationRequest } from '../src/types/scoring';
import { assignRanks, evaluate } from './evaluate';

const jobs = new Map<string, Progress>();
const rankings = new Map<string, Ranking>();

export const latestJob = (id: string) => jobs.get(id);

export const rankingFor = (id: string) => rankings.get(id);

export const startJob = (items: Application[], skills: string[], request: EvaluationRequest) => {
  const { vacancyId: id, applicationId, ...conditions } = request;

  if (jobs.get(id)?.state === 'running') return { error: 409 } as const;
  // Состав фиксируется до первого такта. Входящие отклики остаются в общей очереди.
  const snapshot = items.filter(
    (application) =>
      application.vacancyId === id &&
      (applicationId === undefined || application.id === applicationId),
  );

  if (!snapshot.length) return { error: 404 } as const;

  const version = (jobs.get(id)?.version ?? 0) + 1;

  const job: Progress = {
    version,
    applicationId,
    processed: 0,
    total: snapshot.length,
    errors: 0,
    elapsed: 0,
    state: 'running',
  };

  jobs.set(id, job);

  const start = Date.now();
  const completed = new Map<number, Evaluation>();

  const timer = setInterval(() => {
    const chunk = snapshot.slice(job.processed, job.processed + 50);

    for (const application of chunk) {
      try {
        completed.set(application.id, evaluate(application, skills, conditions, version));
      } catch {
        job.errors++;
      }

      job.processed++;
    }

    job.elapsed = Date.now() - start;

    if (job.processed < job.total) return;

    clearInterval(timer);

    if (!completed.size) {
      job.state = 'failed';

      return;
    }

    const previous = rankings.get(id);
    const next: Ranking = { ...previous, version, results: { ...previous?.results } };

    if (!applicationId) {
      assignRanks([...completed.values()]);
      next.previous = previous?.conditions;
      next.conditions = conditions;
    }

    for (const [key, value] of completed) {
      const old = next.results[key];

      if (applicationId) next.results[key] = { ...old, individual: value };
      else
        next.results[key] = {
          individual: old?.individual,
          batch: { ...value, previousRank: old?.batch?.rank, previousScore: old?.batch?.score },
        };
    }

    if (!applicationId) {
      for (const row of snapshot) {
        if (!completed.has(row.id))
          next.results[row.id] = { individual: next.results[row.id]?.individual };
      }
    }

    rankings.set(id, next);
    job.state = 'complete';
  }, 180);

  return { job };
};
