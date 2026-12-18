import { useSearchParams } from 'react-router-dom';
import { useState } from 'react';
import { useGetMeQuery } from '@/api/auth';
import { useGetVacanciesQuery } from '@/api/vacanices';
import { useGetConfigQuery } from '@/api/serviceApi/config';
import {
  useApplicationsQuery,
  useRankMutation,
  useScoresQuery,
  useChangeStatusMutation,
} from '@/api/hiring';
import Container from '@/ui/Container/Container';
import { stages, money } from '@/utils/hiring';
import type { Application } from '@/types/applications';
import type { ApplicationScore } from '@/types/scoring';
import { CandidateResumeResponseSchema } from '@/types/candidateResume';
import styles from './Hiring.module.css';

function Candidate({ item, score }: { item: Application; score?: ApplicationScore }) {
  const [change, state] = useChangeStatusMutation();
  const resume = CandidateResumeResponseSchema.parse(item.resumeSnapshot);
  return (
    <article className={styles.card}>
      <div className={styles.row}>
        <h2>{item.candidateName}</h2>
        {score && <strong>{score.score} / 100</strong>}
      </div>
      <p>
        {resume.title} · Опыт {resume.experienceYears} лет · {item.candidateEmail}
      </p>
      <p>{resume.skills.join(' · ')}</p>
      {score && (
        <>
          <progress value={score.score} max={100} />
          <b>{score.verdict}</b>
          <p>
            {[...score.xaiPositiveFactors, ...score.xaiNegativeFactors].join(' · ')}
            {score.skillsMatch.missing.length > 0 &&
              ' · Не указаны навыки ' + score.skillsMatch.missing.join(', ')}
          </p>
        </>
      )}
      <details>
        <summary>Резюме и письмо</summary>
        <p>{resume.about}</p>
        <p>{resume.education}</p>
        {resume.expectedSalary != null && <p>{money(resume.expectedSalary)}</p>}
        <p>{item.coverLetter || 'Без сопроводительного письма'}</p>
      </details>
      <div className={styles.row}>
        <span>{new Date(item.createdAt).toLocaleDateString('ru-RU')}</span>
        <select
          aria-label={'Статус · ' + item.candidateName}
          disabled={state.isLoading}
          value={item.status}
          onChange={(event) =>
            change({ id: item.id, status: event.target.value as Application['status'] })
          }
        >
          {Object.entries(stages).map(([key, title]) => (
            <option key={key} value={key}>
              {title}
            </option>
          ))}
        </select>
      </div>
      {state.isError && <span role="alert">Не удалось изменить статус</span>}
    </article>
  );
}

function Analytics({ items }: { items: Application[] }) {
  return (
    <div className={styles.stack}>
      <h2>Всего откликов · {items.length}</h2>
      <div className={styles.grid}>
        {Object.entries(stages).map(([key, title]) => {
          const count = items.filter((a) => a.status === key).length;
          return (
            <article className={styles.card} key={key}>
              <p>{title}</p>
              <strong>{count}</strong>
              <progress value={count} max={items.length} />
            </article>
          );
        })}
      </div>
    </div>
  );
}

const headings = {
  applications: 'Входящие отклики',
  candidates: 'Рейтинг кандидатов',
  analytics: 'Аналитика найма',
};
type View = keyof typeof headings;
function Results({ id, view }: { id: string; view: View }) {
  const { currentData: items, isError } = useApplicationsQuery(id, {
    refetchOnMountOrArgChange: true,
  });
  const { data: config } = useGetConfigQuery();
  const enabled = config?.features.aiScoring && view !== 'analytics';
  const scores = useScoresQuery(id, { skip: !enabled, refetchOnMountOrArgChange: true });
  const [rank, state] = useRankMutation();
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  if (!items) return <p>{isError ? 'Ошибка загрузки откликов' : 'Загрузка…'}</p>;
  if (!items.length) return <p>Пока нет откликов на эту вакансию.</p>;
  if (view === 'analytics') return <Analytics items={items} />;
  const byId = new Map(scores.currentData?.map((s) => [s.applicationId, s]));
  const visible = items.filter(
    (a) =>
      (!filter || a.status === filter) &&
      [a.candidateName, a.candidateEmail, String(a.resumeSnapshot.skills)]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  if (view === 'candidates')
    visible.sort((a, b) => (byId.get(b.id)?.score ?? -1) - (byId.get(a.id)?.score ?? -1));
  return (
    <>
      <div className={styles.row}>
        <input
          type="search"
          aria-label="Поиск кандидатов"
          placeholder="Имя, почта или навык"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          aria-label="Фильтр по статусу"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">Все статусы</option>
          {Object.entries(stages).map(([key, title]) => (
            <option key={key} value={key}>
              {title}
            </option>
          ))}
        </select>
        {enabled && (
          <button className={styles.action} disabled={state.isLoading} onClick={() => rank(id)}>
            Оценить все отклики ({items.length})
          </button>
        )}
      </div>
      {enabled && <p>Демо-оценка учитывает совпадение навыков (70%) и опыт (30%).</p>}
      {(state.isError || scores.isError) && <span role="alert">Не удалось получить оценки</span>}
      {!visible.length && <p>Совпадений нет</p>}
      {visible.map((item) => (
        <Candidate key={item.id} item={item} score={byId.get(item.id)} />
      ))}
    </>
  );
}
export default function RecruiterWorkspace({ view }: { view: View }) {
  const [params, setParams] = useSearchParams();
  const { data: user } = useGetMeQuery();
  const { data, isError } = useGetVacanciesQuery({});
  const vacancies = data?.filter((v) => v.creatorId === String(user?.id));
  const selected = vacancies?.find((v) => v.id === params.get('vacancy')) ?? vacancies?.[0];
  return (
    <Container className={styles.page}>
      <h1>{headings[view]}</h1>
      {!vacancies && (isError ? 'Ошибка загрузки' : 'Загрузка…')}
      {vacancies?.length === 0 && <p>Сначала создайте вакансию.</p>}
      {selected && (
        <>
          <select
            aria-label="Вакансия"
            value={selected.id}
            onChange={(e) => setParams({ vacancy: e.target.value })}
          >
            {vacancies?.map((v) => (
              <option key={v.id} value={v.id}>
                {v.title} · {v.company} #{v.id}
              </option>
            ))}
          </select>
          <Results key={selected.id} id={selected.id} view={view} />
        </>
      )}
    </Container>
  );
}
