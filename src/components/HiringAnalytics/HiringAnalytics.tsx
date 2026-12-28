import { memo } from 'react';
import { Users, ClipboardCheck, Clock, ChartColumn } from 'lucide-react';
import { stages, type Application } from '@/types/applications';
import type { Ranking } from '@/types/scoring';
import { number } from '@/utils/display';
import { AnalyticMetricCard } from '@/components/AnalyticMetricCard/AnalyticMetricCard';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './HiringAnalytics.module.css';
import { Distribution } from './Distribution';

interface Props {
  items: Application[];
  ranking?: Ranking;
  unavailable: boolean;
}

export const HiringAnalytics = memo(({ items, ranking, unavailable }: Props) => {
  const counts = new Map<string, number>();
  const skills = new Map<string, number>();
  let total = 0;
  let ranked = 0;
  let evaluated = 0;

  for (const item of items) {
    const score = ranking?.results[item.id];

    if (score?.batch || score?.individual) evaluated++;

    if (score?.batch) {
      ranked++;
      total += score.batch.score;
    }

    const stage = stages[item.status];

    counts.set(stage, (counts.get(stage) ?? 0) + 1);

    for (const skill of new Set(item.resumeSnapshot.skills))
      skills.set(skill, (skills.get(skill) ?? 0) + 1);
  }

  return (
    <>
      <div className={styles.metrics}>
        <AnalyticMetricCard icon={<Users />} label="Всего откликов" value={number(items.length)} />
        <AnalyticMetricCard
          icon={<ClipboardCheck />}
          label="Оценены"
          value={unavailable ? '—' : evaluated}
        />
        <AnalyticMetricCard
          icon={<Clock />}
          label="Без оценки"
          value={unavailable ? '—' : items.length - evaluated}
        />
        <AnalyticMetricCard
          icon={<ChartColumn />}
          label="Средний балл рейтинга"
          value={!unavailable && ranked ? number(total / ranked) : '—'}
        />
      </div>

      {items.length ? (
        <div className={ui.grid}>
          <Distribution title="Этапы подбора" rows={[...counts]} total={items.length} />
          <Distribution
            title="Частые навыки"
            rows={[...skills]
              .sort((firstSkill, secondSkill) => secondSkill[1] - firstSkill[1])
              .slice(0, 7)}
            total={items.length}
          />
        </div>
      ) : (
        <div className={ui.empty}>Статистика появится после первого отклика</div>
      )}
    </>
  );
});
