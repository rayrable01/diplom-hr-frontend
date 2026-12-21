import type { FC, ReactNode } from 'react';
import styles from './Tabs.module.css';

interface TabsProps {
  children: ReactNode;
}

export const Tabs: FC<TabsProps> = ({ children }) => <div className={styles.tabs}>{children}</div>;

export default Tabs;
