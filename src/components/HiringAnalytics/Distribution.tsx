import ui from '@/ui/Workspace/Workspace.module.css';
import { Bar } from './Bar';

interface Props {
  title: string;
  rows: [string, number][];
  total: number;
}

export const Distribution = ({ title, rows, total }: Props) => {
  return (
    <section className={ui.panel}>
      <div className={ui.stack}>
        <h2>{title}</h2>
        {rows.map(([name, value]) => (
          <Bar key={name} value={value} name={name} total={total} />
        ))}
      </div>
    </section>
  );
};
