import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, expect, it, vi } from 'vitest';
import { authApi } from '@/api/auth';
import { store } from '@/store';
import { UserProfileCard } from './UserProfileCard';

afterEach(() => {
  cleanup();
  store.dispatch(authApi.util.resetApiState());
  vi.unstubAllGlobals();
});

it('не отправляет профиль повторно до ответа и убирает сообщение при следующем изменении', async () => {
  const user = {
    id: 1,
    email: 'account@example.test',
    role: 'candidate',
    fullName: 'Анна Волкова',
    createdAt: '2026-09-10',
  };

  let respond!: (response: Response) => void;
  const save = vi.fn(
    () =>
      new Promise<Response>((resolve) => {
        respond = resolve;
      }),
  );

  vi.stubGlobal('fetch', async (request: Request) =>
    request.method === 'PATCH' ? save() : Response.json(user),
  );

  render(
    <Provider store={store}>
      <UserProfileCard />
    </Provider>,
  );

  const city = await screen.findByLabelText('Город');
  const submit = screen.getByRole('button', { name: 'Сохранить изменения' });

  fireEvent.change(city, { target: { value: 'Москва' } });
  fireEvent.click(submit);

  await waitFor(() => expect(save).toHaveBeenCalledOnce());

  expect(city).toBeDisabled();
  fireEvent.change(city, { target: { value: 'Омск' } });
  expect(submit).toBeDisabled();
  fireEvent.submit(submit.closest('form')!);

  respond(Response.json({ ...user, city: 'Москва' }));
  await screen.findByText('Изменения сохранены');

  expect(save).toHaveBeenCalledOnce();
  expect(submit).toBeEnabled();

  fireEvent.change(city, { target: { value: 'Казань' } });
  expect(screen.queryByText('Изменения сохранены')).not.toBeInTheDocument();
});
