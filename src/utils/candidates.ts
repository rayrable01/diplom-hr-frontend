import type { Application, CandidateFilters } from '@/types/applications';
import { SHORTLIST_THRESHOLD, type ApplicationScore } from '@/types/scoring';

export const isShortlisted = (score: ApplicationScore) => score.score >= SHORTLIST_THRESHOLD;

export const getVisibleCandidates = (
  applications: Application[],
  scores: Map<number, ApplicationScore>,
  filters: CandidateFilters,
  ranked: boolean,
) => {
  const { search, status, shortlistOnly } = filters;
  const query = search.trim().toLowerCase();
  const visible = applications.filter((application) => {
    const score = scores.get(application.id);
    if (shortlistOnly && (!score || !isShortlisted(score))) return false;
    if (status && status !== application.status) return false;
    return [
      application.candidateName,
      application.candidateEmail,
      ...application.resumeSnapshot.skills,
    ]
      .join(' ')
      .toLowerCase()
      .includes(query);
  });

  if (ranked)
    visible.sort((a, b) => (scores.get(b.id)?.score ?? -1) - (scores.get(a.id)?.score ?? -1));
  return visible;
};
