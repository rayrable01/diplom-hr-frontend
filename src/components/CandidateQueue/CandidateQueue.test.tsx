import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { baseApi } from '@/api/serviceApi/baseApiConfiguration';
import { store } from '@/store';
import { application, vacancy } from '@/test/recruitment';
import type { Progress, Ranking } from '@/types/scoring';
import { basic } from '@/utils/evaluation';
import * as distribution from '@/components/HiringAnalytics/Distribution';
import { CandidateQueue } from './CandidateQueue';

const ranking = (version: number, score: number): Ranking => {
  const conditions = { weights: basic, technology: 'React', months: 36 };
  return {
    version,
    conditions,
    results: {
      [application.id]: { batch: { version, score, conditions, rank: 1, parts: [] } },
    },
  };
};

const setup = (view: 'incoming' | 'analytics' = 'incoming') => {
  const responses = {
    progress: vi.fn<() => Response | Promise<Response>>(() =>
      Response.json({ count: 1, job: null, version: 0 }),
    ),
    ranking: vi.fn(() => Response.json(ranking(1, 72))),
    queue: vi.fn(() => Response.json([application])),
    decide: vi.fn(() => Response.json({ ...application, status: 'deferred' })),
  };
  vi.stubGlobal('fetch', async (request: Request) => {
    const path = new URL(request.url).pathname;
    if (path === '/api/config') return Response.json({ features: { aiScoring: true } });
    if (path === '/api/recruiter/1/progress') return responses.progress();
    if (path === '/api/recruiter/1/ranking') return responses.ranking();
    if (path === '/api/recruiter/1/applications') return responses.queue();
    if (path === '/api/recruiter/1/applications/12' && request.method === 'PATCH')
      return responses.decide();
    throw new Error(`Неожиданный запрос ${path}`);
  });
  render(
    <Provider store={store}>
      <MemoryRouter>
        <CandidateQueue vacancy={vacancy} view={view} />
      </MemoryRouter>
    </Provider>,
  );
  return responses;
};

const refreshProgress = () => {
  act(() => {
    store.dispatch(baseApi.util.invalidateTags([{ type: 'Progress', id: vacancy.id }]));
  });
};

afterEach(() => {
  cleanup();
  store.dispatch(baseApi.util.resetApiState());
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Очередь откликов', () => {
  it('сохраняет параметры при сбое опроса и разрешает запуск после восстановления', async () => {
    const api = setup();
    const open = await screen.findByRole('button', { name: 'Оценить все отклики' });
    await waitFor(() => expect(open).toBeEnabled());
    fireEvent.click(open);
    expect(screen.getByRole('article')).toHaveTextContent('React');
    const dialog = within(screen.getByRole('dialog'));
    fireEvent.click(dialog.getByRole('button', { name: '5 критериев' }));
    fireEvent.change(dialog.getByLabelText('Ориентир стажа, мес.'), { target: { value: '48' } });
    fireEvent.change(dialog.getByLabelText('Технология в письме'), {
      target: { value: 'TypeScript' },
    });
    const submit = dialog.getByRole('button', { name: 'Подтвердить оценку' });

    api.progress.mockImplementationOnce(() => new Response(null, { status: 503 }));
    refreshProgress();
    const retry = await dialog.findByRole('button', { name: 'Повторить' });
    expect(submit).toBeDisabled();
    let recover!: (response: Response) => void;
    const pending = new Promise<Response>((resolve) => {
      recover = resolve;
    });
    api.progress.mockReturnValueOnce(pending);
    fireEvent.click(retry);
    await waitFor(() => expect(retry).not.toBeInTheDocument());
    expect(submit).toBeDisabled();
    recover(Response.json({ count: 1, job: null, version: 0 }));
    await waitFor(() => expect(submit).toBeEnabled());
    expect(dialog.getByLabelText('Стаж')).toHaveValue(15);
    expect(dialog.getByLabelText('Ориентир стажа, мес.')).toHaveValue(48);
    expect(dialog.getByLabelText('Технология в письме')).toHaveValue('TypeScript');
  });

  it.each(['ошибка запроса', 'другая версия'])('скрывает устаревшие баллы — %s', async (reason) => {
    const api = setup();
    const job: Progress = {
      version: 1,
      processed: 1,
      total: 1,
      errors: 0,
      state: 'complete',
      elapsed: 180,
    };
    api.progress.mockImplementation(() => Response.json({ count: 1, job, version: job.version }));
    expect(await screen.findByText('72 / 100')).toBeInTheDocument();
    const evaluated = screen.getByRole('button', { name: /Оценены/ });
    fireEvent.click(evaluated);
    expect(evaluated).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Без оценки/ })).toHaveTextContent('Без оценки0');
    expect(screen.getByText('Условия рейтинга')).toBeInTheDocument();
    job.version = 2;
    if (reason === 'ошибка запроса') {
      api.ranking.mockImplementationOnce(() => new Response(null, { status: 503 }));
    }
    refreshProgress();
    const alert = await screen.findByRole('alert');
    expect(screen.queryByText('72 / 100')).not.toBeInTheDocument();
    expect(screen.getByText('Оценка недоступна')).toBeInTheDocument();
    expect(screen.queryByText('Условия рейтинга')).not.toBeInTheDocument();
    api.ranking.mockImplementation(() => Response.json(ranking(2, 91)));
    fireEvent.click(within(alert).getByRole('button', { name: 'Повторить' }));
    expect(await screen.findByText('91 / 100')).toBeInTheDocument();
  });

  it('сохраняет выбор при отмене оценки и обновляет решение без повторного запроса очереди', async () => {
    const api = setup();
    await screen.findByRole('button', { name: 'Оценить кандидата' });
    fireEvent.click(screen.getByRole('button', { name: 'Открыть отклик' }));
    fireEvent.change(screen.getByLabelText('Решение рекрутера'), { target: { value: 'deferred' } });
    fireEvent.click(
      within(screen.getByRole('dialog')).getByRole('button', { name: 'Оценить кандидата' }),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Отмена' }));
    expect(screen.getByLabelText('Решение рекрутера')).toHaveValue('deferred');
    fireEvent.click(screen.getByRole('button', { name: 'Сохранить решение' }));
    expect(await screen.findByText('Отложен')).toBeInTheDocument();
    expect(api.decide).toHaveBeenCalledOnce();
    expect(api.queue).toHaveBeenCalledOnce();
  });

  it('при ошибке сохранения оставляет прежний этап и даёт повторить запрос', async () => {
    const api = setup();
    api.decide.mockImplementationOnce(() => new Response(null, { status: 503 }));
    fireEvent.click(await screen.findByRole('button', { name: 'Открыть отклик' }));
    fireEvent.change(screen.getByLabelText('Решение рекрутера'), { target: { value: 'deferred' } });
    const save = screen.getByRole('button', { name: 'Сохранить решение' });
    fireEvent.click(save);
    expect(await screen.findByText('Не удалось сохранить решение')).toBeInTheDocument();
    expect(within(screen.getByRole('article')).getByText('Новый')).toBeInTheDocument();
    fireEvent.click(save);
    expect(await screen.findByText('Отложен')).toBeInTheDocument();
    expect(api.queue).toHaveBeenCalledOnce();
  });

  it('обновляет ход расчёта без повторного построения диаграмм', async () => {
    const bars = vi.spyOn(distribution, 'Distribution');
    const api = setup('analytics');
    const job: Progress = {
      version: 1,
      processed: 0,
      total: 1,
      errors: 0,
      state: 'running',
      elapsed: 0,
    };
    api.progress.mockImplementation(() => Response.json({ count: 1, job, version: 0 }));
    await screen.findByText('Этапы подбора');
    const progress = await screen.findByRole('progressbar', { name: 'Ход оценки' });
    expect(bars).toHaveBeenCalled();
    bars.mockClear();
    job.processed = 1;
    refreshProgress();
    await waitFor(() => expect(progress).toHaveAttribute('value', '1'));
    expect(bars).not.toHaveBeenCalled();
  });
});
