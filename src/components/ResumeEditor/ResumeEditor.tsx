import { type FormEvent } from 'react';
import { useSaveResumeMutation } from '@/api/applications';
import type { CandidateResumeResponse } from '@/types/candidateResume';
import { formText, splitList } from '@/utils/display';
import ui from '@/ui/Workspace/Workspace.module.css';

interface Props {
  resume?: CandidateResumeResponse | null;
  close: () => void;
}

export const ResumeEditor = ({ resume, close }: Props) => {
  const [saveResume, saveState] = useSaveResumeMutation();

  const handleSaveResume = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const data = new FormData(event.currentTarget);

    const readField = (key: string) => formText(data, key);

    const result = await saveResume({
      title: readField('title'),
      experienceYears: Number(readField('months')) / 12,
      expectedSalary: readField('salary') ? Number(readField('salary')) : null,
      skills: splitList(readField('skills')),
      education: readField('education'),
      about: readField('about'),
    });

    if ('data' in result) close();
  };

  return (
    <form className={ui.form} onSubmit={handleSaveResume}>
      <label className={ui.field}>
        Желаемая должность
        <input name="title" defaultValue={resume?.title} required pattern=".*\S.*" />
      </label>

      <div className={ui.grid}>
        <label className={ui.field}>
          Опыт работы, месяцев
          <input
            type="number"
            name="months"
            defaultValue={Math.round((resume?.experienceYears ?? 0) * 12)}
            min="0"
            max="1200"
            required
          />
        </label>

        <label className={ui.field}>
          Желаемый доход, ₽
          <input type="number" name="salary" min="0" defaultValue={resume?.expectedSalary ?? ''} />
        </label>
      </div>

      <label className={ui.field}>
        Навыки через запятую
        <input
          name="skills"
          defaultValue={resume?.skills.join(', ')}
          placeholder="React, TypeScript, Git"
        />
      </label>

      <label className={ui.field}>
        Опыт и проекты
        <textarea
          name="about"
          defaultValue={resume?.about ?? ''}
          rows={6}
          placeholder="Расскажите о своих задачах и результатах"
        />
      </label>

      <label className={ui.field}>
        Образование
        <input name="education" defaultValue={resume?.education ?? ''} />
      </label>
      <span className={ui.muted}>Изменения попадут только в новые отклики.</span>
      {saveState.isError ? (
        <span className={ui.error} role="alert">
          Не удалось сохранить резюме
        </span>
      ) : null}
      <div className={ui.actions}>
        <button disabled={saveState.isLoading} className={ui.primary}>
          Сохранить резюме
        </button>
        {resume ? (
          <button type="button" onClick={close} className={ui.secondary}>
            Отмена
          </button>
        ) : null}
      </div>
    </form>
  );
};
