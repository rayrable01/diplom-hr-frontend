import type { Role } from '@/types/types';
import { lazy, type ComponentType } from 'react';

export interface RouteConfig {
  path: string;
  component: ComponentType;
  title: string;
  role: Role;
  isPublic?: boolean;
}

export const routes: RouteConfig[] = [
  // Кабинет кандидата / публичные
  {
    path: '/vacancies',
    component: lazy(() =>
      import('@/pages/VacanciesPage/VacanciesPage').then(({ VacanciesPage }) => ({
        default: VacanciesPage,
      })),
    ),
    title: 'Вакансии',
    role: 'candidate',
    isPublic: true,
  },
  {
    path: '/my-resume',
    component: lazy(() =>
      import('@/pages/MyResumePage/MyResumePage').then(({ MyResumePage }) => ({
        default: MyResumePage,
      })),
    ),
    title: 'Моё резюме',
    role: 'candidate',
  },
  {
    path: '/applications',
    component: lazy(() =>
      import('@/pages/ApplicationsPage/ApplicationsPage').then(({ ApplicationsPage }) => ({
        default: ApplicationsPage,
      })),
    ),
    title: 'Отклики',
    role: 'candidate',
  },
  {
    path: '/personal',
    component: lazy(() =>
      import('@/pages/PersonalPage/PersonalPage').then(({ PersonalPage }) => ({
        default: PersonalPage,
      })),
    ),
    title: 'Профиль',
    role: 'candidate',
  },

  // Кабинет HR / рекрутера
  {
    path: '/recruiter/vacancies',
    component: lazy(() =>
      import('@/pages/RecruiterVacanciesPage/RecruiterVacanciesPage').then(
        ({ RecruiterVacanciesPage }) => ({ default: RecruiterVacanciesPage }),
      ),
    ),
    title: 'Мои вакансии',
    role: 'hr',
  },
  {
    path: '/recruiter/candidates',
    component: lazy(() =>
      import('@/pages/RecruiterCandidatesPage/RecruiterCandidatesPage').then(
        ({ RecruiterCandidatesPage }) => ({ default: RecruiterCandidatesPage }),
      ),
    ),
    title: 'Рейтинг',
    role: 'hr',
  },
  {
    path: '/recruiter/applications',
    component: lazy(() =>
      import('@/pages/RecruiterApplicationsPage/RecruiterApplicationsPage').then(
        ({ RecruiterApplicationsPage }) => ({ default: RecruiterApplicationsPage }),
      ),
    ),
    title: 'Отклики',
    role: 'hr',
  },
  {
    path: '/recruiter/analytic',
    component: lazy(() =>
      import('@/pages/RecruiterAnalyticPage/RecruiterAnalyticPage').then(
        ({ RecruiterAnalyticPage }) => ({ default: RecruiterAnalyticPage }),
      ),
    ),
    title: 'Аналитика',
    role: 'hr',
  },
  {
    path: '/recruiter/personal',
    component: lazy(() =>
      import('@/pages/RecruiterPersonalPage/RecruiterPersonalPage').then(
        ({ RecruiterPersonalPage }) => ({ default: RecruiterPersonalPage }),
      ),
    ),
    title: 'Профиль',
    role: 'hr',
  },
];
