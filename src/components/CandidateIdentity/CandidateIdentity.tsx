import type { FC } from 'react';
import type { Application } from '@/types/applications';
import styles from './CandidateIdentity.module.css';

interface CandidateIdentityProps {
  application: Application;
}

export const CandidateIdentity: FC<CandidateIdentityProps> = ({ application }) => {
  const { id, candidateName, resumeSnapshot } = application;
  const initials = candidateName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('');
  return (
    <span className={styles.identity}>
      <span aria-hidden="true" className={styles.avatar} data-tone={id % 4}>
        {initials}
      </span>
      <span>
        {candidateName}
        <small>{resumeSnapshot.title}</small>
      </span>
    </span>
  );
};

export default CandidateIdentity;
