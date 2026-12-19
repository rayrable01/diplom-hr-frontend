import type { FC } from 'react';
import { BriefcaseBusiness, CodeXml, MessagesSquare } from 'lucide-react';
import { criteria } from '@/types/scoring';
import ScoreBadge from '@/components/ScoreBadge/ScoreBadge';
import styles from './ScoringCriterion.module.css';

const descriptions = [
  { Icon: BriefcaseBusiness, note: 'Стаж относительно требований вакансии' },
  { Icon: CodeXml, note: 'Доля обязательных навыков в резюме' },
  { Icon: MessagesSquare, note: 'Доля вопросов с непустым ответом' },
];

interface ScoringCriterionProps {
  index: number;
  weight: number;
  points?: number;
  onChange?: (weight: number) => void;
}

export const ScoringCriterion: FC<ScoringCriterionProps> = ({
  index,
  weight,
  points,
  onChange,
}) => {
  const { Icon, note } = descriptions[index];
  const name = criteria[index];
  const Wrapper = onChange ? 'label' : 'div';
  return (
    <Wrapper className={styles.factor}>
      <Icon />
      <span>
        {onChange ? (
          name
        ) : (
          <b>
            {name} · {weight}%
          </b>
        )}
        <small>{note}</small>
        {onChange && <progress aria-label={`Вес критерия ${name}`} max={100} value={weight} />}
      </span>
      {onChange ? (
        <input
          aria-label={name}
          type="number"
          min={0}
          max={100}
          value={weight}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      ) : (
        <ScoreBadge value={points} />
      )}
    </Wrapper>
  );
};

export default ScoringCriterion;
