import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useApplyMutation, useGetResumeQuery } from '@/api/applications';
import type { Vacancy } from '@/types/vacancies';
import { Modal } from '@/ui/Modal/Modal';
import { QueryState } from '@/ui/Workspace/QueryState';
import ui from '@/ui/Workspace/Workspace.module.css';
import { formText } from '@/utils/display';
import { Question } from './Question';

interface Props {
  vacancy: Vacancy;
  close: () => void;
}

export const ApplyDialog = ({ vacancy, close }: Props) => {
  const { currentData: resume, isError, refetch } = useGetResumeQuery();
  const [apply, applicationState] = useApplyMutation();

  const handleApply = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const form = new FormData(event.currentTarget);

    void apply({
      vacancyId: vacancy.id,
      coverLetter: formText(form, 'letter'),
      answers: vacancy.questions.map((_, index) => formText(form, `question${index}`)),
    });
  };

  return (
    <Modal isOpen title="Отклик на вакансию" onClose={close}>
      {isError || resume === undefined ? (
        <QueryState retry={isError ? refetch : undefined} />
      ) : !resume ? (
        <Link className={ui.primary} to="/my-resume">
          Создать резюме для отклика
        </Link>
      ) : applicationState.isSuccess ? (
        <div className={ui.stack}>
          <h3 role="status">Отклик отправлен</h3>
          <Link className={ui.link} to="/applications">
            Мои отклики
          </Link>
          <button className={ui.primary} onClick={close}>
            Готово
          </button>
        </div>
      ) : (
        <form className={ui.form} onSubmit={handleApply}>
          <div>
            <h3>{vacancy.title}</h3>
            <span className={ui.sub}>{vacancy.company}</span>
          </div>

          <div className={ui.notice}>
            Резюме · {resume.title}{' '}
            <Link className={ui.link} to="/my-resume">
              Изменить
            </Link>
          </div>

          <label className={ui.field}>
            Сопроводительное письмо
            <textarea name="letter" placeholder="Расскажите о релевантном опыте" rows={5} />
          </label>
          {vacancy.questions.map((question, index) => (
            <Question key={index} question={question} index={index} />
          ))}
          <span className={ui.muted}>Письмо и ответы можно оставить пустыми.</span>
          {applicationState.isError ? (
            <span className={ui.error} role="alert">
              Не удалось отправить отклик. Проверьте, доступна ли вакансия.
            </span>
          ) : null}
          <button disabled={applicationState.isLoading} className={ui.primary}>
            Отправить отклик
          </button>
        </form>
      )}
    </Modal>
  );
};
