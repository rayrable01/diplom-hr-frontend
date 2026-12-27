const dialogs: {
  element: HTMLElement;
  opener: Element | null;
  onEscape: () => void;
}[] = [];

let releasePage: (() => void) | undefined;

const handleKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && !event.defaultPrevented && !event.repeat) {
    dialogs.at(-1)?.onEscape();
  }
};

const lockPage = () => {
  const root = document.getElementById('root');
  const wasInert = root?.inert ?? false;
  const previousOverflow = document.body.style.overflow;

  if (root) root.inert = true;

  document.body.style.overflow = 'hidden';
  document.addEventListener('keydown', handleKeyDown);

  return () => {
    document.removeEventListener('keydown', handleKeyDown);
    document.body.style.overflow = previousOverflow;

    if (root) root.inert = wasInert;
  };
};

export const registerModal = (element: HTMLElement, onEscape: () => void) => {
  const dialog = { element, onEscape, opener: document.activeElement };
  const previous = dialogs.at(-1);

  if (previous) {
    previous.element.inert = true;
  } else {
    releasePage = lockPage();
  }

  dialogs.push(dialog);
  element.focus({ preventScroll: true });

  return () => {
    const index = dialogs.indexOf(dialog);

    if (index === -1) return;

    dialogs.splice(index, 1);
    element.inert = false;

    const next = dialogs[index];

    if (next) {
      // Нижнее окно закрылось раньше верхнего. Сохраняем путь возврата фокуса.
      next.opener = dialog.opener;
      return;
    }

    const active = dialogs.at(-1);

    if (active) {
      active.element.inert = false;
    } else {
      releasePage?.();
      releasePage = undefined;
    }

    const { opener } = dialog;

    if (
      opener instanceof HTMLElement &&
      opener.isConnected &&
      (!active || active.element.contains(opener))
    ) {
      opener.focus({ preventScroll: true });
    } else {
      active?.element.focus({ preventScroll: true });
    }
  };
};
