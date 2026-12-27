import type { Application } from '@/types/applications';
import { ResumeViewCard } from '@/components/ResumeViewCard/ResumeViewCard';
import ui from '@/ui/Workspace/Workspace.module.css';
import { Answer } from './Answer';

export const ApplicationMaterials = ({ item }: { item: Application }) => {
  return (
    <div className={ui.stack}>
      <ResumeViewCard resume={item.resumeSnapshot} />
      <div>
        <h3>Сопроводительное письмо</h3>
        <p className={ui.text}>{item.coverLetter || 'Не приложено'}</p>
      </div>

      {item.questions.map((question, index) => (
        <Answer key={index} question={question} answer={item.answers[index]} />
      ))}
    </div>
  );
};
