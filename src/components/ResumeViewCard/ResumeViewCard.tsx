import type { FC } from 'react';
import type { Application } from '@/types/applications';
import { formatSalary } from '@/utils/hiring';
import Panel from '@/ui/Panel/Panel';
import SkillList from '@/components/SkillList/SkillList';

interface ResumeViewCardProps {
  application: Application;
}

export const ResumeViewCard: FC<ResumeViewCardProps> = ({ application }) => {
  const { resumeSnapshot: resume, candidateName, candidateEmail, coverLetter } = application;
  return (
    <Panel as="aside">
      <h3>Резюме кандидата</h3>
      <b>{candidateName}</b>
      <p>{candidateEmail}</p>
      <p>Опыт · {resume.experienceYears} г.</p>
      {resume.expectedSalary != null && <p>{formatSalary(resume.expectedSalary)}</p>}
      <h3>О себе</h3>
      <p>{resume.about || 'Не указано'}</p>
      <SkillList skills={resume.skills} />
      <h3>Образование</h3>
      <p>{resume.education || 'Не указано'}</p>
      <h3>Сопроводительное письмо</h3>
      <p>{coverLetter || 'Без письма'}</p>
    </Panel>
  );
};

export default ResumeViewCard;
