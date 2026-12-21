import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi } from 'vitest';
import { questions } from '@/types/applications';
import ApplicationForm from './ApplicationForm';

const { apply, getResume } = vi.hoisted(() => ({ apply: vi.fn(), getResume: vi.fn() }));
vi.mock('@/api/applications', () => ({ useApplyMutation: () => [apply, {}] }));
vi.mock('@/api/resumes', () => ({ useResumeQuery: getResume }));

describe('Отклик на вакансию', () => {
  it('направляет соискателя без резюме на страницу создания', () => {
    getResume.mockReturnValue({ data: null });
    render(
      <MemoryRouter>
        <ApplicationForm vacancyId="2" onSuccess={vi.fn()} />
      </MemoryRouter>,
    );
    expect(screen.getByRole('link')).toHaveAttribute('href', '/my-resume');
  });

  it('сохраняет порядок необязательных ответов и оставляет форму открытой при ошибке', async () => {
    const user = userEvent.setup();
    const onSuccess = vi.fn();
    getResume.mockReturnValue({ data: { title: 'Разработчик', skills: ['React'] } });
    apply
      .mockResolvedValueOnce({ error: { status: 409 } })
      .mockResolvedValueOnce({ data: { id: 5 } });
    render(<ApplicationForm vacancyId="2" onSuccess={onSuccess} />);
    await user.type(screen.getByLabelText('2. ' + questions[1]), 'React');
    const submit = screen.getByRole('button', { name: 'Отправить отклик' });
    await user.click(submit);
    expect(apply).toHaveBeenCalledWith({ id: '2', answers: ['', 'React', ''], coverLetter: '' });
    expect(onSuccess).not.toHaveBeenCalled();
    await user.click(submit);
    expect(onSuccess).toHaveBeenCalledOnce();
  });
});
