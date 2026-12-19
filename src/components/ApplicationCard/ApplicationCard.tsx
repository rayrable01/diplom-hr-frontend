import type { FC } from 'react';
import type { Application } from '@/types/applications';
import { stages } from '@/utils/hiring';
import Panel from '@/ui/Panel/Panel';
import layout from '@/ui/shared/layout.module.css';
import controls from '@/ui/shared/controls.module.css';

interface ApplicationCardProps {
  application: Application;
  title?: string;
}

export const ApplicationCard: FC<ApplicationCardProps> = ({ application, title }) => {
  const { vacancyTitle, status, createdAt, resumeSnapshot, coverLetter } = application;
  return (
    <Panel as="article">
      <div className={layout.row}>
        <h2>{title ?? vacancyTitle}</h2>
        <span className={controls.badge}>{stages[status]}</span>
      </div>
      <p>
        {new Date(createdAt).toLocaleDateString('ru-RU')} · {resumeSnapshot.title}
      </p>
      {coverLetter && <p>{coverLetter}</p>}
    </Panel>
  );
};

export default ApplicationCard;
