import { useState } from 'react';
import { ConfidentialModal } from '@/layout/ConfidentialModal/ConfidentialModal';
import styles from './ProjectFooter.module.css';

export default function ProjectFooter() {
  const [open, setOpen] = useState(false);
  return (
    <footer className={styles.footer}>
      <span>Отбор · Система поддержки решений в найме</span>
      <button onClick={() => setOpen(true)}>Об учебном проекте</button>
      {open && <ConfidentialModal autoCloseDelay={0} onDismiss={() => setOpen(false)} />}
    </footer>
  );
}
