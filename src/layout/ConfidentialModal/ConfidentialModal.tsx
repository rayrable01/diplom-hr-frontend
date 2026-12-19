import type { FC } from 'react';
import { useEffect, useState } from 'react';
import { Clock, GraduationCap } from 'lucide-react';
import Modal from '@/ui/Modal/Modal';
import styles from './ConfidentialModal.module.css';

export interface ConfidentialModalProps {
  autoCloseDelay?: number;
  onDismiss?: () => void;
}

export const ConfidentialModal: FC<ConfidentialModalProps> = ({
  autoCloseDelay = 10000,
  onDismiss,
}) => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(true);
  const initialSeconds = Math.max(0, Math.ceil(autoCloseDelay / 1000));
  const [remainingSec, setRemainingSec] = useState<number>(initialSeconds);

  const handleClose = () => {
    setIsModalOpen(false);
    onDismiss?.();
  };

  useEffect(() => {
    if (!isModalOpen || autoCloseDelay <= 0) return;

    const intervalId = setInterval(() => {
      setRemainingSec((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          setIsModalOpen(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [isModalOpen, autoCloseDelay]);

  return (
    <Modal
      isOpen={isModalOpen}
      hideCloseButton
      size="sm"
      onClose={handleClose}
      ariaLabel="Информация об учебном проекте"
    >
      <div className={styles.container}>
        <div className={styles.iconWrapper} aria-hidden="true">
          <GraduationCap size={30} />
        </div>

        <span className={styles.badge}>Учебный проект</span>

        <h3 className={styles.title}>Уведомление о прототипе</h3>

        <p className={styles.description}>
          Данный веб-сервис является дипломным учебным проектом студента группы{' '}
          <strong className={styles.highlight}>УИБО-04-23</strong>.
        </p>

        <p className={styles.subtext}>
          Платформа разработана исключительно в образовательных целях для демонстрации работы
          HR-сервиса и не является коммерческим продуктом. Все представленные данные и вакансии
          носят демонстрационный характер.
        </p>

        {autoCloseDelay > 0 && remainingSec > 0 && (
          <div className={styles.timerBadge} aria-live="polite">
            <Clock size={14} className={styles.timerIcon} aria-hidden="true" />
            <span>
              До автоматического закрытия:{' '}
              <strong className={styles.timerValue}>{remainingSec}&nbsp;сек</strong>
            </span>
          </div>
        )}

        <button type="button" className={styles.confirmButton} onClick={handleClose}>
          Понятно
        </button>
      </div>
    </Modal>
  );
};

export default ConfidentialModal;
