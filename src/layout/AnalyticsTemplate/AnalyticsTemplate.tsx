import { useVacancyStatsQuery } from '@/api/stats';
import { isFastApi } from '@/api/serviceApi/apiRouter';
import type { FC } from 'react';
import { Inbox, ChartColumn, ListChecks, Users } from 'lucide-react';
import AnalyticMetricCard from '@/components/AnalyticMetricCard/AnalyticMetricCard';
import DistributionCard from '@/components/DistributionCard/DistributionCard';
import type { VacancyResults } from '@/types/recruiter';
import { getHiringMetrics, getScoreDistribution, getStageDistribution } from '@/utils/analytics';
import layout from '@/ui/shared/layout.module.css';

interface AnalyticsTemplateProps {
  results: VacancyResults;
}

export const AnalyticsTemplate: FC<AnalyticsTemplateProps> = ({ results }) => {
  const { applications, scores } = results;
  const stats = useVacancyStatsQuery(results.vacancyId, { skip: !isFastApi });
  const summary = stats.currentData;
  const metrics = summary
    ? {
        applications: summary.total,
        evaluated: summary.scored,
        shortlisted: summary.shortlistCount,
        average: summary.averageScore == null ? '—' : (summary.averageScore / 10).toFixed(1),
      }
    : getHiringMetrics(applications, scores);

  return (
    <>
      <h1>Аналитика найма</h1>
      <div className={layout.grid}>
        <AnalyticMetricCard icon={<Inbox />} label="Отклики" value={metrics.applications} />
        <AnalyticMetricCard icon={<ListChecks />} label="Оценены" value={metrics.evaluated} />
        <AnalyticMetricCard icon={<Users />} label="В шорт-листе" value={metrics.shortlisted} />
        <AnalyticMetricCard icon={<ChartColumn />} label="Средний балл" value={metrics.average} />
      </div>
      <div className={layout.split}>
        <DistributionCard
          title="Этапы подбора"
          entries={getStageDistribution(applications)}
          total={applications.length}
        />
        <DistributionCard
          title="Распределение оценок"
          entries={getScoreDistribution(scores)}
          total={scores.length}
        />
      </div>
    </>
  );
};

export default AnalyticsTemplate;
