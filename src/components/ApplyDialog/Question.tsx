import ui from '@/ui/Workspace/Workspace.module.css';

interface Props {
  question: string;
  index: number;
}

export const Question = ({ question, index }: Props) => {
  return (
    <label className={ui.field}>
      {question}
      <textarea name={`question${index}`} />
    </label>
  );
};
