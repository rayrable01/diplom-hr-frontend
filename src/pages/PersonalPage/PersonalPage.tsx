import Container from '@/ui/Container/Container';
import { useGetMeQuery } from '@/api/auth';
import styles from '@/layout/Hiring.module.css';
export default function PersonalPage() {
  const { data } = useGetMeQuery();
  return (
    <Container className={styles.page}>
      <h1>Личный кабинет</h1>
      <article className={styles.card}>
        <h2>{data?.fullName}</h2>
        <p>
          {data?.email} · {data?.role === 'hr' ? 'Рекрутер' : 'Соискатель'}
        </p>
      </article>
    </Container>
  );
}
