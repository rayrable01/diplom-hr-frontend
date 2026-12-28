import ui from '@/ui/Workspace/Workspace.module.css';

interface Props {
  question: string;
  answer: string;
}

export const Answer = ({ question, answer }: Props) => {
  return (
    <div>
      <strong>{question}</strong>
      <p className={ui.text}>{answer || 'Без ответа'}</p>
    </div>
  );
};
