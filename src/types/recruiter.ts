import type { Application } from './applications';
import type { ApplicationScore } from './scoring';

export interface VacancyResults {
  vacancyId: string;
  applications: Application[];
  scores: ApplicationScore[];
  scoringEnabled: boolean;
  isFetchingScores: boolean;
}
