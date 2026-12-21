import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, afterEach, describe, it, expect, vi } from 'vitest';
import { vacanciesMock } from '../../../server/data/vacancies';
import { getVacancyApplications } from '../../../server/data/applications';
import { getVacancyScores } from '../../../server/data/scores';
import RecruiterCandidatesPage from './RecruiterCandidatesPage';
import RecruiterApplicationsPage from '../RecruiterApplicationsPage/RecruiterApplicationsPage';

const { changeStatus, rank } = vi.hoisted(() => ({ changeStatus: vi.fn(), rank: vi.fn() }));

vi.mock('@/hooks/useRecruiterVacancies', () => ({
  useRecruiterVacancies: () => ({ vacancies: vacanciesMock }),
}));
vi.mock('@/api/serviceApi/config', () => ({
  useGetConfigQuery: () => ({ data: { features: { aiScoring: true } } }),
}));
vi.mock('@/api/applications', () => ({
  useApplicationsQuery: (id: string) => ({ currentData: getVacancyApplications(id) }),
  useChangeStatusMutation: () => [changeStatus, {}],
}));
vi.mock('@/api/scoring', () => ({
  useScoresQuery: ({ id }: { id: string }) => ({ currentData: getVacancyScores(id) }),
  useRankMutation: () => [rank, { reset: vi.fn() }],
}));

const renderCandidates = () =>
  render(
    <MemoryRouter>
      <RecruiterCandidatesPage />
    </MemoryRouter>,
  );

describe('Кабинет рекрутера', () => {
  beforeEach(() => {
    vi.stubGlobal('scrollTo', vi.fn());
    rank.mockResolvedValue({ data: {} });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('сортирует рейтинг по баллу, а отклики оставляет в порядке получения', () => {
    const view = renderCandidates();
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('Анна Волкова');
    view.rerender(
      <MemoryRouter>
        <RecruiterApplicationsPage />
      </MemoryRouter>,
    );
    expect(screen.getAllByRole('row')[1]).toHaveTextContent('Кирилл Лебедев');
  });

  it('открывает анкету, меняет этап и сохраняет поиск при возврате', async () => {
    const user = userEvent.setup();
    renderCandidates();
    await user.type(screen.getByRole('searchbox'), 'лебедев');
    await user.selectOptions(screen.getByLabelText('Этап подбора'), 'interview');
    await user.click(screen.getByRole('button', { name: /Кирилл Лебедев/ }));
    await user.click(screen.getByRole('button', { name: 'Ответы кандидата' }));
    expect(screen.getByText('Проверил фильтры интеграционными тестами.')).toBeVisible();
    await user.selectOptions(screen.getByLabelText('Этап подбора'), 'offer');
    expect(changeStatus).toHaveBeenCalledWith({ id: 1, status: 'offer' });
    await user.click(screen.getByRole('button', { name: 'К списку' }));
    expect(screen.getByRole('searchbox')).toHaveValue('лебедев');
    expect(screen.getByLabelText('Этап подбора')).toHaveValue('interview');
    expect(screen.getAllByRole('row')).toHaveLength(2);
  });

  it('сбрасывает фильтры при смене вакансии и скрывает старый рейтинг', async () => {
    const user = userEvent.setup();
    renderCandidates();
    await user.click(screen.getByRole('button', { name: /Шорт-лист/ }));
    expect(screen.queryByText('Дмитрий Орлов')).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Вакансия'), '2');
    expect(screen.getByText('На эту вакансию пока нет откликов.')).toBeVisible();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Вакансия'), '1');
    expect(screen.getByText('Дмитрий Орлов')).toBeVisible();
  });

  it('передаёт новые веса только при сумме 100 и закрывает окно после пересчёта', async () => {
    const user = userEvent.setup();
    renderCandidates();
    await user.click(screen.getByRole('button', { name: 'Критерии и веса' }));
    const modal = within(screen.getByRole('dialog'));
    const submit = modal.getByRole('button', { name: 'Пересчитать рейтинг' });
    await user.clear(modal.getByLabelText('Заполнение анкеты'));
    expect(submit).toBeDisabled();
    await user.clear(modal.getByLabelText('Опыт'));
    await user.type(modal.getByLabelText('Опыт'), '55');
    await user.click(submit);
    expect(rank).toHaveBeenCalledWith({ id: '1', weights: [55, 45, 0] });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
