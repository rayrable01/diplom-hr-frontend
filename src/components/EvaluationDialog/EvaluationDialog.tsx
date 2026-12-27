import { useState, type FormEvent } from 'react';
import { useEvaluateMutation } from '@/api/applications';
import type { Application } from '@/types/applications';
import type { Vacancy } from '@/types/vacancies';
import { codes, conditionsSchema, type Conditions } from '@/types/scoring';
import { basic, extended, formatWeights, initialWeights } from '@/utils/evaluation';
import { number } from '@/utils/display';
import { Modal } from '@/ui/Modal/Modal';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './EvaluationDialog.module.css';
import { WeightField } from './WeightField';

interface Props {
  vacancy: Vacancy;
  count: number;
  candidate?: Application;
  prior?: Conditions;
  close: () => void;
  confirmed: () => void;
  blocked: boolean;
  retry?: () => void;
}

export const EvaluationDialog = ({
  vacancy,
  count,
  candidate,
  prior,
  close,
  confirmed,
  blocked,
  retry,
}: Props) => {
  const [draft, setDraft] = useState<Conditions>();

  const [evaluate, evaluationState] = useEvaluateMutation();

  const skills = vacancy.requiredSkills;

  const conditions = draft ?? {
    weights: prior?.weights ?? initialWeights(vacancy),
    months: prior?.months ?? (Math.round(vacancy.requiredExperienceInYears * 12) || 12),
    technology: prior && skills.includes(prior.technology) ? prior.technology : skills[0],
  };

  const { weights, months, technology } = conditions;
  const total = codes.reduce((sum, key) => sum + (weights[key] || 0), 0);
  const valid = conditionsSchema.safeParse(conditions).success;

  const updateConditions = (patch: Partial<Conditions>) => {
    setDraft({ ...conditions, ...patch });
  };

  const handleEvaluation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!valid || evaluationState.isLoading || blocked) return;

    const result = await evaluate({
      ...conditions,
      applicationId: candidate?.id,
      vacancyId: vacancy.id,
    });

    if ('data' in result) confirmed();
  };

  return (
    <Modal
      isOpen
      title={candidate ? 'Оценить кандидата' : 'Оценить все отклики'}
      onClose={() => {
        if (!evaluationState.isLoading) close();
      }}
      size="md"
    >
      <form className={ui.form} onSubmit={handleEvaluation}>
        <div>
          <h3>{vacancy.title}</h3>
          <span className={ui.sub}>
            {candidate
              ? `1 отклик · № ${candidate.id} · ${candidate.candidateName}`
              : `Всего откликов — ${number(count)}. Включены все страницы независимо от фильтров.`}
          </span>
        </div>

        {prior ? (
          <details className={ui.muted}>
            <summary>Условия прошлого расчёта</summary>
            {formatWeights(prior)} · {prior.months} мес. · {prior.technology}
          </details>
        ) : null}
        <div className={ui.grid}>
          <label className={ui.field}>
            Ориентир стажа, мес.
            <input
              type="number"
              min="1"
              max="1200"
              required
              value={Number.isNaN(months) ? '' : months}
              onChange={(event) => updateConditions({ months: event.target.valueAsNumber })}
            />
          </label>

          <label className={ui.field}>
            Технология в письме
            <select
              value={technology}
              onChange={(event) => updateConditions({ technology: event.target.value })}
            >
              {skills.map((skill) => (
                <option key={skill}>{skill}</option>
              ))}
            </select>
          </label>
        </div>
        <span className={ui.muted}>Навыки вакансии — {skills.join(', ')}</span>
        <div className={ui.row}>
          <strong>Вес критериев</strong>
          <div className={ui.actions}>
            <button
              type="button"
              className={ui.link}
              onClick={() => updateConditions({ weights: basic })}
            >
              3 критерия
            </button>
            <button
              type="button"
              className={ui.link}
              onClick={() => updateConditions({ weights: extended })}
            >
              5 критериев
            </button>
          </div>
        </div>

        <div className={styles.parts}>
          {codes.map((key) => (
            <WeightField
              key={key}
              code={key}
              value={weights[key]}
              change={(value) => updateConditions({ weights: { ...weights, [key]: value } })}
            />
          ))}
        </div>

        <div className={styles.total} role="status">
          <span className={valid ? ui.success : ui.error}>Итого {total}% из 100%</span>
        </div>

        {!valid ? (
          <span className={ui.error}>
            Укажите целые веса от 0 до 100 с суммой 100% и стаж от 1 до 1200 месяцев.
          </span>
        ) : null}
        <div className={ui.muted}>
          При отсутствии сведений вклад критерия равен нулю.{' '}
          {weights.E || weights.Q
            ? 'В демоверсии баллы за опыт и ответы зависят от длины текста. '
            : ''}
          {candidate
            ? 'Индивидуальный результат сохраняется отдельно от рейтинга.'
            : 'Расчёт не изменит этапы подбора.'}
        </div>

        {blocked ? (
          <div className={ui.notice} role="status">
            {retry ? (
              <>
                Не удалось обновить данные оценки. Введённые параметры сохранены.{' '}
                <button className={ui.link} type="button" onClick={retry}>
                  Повторить
                </button>
              </>
            ) : (
              'Запуск временно недоступен. Дождитесь обновления данных или завершения расчёта.'
            )}
          </div>
        ) : null}
        {evaluationState.isError ? (
          <span role="alert" className={ui.error}>
            Не удалось запустить оценку. Повторите попытку.
          </span>
        ) : null}
        <div className={ui.actions}>
          <button className={ui.primary} disabled={!valid || evaluationState.isLoading || blocked}>
            Подтвердить оценку
          </button>
          <button
            type="button"
            disabled={evaluationState.isLoading}
            className={ui.secondary}
            onClick={close}
          >
            Отмена
          </button>
        </div>
      </form>
    </Modal>
  );
};
