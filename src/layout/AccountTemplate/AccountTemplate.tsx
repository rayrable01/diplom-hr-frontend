import clsx from 'clsx';
import layout from '@/ui/shared/layout.module.css';
import type { FC, ReactNode } from 'react';
import Container from '@/ui/Container/Container';
import styles from './AccountTemplate.module.css';

interface AccountTemplateProps {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}

export const AccountTemplate: FC<AccountTemplateProps> = ({ title, actions, children }) => (
  <Container className={clsx(layout.stack, styles.page)}>
    <header className={layout.row}>
      <h1>{title}</h1>
      {actions}
    </header>
    {children}
  </Container>
);

export default AccountTemplate;
