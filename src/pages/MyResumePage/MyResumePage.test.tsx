import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, expect, it, vi } from 'vitest';
import { authApi } from '@/api/auth';
import { AuthButton } from '@/components/AuthButton/AuthButton';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { store } from '@/store';
import { application } from '@/test/recruitment';
import { MyResumePage } from './MyResumePage';

afterEach(() => {
  cleanup();
  store.dispatch(authApi.util.resetApiState());
  vi.unstubAllGlobals();
});

it('не показывает резюме первого аккаунта при смене пользователя и выходе в соседней вкладке', async () => {
  const account = {
    id: 7,
    fullName: 'Анна Волкова',
    email: 'account@example.test',
    role: 'candidate',
    createdAt: '2026-09-10',
  };
  const firstResume = { ...application.resumeSnapshot, title: 'Первое резюме' };
  const secondResume = { ...firstResume, userId: 8, title: 'Второе резюме' };
  let currentUser: typeof account | null = account;
  let respond!: (response: Response) => void;

  const getResume = vi.fn(async () => Response.json(firstResume));
  const channel = { onmessage: vi.fn(), close: vi.fn() };

  vi.stubGlobal(
    'BroadcastChannel',
    class {
      constructor() {
        return channel;
      }
    },
  );
  vi.stubGlobal('fetch', async (request: Request) => {
    const path = new URL(request.url).pathname;

    if (path === '/dev/auth/me') return Response.json(currentUser);
    if (path === '/dev/candidate/resume') return getResume();

    throw new Error(`Неожиданный запрос ${path}`);
  });

  render(
    <Provider store={store}>
      <MemoryRouter>
        <AuthButton />
        <ProtectedRoute role="candidate">
          <MyResumePage />
        </ProtectedRoute>
      </MemoryRouter>
    </Provider>,
  );

  expect(await screen.findByText(firstResume.title)).toBeInTheDocument();

  currentUser = { ...account, id: 8, fullName: 'Ирина Белова' };
  getResume.mockReturnValueOnce(
    new Promise<Response>((resolve) => {
      respond = resolve;
    }),
  );

  act(() => {
    store.dispatch(authApi.util.invalidateTags(['Auth']));
  });

  await waitFor(() => expect(getResume).toHaveBeenCalledTimes(2));
  expect(screen.queryByText(firstResume.title)).not.toBeInTheDocument();
  expect(screen.getByRole('status')).toHaveTextContent('Загрузка');

  respond(Response.json(secondResume));
  expect(await screen.findByText(secondResume.title)).toBeInTheDocument();

  currentUser = null;
  act(() => {
    channel.onmessage({ data: 'session-changed' });
  });

  expect(await screen.findByRole('button', { name: 'Войти' })).toBeInTheDocument();
  expect(screen.queryByText(secondResume.title)).not.toBeInTheDocument();
});
