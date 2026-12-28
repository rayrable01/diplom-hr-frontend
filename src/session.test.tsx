import { configureStore } from '@reduxjs/toolkit';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { authApi } from '@/api/auth';
import { baseApi } from '@/api/serviceApi/baseApiConfiguration';
import { AuthButton } from '@/components/AuthButton/AuthButton';
import { store } from '@/store';
import { application } from '@/test/recruitment';
import type { User } from '@/types/auth';
import { App } from './App';

const candidate: User = {
  id: 7,
  role: 'candidate',
  fullName: 'Анна Волкова',
  email: 'anna@example.test',
  city: 'Москва',
  createdAt: '2026-09-10',
};

const session = authApi.endpoints.getMe.select();
const resumeCache = () => authApi.util.selectInvalidatedBy(store.getState(), ['Resumes']);

const openProfile = async () => {
  const getMe = vi.fn<() => Promise<Response>>(async () => Response.json(candidate));
  const save = vi.fn(() => Response.json(candidate));
  const logout = vi.fn(() => new Response(null, { status: 204 }));

  vi.stubGlobal('fetch', async (request: Request) => {
    const path = new URL(request.url).pathname;

    if (path === '/dev/auth/me') return request.method === 'PATCH' ? save() : getMe();
    if (path === '/dev/auth/logout') return logout();
    if (path === '/dev/candidate/resume') return Response.json(application.resumeSnapshot);
    if (path === '/dev/config') return Response.json({ features: {} });
    if (path === '/dev/health') return Response.json({ status: 'ok' });
    if (path === '/dev/vacancies') return Response.json([]);

    throw new Error(`Неожиданный запрос ${path}`);
  });

  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/my-resume']}>
        <App />
      </MemoryRouter>
    </Provider>,
  );

  fireEvent.keyDown(document, { key: 'Escape' });
  await screen.findByText(application.resumeSnapshot.title, {}, { timeout: 3000 });
  fireEvent.click(screen.getByRole('link', { name: 'Профиль' }));

  const city = await screen.findByLabelText('Город');
  const submit = screen.getByRole('button', { name: 'Сохранить изменения' });

  fireEvent.change(city, { target: { value: 'Казань' } });
  expect(resumeCache()).toHaveLength(1);

  return { getMe, city, submit, save, logout };
};

afterEach(() => {
  cleanup();
  store.dispatch(authApi.util.resetApiState());
  vi.unstubAllGlobals();
});

describe('Проверка сессии', () => {
  it('при возврате фокуса блокирует отправку до проверки и сохраняет черновик того же пользователя', async () => {
    const { getMe, city, submit, save } = await openProfile();
    let respond!: (response: Response) => void;

    getMe.mockReturnValueOnce(
      new Promise<Response>((resolve) => {
        respond = resolve;
      }),
    );
    fireEvent.focus(window);
    fireEvent.click(submit);
    fireEvent.submit(submit.closest('form')!);

    await waitFor(() => expect(getMe).toHaveBeenCalledTimes(2));
    expect(save).not.toHaveBeenCalled();

    respond(Response.json(candidate));
    await waitFor(() => expect(session(store.getState()).isSuccess).toBe(true));

    expect(city).toHaveValue('Казань');
    expect(resumeCache()).toHaveLength(1);

    fireEvent.click(submit);
    await waitFor(() => expect(save).toHaveBeenCalledOnce());
  });

  it('после пропущенного сообщения определяет смену аккаунта по фокусу и очищает предыдущий кэш', async () => {
    vi.stubGlobal('BroadcastChannel', undefined);

    const { getMe, city } = await openProfile();

    getMe.mockImplementation(async () => Response.json({ ...candidate, id: 8, city: 'Омск' }));
    fireEvent.focus(window);

    await screen.findByDisplayValue('Омск');
    expect(city).not.toBeInTheDocument();
    expect(session(store.getState()).data?.id).toBe(8);
    expect(resumeCache()).toHaveLength(0);

    getMe.mockImplementation(async () => Response.json(null));
    fireEvent.focus(window);
    expect(await screen.findByRole('button', { name: 'Войти' })).toBeInTheDocument();
    expect(screen.queryByDisplayValue('Омск')).not.toBeInTheDocument();
  });

  it('при ошибке проверки предлагает повторить запрос и обрабатывает 401 как завершение сессии', async () => {
    const { getMe, city } = await openProfile();

    getMe.mockResolvedValueOnce(new Response(null, { status: 503 }));
    fireEvent.focus(window);

    const retry = await screen.findByRole('button', { name: 'Повторить' });

    expect(city).not.toBeVisible();
    getMe.mockImplementation(async () => new Response('Unauthorized', { status: 401 }));
    fireEvent.click(retry);

    expect(await screen.findByRole('button', { name: 'Войти' })).toBeInTheDocument();
    expect(city).not.toBeInTheDocument();
    expect(resumeCache()).toHaveLength(0);
    expect(session(store.getState()).data).toBeNull();
  });

  it('оставляет сессию и кэш при неудачном выходе, а при успешном удаляет личные данные', async () => {
    const { city, logout, getMe } = await openProfile();

    logout.mockReturnValueOnce(new Response(null, { status: 503 }));
    fireEvent.click(screen.getByRole('button', { name: 'Выйти' }));

    await screen.findByText(/Не удалось выйти/);
    expect(city).toHaveValue('Казань');
    expect(resumeCache()).toHaveLength(1);

    getMe.mockImplementation(async () => Response.json(null));
    fireEvent.click(screen.getByRole('button', { name: 'Выйти' }));

    expect(await screen.findByRole('button', { name: 'Войти' })).toBeInTheDocument();
    expect(city).not.toBeInTheDocument();
    expect(resumeCache()).toHaveLength(0);
    expect(session(store.getState()).data).toBeNull();
  });

  it('при выходе во второй вкладке очищает обе сессии и отменяет устаревшую проверку', async () => {
    const { getMe, city, logout } = await openProfile();
    const secondStore = configureStore({
      reducer: { [baseApi.reducerPath]: baseApi.reducer },
      middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware),
    });

    const secondTab = render(
      <Provider store={secondStore}>
        <MemoryRouter>
          <AuthButton />
        </MemoryRouter>
      </Provider>,
    );

    try {
      const exit = await within(secondTab.container).findByRole('button', { name: 'Выйти' });
      let finishOldCheck!: (response: Response) => void;

      getMe.mockReturnValueOnce(
        new Promise<Response>((resolve) => {
          finishOldCheck = resolve;
        }),
      );
      fireEvent.focus(window);
      await waitFor(() => expect(getMe).toHaveBeenCalledTimes(3));

      getMe.mockImplementation(async () => Response.json(null));
      fireEvent.click(exit);

      await waitFor(() => expect(session(store.getState()).data).toBeNull());
      expect(logout).toHaveBeenCalledOnce();
      expect(session(secondStore.getState()).data).toBeNull();
      expect(city).not.toBeInTheDocument();
      expect(resumeCache()).toHaveLength(0);

      await act(async () => finishOldCheck(Response.json(candidate)));
      expect(session(store.getState()).data).toBeNull();
    } finally {
      secondTab.unmount();
      secondStore.dispatch(authApi.util.resetApiState());
    }
  });
});
