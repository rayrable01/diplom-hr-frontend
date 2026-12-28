import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { baseApi } from '@/api/serviceApi/baseApiConfiguration';
import { store } from '@/store';
import { vacancy } from '@/test/recruitment';
import type { Vacancy } from '@/types/vacancies';
import { VacancyEditor } from './VacancyEditor';

const openEditor = (status?: Vacancy['status']) => {
  const close = vi.fn();
  const onSave = vi.fn();
  const save = vi.fn<(request: Request) => Promise<Response>>(async () => Response.json(vacancy));

  vi.stubGlobal('fetch', save);

  render(
    <Provider store={store}>
      <VacancyEditor
        vacancy={status ? { ...vacancy, status } : undefined}
        close={close}
        onSave={onSave}
      />
    </Provider>,
  );

  return { close, onSave, save };
};

afterEach(() => {
  cleanup();
  store.dispatch(baseApi.util.resetApiState());
  vi.unstubAllGlobals();
});

describe('Редактирование вакансии', () => {
  it.each([
    ['В черновики', 'draft'],
    ['Опубликовать', 'active'],
  ])('создаёт вакансию со статусом по действию «%s»', async (name, status) => {
    const { save, onSave } = openEditor();

    fireEvent.change(screen.getByLabelText('Название вакансии'), {
      target: { value: vacancy.title },
    });
    fireEvent.change(screen.getByLabelText('Компания'), { target: { value: vacancy.company } });
    fireEvent.change(screen.getByLabelText('Город'), { target: { value: vacancy.city } });
    fireEvent.change(screen.getByLabelText('Навыки через запятую'), { target: { value: 'React' } });
    fireEvent.change(screen.getByLabelText('Описание вакансии'), {
      target: { value: vacancy.description },
    });
    fireEvent.click(screen.getByRole('button', { name }));

    await waitFor(() => expect(onSave).toHaveBeenCalledOnce());

    const [request] = save.mock.calls[0];

    expect(request.method).toBe('POST');
    expect(await request.json()).toMatchObject({ status });
  });

  it.each(['archived', 'active'] as const)(
    'не передаёт статус %s при сохранении изменений',
    async (status) => {
      const { save, onSave } = openEditor(status);

      expect(screen.queryByRole('button', { name: 'В черновики' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: 'Опубликовать' })).not.toBeInTheDocument();

      fireEvent.change(screen.getByLabelText('Название вакансии'), {
        target: { value: 'Инженер' },
      });
      fireEvent.click(screen.getByRole('button', { name: 'Сохранить' }));

      await waitFor(() => expect(onSave).toHaveBeenCalledOnce());

      const [request] = save.mock.calls[0];
      const body = await request.json();

      expect(request.method).toBe('PATCH');
      expect(body.title).toBe('Инженер');
      expect(body).not.toHaveProperty('status');
    },
  );

  it('передаёт статус при явной публикации черновика', async () => {
    const { save, onSave } = openEditor('draft');

    fireEvent.click(screen.getByRole('button', { name: 'Опубликовать' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledOnce());

    const [request] = save.mock.calls[0];

    expect(await request.json()).toMatchObject({ status: 'active' });
  });

  it('не меняет статус при редактировании черновика без публикации', async () => {
    const { save, onSave } = openEditor('draft');

    fireEvent.click(screen.getByRole('button', { name: 'В черновики' }));
    await waitFor(() => expect(onSave).toHaveBeenCalledOnce());

    const [request] = save.mock.calls[0];

    expect(await request.json()).not.toHaveProperty('status');
  });

  it('блокирует закрытие и повторную отправку до ответа, затем позволяет исправить ошибку', async () => {
    const { save, onSave, close } = openEditor('active');
    let respond!: (response: Response) => void;

    save.mockReturnValueOnce(
      new Promise<Response>((resolve) => {
        respond = resolve;
      }),
    );

    const submit = screen.getByRole('button', { name: 'Сохранить' });
    const cancel = screen.getByRole('button', { name: 'Отмена' });
    const title = screen.getByLabelText('Название вакансии');

    fireEvent.change(title, { target: { value: 'Инженер' } });
    fireEvent.click(submit);
    await waitFor(() => expect(save).toHaveBeenCalledOnce());

    expect(cancel).toBeDisabled();
    expect(title).toBeDisabled();
    expect(screen.queryByLabelText('Закрыть модальное окно')).not.toBeInTheDocument();

    fireEvent.click(cancel);
    fireEvent.keyDown(document, { key: 'Escape' });
    fireEvent.click(screen.getByRole('dialog'));
    fireEvent.submit(submit.closest('form')!);

    expect(close).not.toHaveBeenCalled();
    expect(onSave).not.toHaveBeenCalled();

    respond(new Response(null, { status: 503 }));
    await screen.findByRole('alert');

    expect(save).toHaveBeenCalledOnce();
    expect(title).toHaveValue('Инженер');
    expect(cancel).toBeEnabled();

    fireEvent.click(submit);
    await waitFor(() => expect(onSave).toHaveBeenCalledOnce());
  });
});
