import type { Evaluation } from '@/types/scoring';
import { number } from '@/utils/display';
import styles from './CandidateCard.module.css';
import ui from '@/ui/Workspace/Workspace.module.css';
import { ScoreRow } from './ScoreRow';

interface Props {
  value: Evaluation;
  title: string;
}

export const ScoreTable = ({ value, title }: Props) => {
  const { conditions, parts, rank, previousRank, previousScore } = value;

  return (
    <section className={ui.list}>
      <div className={ui.row}>
        <h3>{title}</h3>
        <span className={ui.badge}>
          {rank ? `${rank}-е место · ` : ''}Расчёт № {value.version}
        </span>
      </div>

      <div className={ui.muted}>
        Ориентир {conditions.months} мес. · Технология в письме — {conditions.technology}
        {previousScore !== undefined ? (
          <span className={ui.sub}>
            Прошлый результат — {number(previousScore)} балла{' '}
            {previousRank ? ` · ${previousRank}-е место` : ''}
          </span>
        ) : null}
      </div>
      <table className={styles.breakdown}>
        <thead>
          <tr>
            <th>Критерий</th>
            <th>Балл</th>
            <th>Вес</th>
            <th>Вклад</th>
          </tr>
        </thead>
        {parts.map((part) => (
          <ScoreRow key={part.code} part={part} weight={conditions.weights[part.code]} />
        ))}
        <tfoot>
          <tr>
            <th colSpan={2}>Итого</th>
            <td>100%</td>
            <td>{number(value.score)}</td>
          </tr>
        </tfoot>
      </table>
      {conditions.weights.Q || conditions.weights.E ? (
        <span className={ui.muted}>
          В демоверсии баллы за опыт и ответы зависят от длины текста.
        </span>
      ) : null}
    </section>
  );
};
