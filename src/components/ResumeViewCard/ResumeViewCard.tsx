import type { CandidateResumeResponse } from '@/types/candidateResume';
import { number } from '@/utils/display';
import ui from '@/ui/Workspace/Workspace.module.css';
import { Chips } from '@/ui/Workspace/Chips';

export const ResumeViewCard = ({ resume }: { resume: CandidateResumeResponse }) => {
  return (
    <section className={ui.list}>
      <div>
        <h2>{resume.title}</h2>
        <span className={ui.sub}>
          Стаж {Math.round(resume.experienceYears * 12)} мес.{' '}
          {resume.expectedSalary ? ` · ${number(resume.expectedSalary)} ₽` : ''}
        </span>
      </div>
      <Chips items={resume.skills} />
      <div>
        <h3>Опыт и проекты</h3>
        <p className={ui.text}>{resume.about || 'Описание не добавлено'}</p>
      </div>

      {resume.education ? (
        <div>
          <h3>Образование</h3>
          {resume.education}
        </div>
      ) : null}
    </section>
  );
};
