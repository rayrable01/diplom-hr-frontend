import type { Application } from '@/types/applications';
import type { ApplicationScore } from '@/types/scoring';
import { stages } from './hiring';
import { isShortlisted } from './candidates';

export const getHiringMetrics = (applications: Application[], scores: ApplicationScore[]) => {
  const total = scores.reduce((sum, item) => sum + item.score, 0);

  return {
    applications: applications.length,
    evaluated: scores.length,
    shortlisted: scores.filter(isShortlisted).length,
    average: scores.length ? (total / scores.length / 10).toFixed(1) : '—',
  };
};

export const getStageDistribution = (applications: Application[]) =>
  Object.entries(stages).map(([status, label]) => ({
    label,
    count: applications.filter((application) => application.status === status).length,
  }));

export const getScoreDistribution = (scores: ApplicationScore[]) =>
  [0, 2, 4, 6, 8].map((start) => ({
    label: `${start}–${start + 2}`,
    count: scores.filter(
      ({ score }) => score >= start * 10 && (start === 8 || score < (start + 2) * 10),
    ).length,
  }));
