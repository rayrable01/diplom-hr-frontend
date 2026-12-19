import { useState } from 'react';
import { useGetMeQuery } from '@/api/auth';
import { Navigate } from 'react-router-dom';
import VacanciesHeader from '@/components/VacanciesHeader/VacanciesHeader';
import Container from '@/ui/Container/Container';
import styles from './VacanciesPage.module.css';
import { FiltersTemplate } from '@/layout/FiltersTemplate/FiltersTemplate';
import { VacanciesTemplate } from '@/layout/VacanciesTemplate/VacanciesTemplate';

const VacanciesPage = () => {
  const [search, onSearch] = useState('');
  const [experience, onExperience] = useState('');
  const { data } = useGetMeQuery();
  if (data?.role === 'hr') return <Navigate to="/recruiter/vacancies" replace />;
  return (
    <section className={styles.section}>
      <Container className={styles.container}>
        <VacanciesHeader />
        <FiltersTemplate {...{ search, onSearch, experience, onExperience }} />
        <VacanciesTemplate search={search} experience={experience} />
      </Container>
    </section>
  );
};

export default VacanciesPage;
