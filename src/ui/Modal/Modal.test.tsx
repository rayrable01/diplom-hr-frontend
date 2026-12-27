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
