import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { vacancy } from '@/test/recruitment';
import type { Vacancy } from '@/types/vacancies';
import { VacancyEditor } from './VacancyEditor';

const save = vi.hoisted(() => vi.fn());
vi.mock('@/api/vacancies', () => ({ useSaveVacancyMutation: () => [save, {}] }));

const open = (status: Vacancy['status']) => {
  render(<VacancyEditor vacancy={{ ...vacancy, status }} close={vi.fn()} onSave={vi.fn()} />);
};

describe('Редактирование вакансии', () => {
  beforeEach(() => {
    save.mockReset().mockResolvedValue({ data: vacancy });
  });

  it.each(['archived', 'active'] as const)(
    'сохраняет статус %s и не предлагает черновик',
    async (status) => {
      open(status);
      expect(screen.queryByRole('button', { name: 'В черновики' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Опубликовать' })).not.toBeInTheDocument();
      fireEvent.change(screen.getByLabelText('Название вакансии'), {
        target: { value: 'Инженер' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));
      await waitFor(() =>
        expect(save).toHaveBeenCalledWith({
          id: vacancy.id,
          changes: expect.objectContaining({ status, title: 'Инженер' }),
        }),
      );
    },
  );

  it.each([
    ['В черновики', 'draft'],
    ['Опубликовать', 'active'],
  ])('для черновика выполняет действие «%s»', (name, status) => {
    open('draft');
    fireEvent.click(screen.getByRole('button', { name }));
    expect(save).toHaveBeenCalledWith({
      id: vacancy.id,
      changes: expect.objectContaining({ status }),
    });
  });
});
