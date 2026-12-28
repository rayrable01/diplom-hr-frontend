import { useState, type ReactNode } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import ui from './Workspace.module.css';

interface Props {
  children: ReactNode;
  active: number;
  reset: () => void;
}

export const FilterPanel = ({ children, active, reset }: Props) => {
  const [expanded, toggle] = useState(false);

  return (
    <aside aria-label="Фильтры" className={ui.list}>
      <button
        className={ui.toggle}
        aria-expanded={expanded}
        onClick={() => toggle((open) => !open)}
      >
        <SlidersHorizontal size={17} />
        Фильтры{active ? ` · ${active}` : ''}
      </button>
      <div className={ui.list}>
        <div className={ui.row}>
          <h3 className={ui.filterTitle}>Фильтры</h3>
          <button className={ui.link} onClick={reset}>
            Сбросить
          </button>
        </div>

        {children}
      </div>
    </aside>
  );
};
