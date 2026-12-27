import { criteria, type ScorePart } from '@/types/scoring';
import { number } from '@/utils/display';
import styles from './CandidateCard.module.css';

interface Props {
  part: ScorePart;
  weight: number;
}

export const ScoreRow = ({ part, weight }: Props) => {
  return (
    <tbody>
      <tr>
        <th scope="row">{criteria[part.code]}</th>
        <td>{number(part.points)}</td>
        <td>{weight}%</td>
        <td>
          <strong>{number(part.contribution)}</strong>
        </td>
      </tr>
      <tr className={styles.reason}>
        <td colSpan={4}>{part.reason}</td>
      </tr>
    </tbody>
  );
};
