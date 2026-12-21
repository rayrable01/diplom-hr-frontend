import type { FC } from 'react';
import styles from './SkillList.module.css';

interface SkillListProps {
  skills: string[];
}

export const SkillList: FC<SkillListProps> = ({ skills }) => (
  <div className={styles.tags}>
    {skills.map((skill) => (
      <span key={skill}>{skill}</span>
    ))}
  </div>
);

export default SkillList;
