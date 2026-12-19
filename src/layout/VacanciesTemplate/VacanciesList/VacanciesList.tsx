import { useState, type FC } from 'react';
import { useGetMeQuery } from '@/api/auth';
import { useMyApplicationsQuery } from '@/api/applications';
import VacancyCard from '@/components/VacancyCard/VacancyCard';
import AuthForm from '@/layout/Authentication/AuthForm';
import ApplicationForm from '@/components/ApplicationForm/ApplicationForm';
import type { Vacancy } from '@/types/vacancies';
import Modal from '@/ui/Modal/Modal';
import styles from './VacanciesList.module.css';

interface VacanciesListProps {
  vacanciesList: Vacancy[];
}

export const VacanciesList: FC<VacanciesListProps> = ({ vacanciesList }) => {
  const [selected, setSelected] = useState<Vacancy>();
  const { data: user } = useGetMeQuery();
  const { data: applications } = useMyApplicationsQuery(undefined, {
    skip: user?.role !== 'candidate',
  });
  const appliedIds = new Set(applications?.map(({ vacancyId }) => String(vacancyId)));
  const closeModal = () => setSelected(undefined);

  return (
    <>
      <ul className={styles.list}>
        {vacanciesList.map((vacancy) => (
          <li key={vacancy.id}>
            <VacancyCard
              vacancyData={vacancy}
              applied={appliedIds.has(vacancy.id)}
              onApply={setSelected}
            />
          </li>
        ))}
      </ul>
      {selected && (
        <Modal size="lg" isOpen onClose={closeModal} title={selected.title}>
          {user ? (
            <ApplicationForm vacancyId={selected.id} onSuccess={closeModal} />
          ) : (
            <>
              <p>Войдите, чтобы откликнуться на эту вакансию.</p>
              <AuthForm onLogin={() => undefined} />
            </>
          )}
        </Modal>
      )}
    </>
  );
};
