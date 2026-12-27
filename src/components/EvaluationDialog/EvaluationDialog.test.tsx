import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { EvaluationDialog } from './EvaluationDialog';
import { vacancy } from '@/test/recruitment';

const evaluate = vi.hoisted(() => vi.fn());
vi.mock('@/api/applications', () => ({ useEvaluateMutation: () => [evaluate, {}] }));
const close = vi.fn();
const confirmed = vi.fn();
const setup = () => {
  render(
    <EvaluationDialog
      vacancy={vacancy}
      count={1000}
      close={close}
      confirmed={confirmed}
      blocked={false}
    />,
  );
  return screen.getByRole('button', { name: 'Подтвердить оценку' });
};
describe('Подтверждение оценки', () => {
  beforeEach(() => vi.clearAllMocks());
  it('не запускает расчёт при открытии или отмене', () => {
    setup();
    expect(screen.getByText(/Включены все страницы/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Отмена' }));
    expect(close).toHaveBeenCalledOnce();
    expect(evaluate).not.toHaveBeenCalled();
  });

  it('блокирует сумму 90% и пустое поле', () => {
    const submit = setup();
    const field = screen.getByRole('spinbutton', { name: 'Стаж' });
    fireEvent.change(field, { target: { value: '30' } });
    expect(submit).toBeDisabled();
    fireEvent.change(field, { target: { value: '' } });
    expect(submit).toBeDisabled();
    expect(evaluate).not.toHaveBeenCalled();
  });

  it('передаёт пять весов и всю вакансию после подтверждения', async () => {
    evaluate.mockResolvedValue({ data: {} });
    const submit = setup();
    fireEvent.click(screen.getByRole('button', { name: '5 критериев' }));
    fireEvent.click(submit);
    await waitFor(() => expect(confirmed).toHaveBeenCalledOnce());
    expect(evaluate).toHaveBeenCalledWith({
      vacancyId: '1',
      applicationId: undefined,
      months: 36,
      technology: 'React',
      weights: { Y: 15, H: 35, P: 10, E: 25, Q: 15 },
    });
  });
});
