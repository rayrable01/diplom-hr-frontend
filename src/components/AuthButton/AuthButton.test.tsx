import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { authApi } from '@/api/auth';
import { store } from '@/store';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { AuthButton } from './AuthButton';

afterEach(() => {
  cleanup();
  store.dispatch(authApi.util.resetApiState());
  vi.unstubAllGlobals();
});

describe('Вход и выход через шапку', () => {
  it.each([
    ['hr', 'Кабинет HR'],
    ['candidate', 'Вакансии'],
  ])('открывает кабинет %s после проверки пароля и завершает сессию', async (role, title) => {
    const user = {
      id: 2,
      email: 'account@example.test',
      role,
      fullName: 'Анна Волкова',
      createdAt: '2026-09-10',
    };

    vi.stubGlobal('fetch', async (request: Request) => {
      const path = new URL(request.url).pathname;

      if (path === '/dev/auth/me') return Response.json(null);
      if (path === '/dev/auth/logout') return new Response(null, { status: 204 });
      if (path === '/dev/login') {
        const credentials = await request.json();

        return credentials.password === 'correct'
          ? Response.json({ user })
          : new Response(null, { status: 401 });
      }

      throw new Error(`Неожиданный запрос ${path}`);
    });

    render(
      <Provider store={store}>
        <MemoryRouter initialEntries={['/vacancies']}>
          <AuthButton />
          <Routes>
            <Route path="/vacancies" element={<h1>Вакансии</h1>} />
            <Route
              path="/recruiter/vacancies"
              element={
                <ProtectedRoute role="hr">
                  <h1>Кабинет HR</h1>
                </ProtectedRoute>
              }
            />
          </Routes>
        </MemoryRouter>
      </Provider>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));

    const dialog = within(screen.getByRole('dialog'));
    const email = await dialog.findByPlaceholderText('Email');

    fireEvent.change(email, { target: { value: user.email } });
    fireEvent.change(dialog.getByPlaceholderText('Пароль'), { target: { value: 'wrong' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Войти' }));
    expect(await dialog.findByRole('alert')).toHaveTextContent('Проверьте почту и пароль');

    fireEvent.change(dialog.getByPlaceholderText('Пароль'), { target: { value: 'correct' } });
    fireEvent.click(dialog.getByRole('button', { name: 'Войти' }));

    const logout = await screen.findByRole('button', { name: 'Выйти' });

    expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    fireEvent.click(logout);
    expect(await screen.findByRole('button', { name: 'Войти' })).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Вакансии' })).toBeInTheDocument();
  });
});
