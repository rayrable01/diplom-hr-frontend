import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { store } from '@/store';
import { setupSession } from '@/test/setupSession';
import App from '@/App';

const { signIn, signOut } = setupSession();
const openApp = async (path = '/vacancies') => {
  const user = userEvent.setup();
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </Provider>,
  );
  await user.click(screen.getByRole('button', { name: 'Понятно' }));
  return user;
};

it.each(['candidate', 'hr'])(
  'регистрация → вход → профиль → выход для %s',
  async (role) => {
    const user = await openApp();
    const email = role + '-ui@example.com';
    await user.click(await screen.findByRole('button', { name: 'Войти' }));
    const modal = within(screen.getByRole('dialog'));
    await user.click(modal.getByRole('button', { name: 'Зарегистрироваться' }));
    if (role === 'hr') await user.click(modal.getByText('Ищу сотрудника'));
    const fields = {
      Имя: 'Иван',
      Фамилия: 'Тестов',
      Email: email,
      'Пароль (не менее 6 символов)': 'demo123',
      'Подтверждение пароля': 'demo123',
    };
    for (const [label, value] of Object.entries(fields))
      await user.type(modal.getByPlaceholderText(label), value);
    await user.click(modal.getByRole('button', { name: 'Зарегистрироваться' }));
    await screen.findByText(/Аккаунт создан/, {}, { timeout: 3000 });
    expect(screen.queryByText('Выйти')).not.toBeInTheDocument();
    await user.type(modal.getByPlaceholderText('Email'), email);
    await user.type(modal.getByPlaceholderText('Пароль'), 'demo123');
    await user.click(modal.getByText('Войти'));
    const personal = await screen.findByRole('link', { name: 'Личный кабинет' });
    expect(personal).toHaveAttribute('href', role === 'hr' ? '/recruiter/personal' : '/personal');
    expect(screen.getByRole('banner').querySelectorAll('li')).toHaveLength(role === 'hr' ? 5 : 4);
    await user.click(personal);
    expect(await screen.findByText('Иван Тестов')).toBeVisible();
    await user.click(screen.getByText('Выйти'));
    expect(await screen.findByRole('button', { name: 'Войти' })).toBeVisible();
    expect(screen.queryByText('Иван Тестов')).not.toBeInTheDocument();
    expect(screen.queryByText('Личный кабинет')).not.toBeInTheDocument();
  },
  12000,
);

it('после потери сессии повторная проверка профиля закрывает кабинет', async () => {
  await signIn('hr');
  await openApp('/recruiter/personal');
  await screen.findByText('Мария Орлова');
  await signOut();
  act(() => {
    window.dispatchEvent(new Event('focus'));
  });
  expect(await screen.findByRole('button', { name: 'Войти' })).toBeVisible();
  expect(screen.queryByText('Мария Орлова')).not.toBeInTheDocument();
});

it('при смене аккаунта в другой вкладке удаляет резюме из кеша и закрывает маршрут', async () => {
  await signIn('candidate');
  await openApp('/my-resume');
  await screen.findByDisplayValue('Frontend-разработчик');
  await signIn('hr');
  act(() => {
    window.dispatchEvent(new Event('focus'));
  });
  await screen.findByText('Доступ ограничен');
  expect(screen.queryByDisplayValue('Frontend-разработчик')).not.toBeInTheDocument();
  expect(
    Object.values(store.getState().api.queries).some((entry) => entry?.endpointName === 'resume'),
  ).toBe(false);
});
