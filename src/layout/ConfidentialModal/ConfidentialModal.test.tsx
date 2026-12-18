import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { ConfidentialModal } from './ConfidentialModal';

describe('ConfidentialModal', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('рендерит модальное окно с информацией об учебном проекте и кнопкой закрытия', () => {
    render(<ConfidentialModal autoCloseDelay={0} />);

    expect(
      screen.getByRole('dialog', { name: /информация об учебном проекте/i }),
    ).toBeInTheDocument();
    expect(screen.getByText('Учебный проект')).toBeInTheDocument();
    expect(screen.getByText('Уведомление о прототипе')).toBeInTheDocument();
    expect(screen.getByText(/УИБО-04-23/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /понятно/i })).toBeInTheDocument();
    expect(screen.queryByText(/до автоматического закрытия/i)).not.toBeInTheDocument();
  });

  it('отображает и корректно обновляет таймер обратного отсчета', () => {
    render(<ConfidentialModal autoCloseDelay={10000} />);

    expect(screen.getByText(/до автоматического закрытия/i)).toBeInTheDocument();
    expect(screen.getByText(/10\s*сек/i)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByText(/8\s*сек/i)).toBeInTheDocument();
  });

  it('закрывает модальное окно при нажатии на кнопку "Понятно"', async () => {
    vi.useRealTimers();
    const user = userEvent.setup();
    render(<ConfidentialModal autoCloseDelay={0} />);

    const confirmButton = screen.getByRole('button', { name: /понятно/i });
    expect(confirmButton).toBeInTheDocument();

    await user.click(confirmButton);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('автоматически закрывает модальное окно по истечении autoCloseDelay', () => {
    render(<ConfidentialModal autoCloseDelay={5000} />);

    expect(screen.getByRole('dialog')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
