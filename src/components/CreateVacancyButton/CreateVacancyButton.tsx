import { useState } from 'react';
import { Plus } from 'lucide-react';
import Modal from '@/ui/Modal/Modal';
import VacancyForm from '@/components/VacancyForm/VacancyForm';
import controls from '@/ui/shared/controls.module.css';

export const CreateVacancyButton = () => {
  const [isOpen, setIsOpen] = useState(false);
  const closeModal = () => setIsOpen(false);

  return (
    <>
      <button className={controls.action} type="button" onClick={() => setIsOpen(true)}>
        <Plus size={17} />
        Создать вакансию
      </button>
      <Modal isOpen={isOpen} title="Новая вакансия" size="lg" onClose={closeModal}>
        <VacancyForm onSuccess={closeModal} />
      </Modal>
    </>
  );
};

export default CreateVacancyButton;
