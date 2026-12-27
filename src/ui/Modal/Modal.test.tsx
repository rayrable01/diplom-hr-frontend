import { render, screen, fireEvent } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Modal } from './Modal';

it('возвращает фокус после закрытия и обрабатывает Escape актуальным обработчиком', () => {
  const close = vi.fn();
  const updatedClose = vi.fn();
  const opener = document.createElement('button');

  document.body.append(opener);
  opener.focus();

  const { rerender, unmount } = render(
    <Modal isOpen title="Вход" onClose={close}>
      Форма
    </Modal>,
  );

  expect(screen.getByRole('dialog', { name: 'Вход' })).toHaveFocus();

  rerender(
    <Modal isOpen title="Вход" onClose={updatedClose}>
      Форма
    </Modal>,
  );
  fireEvent.keyDown(document, { key: 'Escape' });

  expect(close).not.toHaveBeenCalled();
  expect(updatedClose).toHaveBeenCalledOnce();

  unmount();
  expect(opener).toHaveFocus();
  opener.remove();
});

it.each(['нижнее', 'верхнее'])(
  'восстанавливает страницу, если первым закрывается %s окно',
  (first) => {
    const root = document.createElement('main');
    const opener = document.createElement('button');
    const originalOverflow = document.body.style.overflow;
    const closeNotice = vi.fn();
    const closeEvaluation = vi.fn();

    root.id = 'root';
    root.inert = false;
    root.append(opener);
    document.body.append(root);
    document.body.style.overflow = 'auto';
    opener.focus();

    const notice = render(
      <Modal isOpen title="Уведомление" onClose={closeNotice}>
        Текст
      </Modal>,
    );
    const lowerDialog = screen.getByRole('dialog', { name: 'Уведомление' });
    const evaluation = render(
      <Modal isOpen title="Оценка" onClose={closeEvaluation}>
        Критерии
      </Modal>,
    );
    const upperDialog = screen.getByRole('dialog', { name: 'Оценка' });

    try {
      expect(lowerDialog.inert).toBe(true);
      expect(upperDialog).toHaveFocus();
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(closeEvaluation).toHaveBeenCalledOnce();
      expect(closeNotice).not.toHaveBeenCalled();

      if (first === 'нижнее') {
        notice.unmount();
        expect(upperDialog).toHaveFocus();
      } else {
        evaluation.unmount();
        expect(lowerDialog.inert).toBe(false);
        expect(lowerDialog).toHaveFocus();
      }

      expect(root.inert).toBe(true);
      expect(document.body.style.overflow).toBe('hidden');

      if (first === 'нижнее') evaluation.unmount();
      else notice.unmount();

      expect(root.inert).toBe(false);
      expect(document.body.style.overflow).toBe('auto');
      expect(opener).toHaveFocus();

      fireEvent.keyDown(document, { key: 'Escape' });
      expect(closeEvaluation).toHaveBeenCalledOnce();
      expect(closeNotice).not.toHaveBeenCalled();
    } finally {
      evaluation.unmount();
      notice.unmount();
      root.remove();
      document.body.style.overflow = originalOverflow;
    }
  },
);
