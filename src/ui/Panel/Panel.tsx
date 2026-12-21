import type { FC, ReactNode } from 'react';
import styles from './Panel.module.css';

interface PanelProps {
  as?: 'section' | 'div' | 'article' | 'aside';
  children: ReactNode;
}

export const Panel: FC<PanelProps> = ({ as: Component = 'section', children }) => (
  <Component className={styles.card}>{children}</Component>
);

export default Panel;
