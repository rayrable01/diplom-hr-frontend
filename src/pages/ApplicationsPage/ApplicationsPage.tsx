import Container from '@/ui/Container/Container';
import { useApplicationsQuery } from '@/api/hiring';
import { stages } from '@/utils/hiring';
import styles from '@/layout/Hiring.module.css';
import { Link } from 'react-router-dom';
export default function ApplicationsPage() {
  const { data, isError } = useApplicationsQuery('my', { refetchOnMountOrArgChange: true });
  return (
    <Container className={styles.page}>
      <h1>Мои отклики</h1>
      {!data && (isError ? 'Ошибка загрузки' : 'Загрузка…')}
      {data?.length === 0 && <Link to="/vacancies">Откликов пока нет. Перейти к вакансиям →</Link>}
      {data?.map((a) => (
        <article key={a.id} className={styles.card}>
          <div className={styles.row}>
            <h2>{a.vacancyTitle}</h2>
            <span className={styles.badge}>{stages[a.status]}</span>
          </div>
          <p>
            {new Date(a.createdAt).toLocaleDateString('ru-RU')} · {String(a.resumeSnapshot.title)}
          </p>
          {a.coverLetter && <p>{a.coverLetter}</p>}
        </article>
      ))}
    </Container>
  );
}
