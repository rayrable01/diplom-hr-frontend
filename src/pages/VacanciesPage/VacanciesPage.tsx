import { Container } from '@/ui/Container/Container';
import { VacanciesTemplate } from '@/layout/VacanciesTemplate/VacanciesTemplate';
import ui from '@/ui/Workspace/Workspace.module.css';

export const VacanciesPage = () => {
  return (
    <Container className={ui.page}>
      <VacanciesTemplate />
    </Container>
  );
};
