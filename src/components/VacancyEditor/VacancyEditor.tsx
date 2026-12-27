import { useState, type FormEvent } from 'react';
import { useSaveVacancyMutation } from '@/api/vacancies';
import type { Vacancy, CreateVacancyRequest } from '@/types/vacancies';
import { formText, splitList } from '@/utils/display';
import { Modal } from '@/ui/Modal/Modal';
import ui from '@/ui/Workspace/Workspace.module.css';

interface Props {
  vacancy?: Vacancy;
  close: () => void;
  onSave: () => void;
}

export const VacancyEditor = ({ vacancy, close, onSave }: Props) => {
  const [saveVacancy, saveState] = useSaveVacancyMutation();

  const [error, setError] = useState('');

  const canPublish = !vacancy || vacancy.status === 'draft';

  const handleSaveVacancy = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const data = new FormData(event.currentTarget);

    const readField = (key: string) => formText(data, key);

    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const saveDraft = submitter?.getAttribute('value') === 'draft';

    const changes: CreateVacancyRequest = {
      title: readField('title'),
      company: readField('company'),
      description: readField('description'),
      city: readField('city'),
      format: readField('format') as Vacancy['format'],
      requiredExperienceInYears: Number(readField('experience')),
      requiredSkills: splitList(readField('skills')),
      salaryMin: Number(readField('min')),
      salaryMax: Number(readField('max')),
      questions: readField('questions')
        .split('\n')
        .map((question) => question.trim())
        .filter(Boolean),
      status: !canPublish ? vacancy.status : saveDraft ? 'draft' : 'active',
    };

    if (
      !changes.requiredSkills.length ||
      !changes.title ||
      !changes.description ||
      !changes.company ||
      !changes.city
    )
      return setError('Заполните обязательные поля.');

    if (changes.salaryMax && changes.salaryMin > changes.salaryMax)
      return setError('Верхняя граница дохода меньше нижней.');

    setError('');

    if ('data' in (await saveVacancy({ id: vacancy?.id, changes }))) onSave();
  };

  return (
    <Modal
      isOpen
      title={vacancy ? 'Редактирование вакансии' : 'Новая вакансия'}
      onClose={close}
      size="lg"
    >
      <form className={ui.form} onSubmit={handleSaveVacancy}>
        <label className={ui.field}>
          Название вакансии
          <input name="title" defaultValue={vacancy?.title} required />
        </label>

        <div className={ui.grid}>
          <label className={ui.field}>
            Компания
            <input name="company" defaultValue={vacancy?.company} required />
          </label>

          <label className={ui.field}>
            Город
            <input name="city" defaultValue={vacancy?.city} required />
          </label>

          <label className={ui.field}>
            Формат работы
            <select name="format" defaultValue={vacancy?.format}>
              <option>Офис</option>
              <option>Гибрид</option>
              <option>Удалённо</option>
            </select>
          </label>

          <label className={ui.field}>
            Опыт, лет
            <input
              name="experience"
              type="number"
              min="0"
              max="100"
              step="0.5"
              defaultValue={vacancy?.requiredExperienceInYears ?? 0}
              required
            />
          </label>

          <label className={ui.field}>
            Доход от, ₽
            <input name="min" type="number" min="0" defaultValue={vacancy?.salaryMin || ''} />
          </label>

          <label className={ui.field}>
            Доход до, ₽
            <input name="max" type="number" min="0" defaultValue={vacancy?.salaryMax || ''} />
          </label>
        </div>

        <label className={ui.field}>
          Навыки через запятую
          <input name="skills" defaultValue={vacancy?.requiredSkills.join(', ')} required />
        </label>

        <label className={ui.field}>
          Описание вакансии
          <textarea name="description" defaultValue={vacancy?.description} required />
        </label>

        <label className={ui.field}>
          Вопросы для соискателя, по одному на строку
          <textarea name="questions" defaultValue={vacancy?.questions.join('\n')} />
        </label>
        {error || saveState.isError ? (
          <div role="alert" className={ui.error}>
            {error || 'Не удалось сохранить вакансию'}
          </div>
        ) : null}
        <div className={ui.actions}>
          <button disabled={saveState.isLoading} className={ui.primary}>
            {canPublish ? 'Опубликовать' : 'Сохранить'}
          </button>
          {canPublish ? (
            <button disabled={saveState.isLoading} className={ui.secondary} value="draft">
              В черновики
            </button>
          ) : null}
          <button type="button" className={ui.link} onClick={close}>
            Отмена
          </button>
        </div>
      </form>
    </Modal>
  );
};
