import { stages, type Application } from '@/types/applications';
import type { Results } from '@/types/scoring';
import { date, initials, number } from '@/utils/display';
import { Chips } from '@/ui/Workspace/Chips';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './RecruiterApplicationCard.module.css';

interface Props {
  item: Application;
  results?: Results;
  open: () => void;
  evaluate?: () => void;
  unavailable: boolean;
}

export const RecruiterApplicationCard = ({ item, results, open, evaluate, unavailable }: Props) => {
  const { batch, individual } = results ?? {};
  const result = batch ?? individual;
  const resume = item.resumeSnapshot;

  return (
    <article className={ui.panel}>
      <div className={styles.card}>
        <div className={ui.list}>
          <div className={ui.row}>
            <div className={styles.meta}>
              <div className={ui.avatar}>{initials(item.candidateName)}</div>
              <div className={styles.details}>
                <button className={styles.name} onClick={open}>
                  {item.candidateName}
                </button>
                <span className={ui.sub}>
                  № {item.id} · {date(item.createdAt)} · Стаж{' '}
                  {Math.round(resume.experienceYears * 12)} мес.
                </span>
              </div>
            </div>
            <span className={ui.chip}>{stages[item.status]}</span>
          </div>
          <Chips items={resume.skills.slice(0, 6)} />
          <div className={ui.actions}>
            <button className={ui.secondary} onClick={open}>
              Открыть отклик
            </button>
            {evaluate ? (
              <button className={ui.link} onClick={evaluate}>
                Оценить кандидата
              </button>
            ) : null}
          </div>
        </div>

        <div className={styles.result}>
          {result ? (
            <>
              <b className={styles.score}>{number(result.score)} / 100</b>
              {batch?.rank ? <span>{batch.rank}-е место</span> : null}
              {batch?.previousRank && batch.rank ? (
                <span className={ui.sub}>Было {batch.previousRank}-е</span>
              ) : null}
              {individual ? (
                <span className={ui.sub}>Индивидуально {number(individual.score)}</span>
              ) : null}
              <button className={ui.link} onClick={open}>
                Разбор оценки
              </button>
            </>
          ) : (
            <span className={ui.muted}>{unavailable ? 'Оценка недоступна' : 'Без оценки'}</span>
          )}
        </div>
      </div>
    </article>
  );
};
