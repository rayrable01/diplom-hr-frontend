import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { store } from '@/store';
import { setupSession } from '@/test/setupSession';
import AppRoutes from './AppRoutes';
import { routes } from './routes';

const { signIn } = setupSession();
const denied = 'Доступ ограничен';
const catalog = 'Вакансии';
const hrHome = 'Мои вакансии';

// Независимая матрица ожидаемых прав, без чтения role из конфигурации.
const access = [
  { path: '/vacancies', guest: catalog, candidate: catalog, hr: hrHome },
  { path: '/applications', guest: catalog, candidate: 'Мои отклики', hr: denied },
  { path: '/my-resume', guest: catalog, candidate: 'Моё резюме', hr: denied },
  { path: '/personal', guest: catalog, candidate: 'Личный кабинет', hr: denied },
  { path: '/recruiter/vacancies', guest: catalog, candidate: denied, hr: hrHome },
  { path: '/recruiter/candidates', guest: catalog, candidate: denied, hr: 'Рейтинг кандидатов' },
  { path: '/recruiter/applications', guest: catalog, candidate: denied, hr: 'Входящие отклики' },
  { path: '/recruiter/analytic', guest: catalog, candidate: denied, hr: 'Аналитика найма' },
  { path: '/recruiter/personal', guest: catalog, candidate: denied, hr: 'Личный кабинет' },
];

it('для каждой страницы есть сценарий прямого входа', () => {
  expect(access.map((row) => row.path).sort()).toEqual(routes.map((route) => route.path).sort());
});

describe.each(['guest', 'candidate', 'hr'] as const)('Прямой переход — %s', (role) => {
  it.each(access)('$path', async (row) => {
    if (role !== 'guest') await signIn(role);
    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[row.path + '?vacancy=1']}>
          <AppRoutes />
        </MemoryRouter>
      </Provider>,
    );
    expect(
      await screen.findByRole('heading', { name: row[role] }, { timeout: 3500 }),
    ).toBeVisible();
    if (row[role] === denied) {
      expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
      expect(screen.getByRole('link')).toHaveAttribute(
        'href',
        role === 'hr' ? '/recruiter/vacancies' : '/vacancies',
      );
    }
  });
});
