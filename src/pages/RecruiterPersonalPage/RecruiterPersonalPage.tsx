import { Container } from '@/ui/Container/Container';
import { UserProfileCard } from '@/components/UserProfileCard/UserProfileCard';
import styles from '@/ui/Workspace/Workspace.module.css';

export const RecruiterPersonalPage = () => {
  return (
    <Container size="md" className={styles.page}>
      <h1>Личный кабинет</h1>
      <UserProfileCard />
    </Container>
  );
};
