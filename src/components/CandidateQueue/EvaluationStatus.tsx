import { useGetProgressQueryState } from '@/api/applications';
import type { Ranking } from '@/types/scoring';
import { formatWeights } from '@/utils/evaluation';
import { number } from '@/utils/display';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './CandidateQueue.module.css';

interface Props {
  vacancyId: string;
  ranking?: Ranking;
}

export const EvaluationStatus = ({ vacancyId, ranking }: Props) => {
  const { job } = useGetProgressQueryState(vacancyId, {
    selectFromResult: ({ currentData }) => ({ job: currentData?.job }),
  });

  const running = job?.state === 'running';

  if (!job) return null;

  return (
    <div className={ui.notice}>
      <div className={ui.row} role="status">
        <strong>
          {running ? 'Идёт оценка' : job.state === 'failed' ? 'Ошибка расчёта' : 'Оценка завершена'}
          {job.applicationId ? ` · Отклик № ${job.applicationId}` : ''}
        </strong>
        <span>
          Обработано {number(job.processed)} из {number(job.total)} · Ошибок {job.errors} ·{' '}
          {number(job.elapsed / 1000)} с
        </span>
      </div>

      {running ? (
        <progress
          className={styles.progress}
          aria-label="Ход оценки"
          value={job.processed}
          max={job.total}
        />
      ) : null}
      {job.errors ? (
        <span className={ui.error}>Часть откликов не удалось оценить. Повторите расчёт.</span>
      ) : null}
      {ranking?.conditions ? (
        <details className={ui.muted}>
          <summary>Условия рейтинга</summary>
          <p>
            {formatWeights(ranking.conditions)} · {ranking.conditions.months} мес. ·{' '}
            {ranking.conditions.technology}
          </p>
          {ranking.previous ? (
            <p>
              Предыдущий расчёт — {formatWeights(ranking.previous)} · {ranking.previous.months} мес.
              · {ranking.previous.technology}
            </p>
          ) : null}
        </details>
      ) : null}
    </div>
  );
};
