import { Link, NavLink, useSearchParams } from 'react-router-dom';
import { useState, useRef } from 'react';
import {
  ArrowLeft,
  Users,
  Inbox,
  ChartColumn,
  SlidersHorizontal,
  Search,
  ChevronRight,
  Sparkles,
  BriefcaseBusiness,
  CodeXml,
  MessagesSquare,
  CheckCircle2,
  TriangleAlert,
} from 'lucide-react';
import { useGetMeQuery } from '@/api/auth';
import { useGetVacanciesQuery } from '@/api/vacanices';
import { useGetConfigQuery } from '@/api/serviceApi/config';
import {
  useApplicationsQuery,
  useRankMutation,
  useScoresQuery,
  useChangeStatusMutation,
} from '@/api/hiring';
import { stages, money } from '@/utils/hiring';
import { questions, type Application } from '@/types/applications';
import { criteria, defaultWeights, weightsSchema, type ApplicationScore } from '@/types/scoring';
import { CandidateResumeResponseSchema } from '@/types/candidateResume';
import type { Vacancy } from '@/types/vacancies';
import Modal from '@/ui/Modal/Modal';
import styles from './Hiring.module.css';
import ui from './Ranking.module.css';

const headings = {
  applications: 'Входящие отклики',
  candidates: 'Рейтинг кандидатов',
  analytics: 'Аналитика найма',
};
type View = keyof typeof headings;
const icons = [BriefcaseBusiness, CodeXml, MessagesSquare];
const notes = [
  'Стаж относительно требований вакансии',
  'Доля обязательных навыков в резюме',
  'Доля вопросов с непустым ответом',
];
function Badge({ value }: { value: number }) {
  return (
    <b className={value >= 7.5 ? ui.good : value >= 5 ? ui.mid : ui.low}>{value.toFixed(1)}</b>
  );
}
function Identity({ item }: { item: Application }) {
  return (
    <span className={ui.identity}>
      <span className={ui.avatar} data-tone={item.id % 4}>
        {item.candidateName
          .split(' ')
          .map((part) => part[0])
          .slice(0, 2)
          .join('')}
      </span>
      <span>
        {item.candidateName}
        <small>{String(item.resumeSnapshot.title)}</small>
      </span>
    </span>
  );
}
function Dossier({
  item,
  score,
  back,
}: {
  item: Application;
  score?: ApplicationScore;
  back: () => void;
}) {
  const resume = CandidateResumeResponseSchema.parse(item.resumeSnapshot);
  const [change, state] = useChangeStatusMutation();
  const [answers, setAnswers] = useState(false);
  return (
    <>
      <button className={ui.link} onClick={back}>
        <ArrowLeft size={16} />К списку
      </button>
      <div className={styles.row}>
        <h2>
          <Identity item={item} />
        </h2>
        <label>
          Этап подбора{' '}
          <select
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
        </label>
      </div>
      {state.isError && <span role="alert">Не удалось изменить этап</span>}
      <div className={ui.split}>
        <div className={styles.stack}>
          {score && (
            <section className={styles.card}>
              <div className={styles.row}>
                <h3>Итоговая оценка</h3>
                <span>{score.verdict}</span>
              </div>
              <strong>
                <Badge value={score.score / 10} /> / 10
              </strong>
              <progress value={score.score} max={100} />
            </section>
          )}
          <div className={ui.tabs}>
            <button aria-pressed={!answers} onClick={() => setAnswers(false)}>
              Обзор оценки
            </button>
            <button aria-pressed={answers} onClick={() => setAnswers(true)}>
              Ответы кандидата
            </button>
          </div>
          {answers ? (
            <section className={styles.card}>
              {questions.map((q, i) => (
                <div key={q}>
                  <h3>{q}</h3>
                  <p>{item.answers[i] || 'Без ответа'}</p>
                </div>
              ))}
            </section>
          ) : score ? (
            <section className={styles.card}>
              {criteria.map((criterion, i) => {
                const Icon = icons[i];
                return (
                  <div className={ui.factor} key={criterion}>
                    <Icon />
                    <div>
                      <b>
                        {criterion} · {score.weights[i]}%
                      </b>
                      <small>{notes[i]}</small>
                    </div>
                    <Badge value={score.points[i]} />
                  </div>
                );
              })}
              <h3>Обоснование оценки</h3>
              {[...score.xaiPositiveFactors, ...score.xaiNegativeFactors].map((text) => (
                <p key={text}>{text}</p>
              ))}
              {!!score.skillsMatch.matched.length && (
                <p>
                  <CheckCircle2 size={15} /> Совпали навыки · {score.skillsMatch.matched.join(', ')}
                </p>
              )}
              {!!score.skillsMatch.missing.length && (
                <p>
                  <TriangleAlert size={15} /> Стоит уточнить ·{' '}
                  {score.skillsMatch.missing.join(', ')}
                </p>
              )}
            </section>
          ) : (
            <p>Оцените отклики в списке кандидатов.</p>
          )}
        </div>
        <aside className={styles.card}>
          <h3>Резюме кандидата</h3>
          <b>{item.candidateName}</b>
          <p>{item.candidateEmail}</p>
          <p>Опыт · {resume.experienceYears} г.</p>
          {resume.expectedSalary != null && <p>{money(resume.expectedSalary)}</p>}
          <h3>О себе</h3>
          <p>{resume.about || 'Не указано'}</p>
          <div className={ui.tags}>
            {resume.skills.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
          <h3>Образование</h3>
          <p>{resume.education || 'Не указано'}</p>
          <h3>Сопроводительное письмо</h3>
          <p>{item.coverLetter || 'Без письма'}</p>
        </aside>
      </div>
    </>
  );
}
function Weights({
  initial,
  save,
  close,
  busy,
  error,
}: {
  initial: number[];
  save: (weights: number[]) => void;
  close: () => void;
  busy: boolean;
  error: boolean;
}) {
  const [values, setValues] = useState(initial);
  const total = values.reduce((sum, n) => sum + n, 0);
  return (
    <Modal isOpen title="Критерии и веса" size="lg" onClose={close}>
      <div className={styles.stack}>
        {criteria.map((name, i) => {
          const Icon = icons[i];
          return (
            <label key={name} className={ui.factor}>
              <Icon />
              <span>
                {name}
                <small>{notes[i]}</small>
                <progress max={100} value={values[i]} />
              </span>
              <input
                aria-label={name}
                type="number"
                min={0}
                max={100}
                value={values[i]}
                onChange={(e) =>
                  setValues(values.map((v, j) => (i === j ? Number(e.target.value) : v)))
                }
              />
            </label>
          );
        })}
        <div className={styles.row}>
          <b>Сумма весов · {total} из 100%</b>
          <button className={ui.link} onClick={() => setValues(defaultWeights)}>
            Сбросить
          </button>
        </div>
        {error && <span role="alert">Не удалось пересчитать оценки</span>}
        <button
          className={styles.action}
          disabled={busy || !weightsSchema.safeParse(values).success}
          onClick={() => save(values)}
        >
          Пересчитать рейтинг
        </button>
      </div>
    </Modal>
  );
}
function Analytics({ items, scores }: { items: Application[]; scores: ApplicationScore[] }) {
  const count = scores.filter((s) => s.score >= 75).length;
  return (
    <>
      <div className={styles.grid}>
        {[
          ['Отклики', items.length],
          ['Оценены', scores.length],
          ['В шорт-листе', count],
          [
            'Средний балл',
            scores.length
              ? (scores.reduce((sum, s) => sum + s.score, 0) / scores.length / 10).toFixed(1)
              : '—',
          ],
        ].map(([title, value]) => (
          <div key={title} className={styles.card}>
            <p>{title}</p>
            <strong>{value}</strong>
          </div>
        ))}
      </div>
      <div className={ui.split}>
        <section className={styles.card}>
          <h2>Этапы подбора</h2>
          {Object.entries(stages).map(([key, title]) => {
            const n = items.filter((a) => a.status === key).length;
            return (
              <div key={key}>
                <div className={styles.row}>
                  {title}
                  <b>{n}</b>
                </div>
                <progress value={n} max={items.length} />
              </div>
            );
          })}
        </section>
        <section className={styles.card}>
          <h2>Распределение оценок</h2>
          {[0, 2, 4, 6, 8].map((start) => {
            const n = scores.filter(
              (s) => s.score >= start * 10 && (start === 8 || s.score < (start + 2) * 10),
            ).length;
            return (
              <div key={start}>
                <div className={styles.row}>
                  {start}–{start + 2}
                  <b>{n}</b>
                </div>
                <progress value={n} max={scores.length || 1} />
              </div>
            );
          })}
        </section>
      </div>
    </>
  );
}
function Results({ id, view }: { id: string; view: View }) {
  const { currentData: items, isError } = useApplicationsQuery(id, {
    refetchOnMountOrArgChange: true,
  });
  const { data: config } = useGetConfigQuery();
  const enabled = config?.features.aiScoring;
  const scores = useScoresQuery(id, { skip: !enabled, refetchOnMountOrArgChange: true });
  const [rank, state] = useRankMutation();
  const [filter, setFilter] = useState('');
  const [search, setSearch] = useState('');
  const [short, setShort] = useState(false);
  const [active, select] = useState<number>();
  const listOffset = useRef(0);
  function openCandidate(id: number) {
    listOffset.current = window.scrollY;
    select(id);
    window.scrollTo(0, 0);
  }
  function returnToList() {
    select(undefined);
    requestAnimationFrame(() => window.scrollTo(0, listOffset.current));
  }
  const [settings, configure] = useState(false);
  if (!items) return <p>{isError ? 'Ошибка загрузки откликов' : 'Загрузка…'}</p>;
  if (!items.length)
    return <section className={styles.card}>На эту вакансию пока нет откликов.</section>;
  const results = scores.currentData ?? [];
  const weights = results[0]?.weights ?? defaultWeights;
  const byId = new Map(results.map((s) => [s.applicationId, s]));
  const current = items.find((a) => a.id === active);
  if (current) return <Dossier item={current} score={byId.get(current.id)} back={returnToList} />;
  const visible = items.filter(
    (a) =>
      (!short || (byId.get(a.id)?.score ?? 0) >= 75) &&
      (!filter || a.status === filter) &&
      [a.candidateName, a.candidateEmail, String(a.resumeSnapshot.skills)]
        .join(' ')
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  if (view === 'candidates')
    visible.sort((a, b) => (byId.get(b.id)?.score ?? -1) - (byId.get(a.id)?.score ?? -1));
  const calculate = async (values: number[]) => {
    const result = await rank({ id, weights: values });
    if (!result.error) {
      configure(false);
      setShort(false);
    }
  };
  return (
    <>
      <div className={styles.row}>
        <h1>{headings[view]}</h1>
        {enabled && view !== 'analytics' && (
          <div className={ui.tools}>
            <button className={styles.secondary} onClick={() => configure(true)}>
              <SlidersHorizontal size={16} />
              Критерии и веса
            </button>
            <button
              className={styles.action}
              disabled={state.isLoading || scores.isFetching}
              onClick={() => calculate(weights)}
            >
              <Sparkles size={16} />
              Оценить отклики
            </button>
          </div>
        )}
      </div>
      {(state.isError || scores.isError) && <span role="alert">Не удалось получить оценки</span>}
      {settings && (
        <Weights
          initial={weights}
          busy={state.isLoading}
          error={state.isError}
          save={calculate}
          close={() => configure(false)}
        />
      )}
      {view === 'analytics' ? (
        <Analytics items={items} scores={results} />
      ) : (
        <>
          <div className={ui.tabs}>
            <button aria-pressed={!short} onClick={() => setShort(false)}>
              Все кандидаты · {items.length}
            </button>
            {enabled && (
              <button aria-pressed={short} onClick={() => setShort(true)}>
                Шорт-лист · {results.filter((s) => s.score >= 75).length}
              </button>
            )}
          </div>
          <div className={ui.tools}>
            <label className={ui.search}>
              <Search size={17} />
              <input
                aria-label="Поиск кандидатов"
                type="search"
                placeholder="Имя, почта или навык"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
            <select
              aria-label="Этап подбора"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="">Все этапы</option>
              {Object.entries(stages).map(([key, title]) => (
                <option key={key} value={key}>
                  {title}
                </option>
              ))}
            </select>
          </div>
          <div className={ui.sheet}>
            <table>
              <thead>
                <tr>
                  <th>№</th>
                  <th>Кандидат</th>
                  {enabled &&
                    criteria.map((c, i) => (
                      <th key={c}>
                        {c}
                        <small>Вес {weights[i]}%</small>
                      </th>
                    ))}
                  <th>Этап подбора</th>
                  {enabled && (
                    <th>
                      Итог<small>из 10</small>
                    </th>
                  )}
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.map((item, index) => {
                  const score = byId.get(item.id);
                  return (
                    <tr key={item.id} onClick={() => openCandidate(item.id)}>
                      <td>{index + 1}</td>
                      <td>
                        <button className={ui.link}>
                          <Identity item={item} />
                        </button>
                      </td>
                      {enabled &&
                        criteria.map((c, i) => (
                          <td key={c}>{score ? <Badge value={score.points[i]} /> : '—'}</td>
                        ))}
                      <td>
                        <span className={styles.badge}>{stages[item.status]}</span>
                      </td>
                      {enabled && (
                        <td>
                          <b className={ui.total}>{score ? (score.score / 10).toFixed(1) : '—'}</b>
                        </td>
                      )}
                      <td>
                        <ChevronRight size={16} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {!visible.length && <p>Совпадений нет</p>}
          {enabled && (
            <p>
              Демо-оценка по резюме и заполненности анкеты. В шорт-лист попадают кандидаты с баллом
              от 7,5.
            </p>
          )}
        </>
      )}
    </>
  );
}
function Sidebar({ vacancy }: { vacancy: Vacancy }) {
  const query = '?vacancy=' + vacancy.id;
  return (
    <aside className={ui.sidebar}>
      <Link to="/recruiter/vacancies">
        <ArrowLeft size={16} />
        Мои вакансии
      </Link>
      <h3>{vacancy.title}</h3>
      <small>{vacancy.company}</small>
      <span className={styles.badge}>{vacancy.status === 'ACTIVE' ? 'Активна' : 'В архиве'}</span>
      <nav>
        {[
          { path: 'candidates', title: 'Кандидаты', Icon: Users },
          { path: 'applications', title: 'Отклики', Icon: Inbox },
          { path: 'analytic', title: 'Аналитика', Icon: ChartColumn },
        ].map(({ path, title, Icon }) => (
          <NavLink key={path} to={'/recruiter/' + path + query}>
            <Icon size={17} />
            {title}
          </NavLink>
        ))}
      </nav>
      <h4>Требования</h4>
      <p>Опыт от {vacancy.requiredExperienceInYears} г.</p>
      <div className={ui.tags}>
        {vacancy.requiredSkills.map((s) => (
          <span key={s}>{s}</span>
        ))}
      </div>
    </aside>
  );
}
export default function RecruiterWorkspace({ view }: { view: View }) {
  const [params, setParams] = useSearchParams();
  const { data: user } = useGetMeQuery();
  const { data, isError } = useGetVacanciesQuery({});
  const vacancies = data?.filter((v) => v.creatorId === String(user?.id));
  const selected = vacancies?.find((v) => v.id === params.get('vacancy')) ?? vacancies?.[0];
  if (!selected)
    return (
      <div className={styles.page}>
        {!vacancies ? (
          isError ? (
            'Ошибка загрузки'
          ) : (
            'Загрузка…'
          )
        ) : (
          <Link to="/recruiter/vacancies">Создать первую вакансию →</Link>
        )}
      </div>
    );
  return (
    <div className={ui.shell}>
      <Sidebar vacancy={selected} />
      <section className={styles.page}>
        <select
          className={ui.picker}
          aria-label="Вакансия"
          value={selected.id}
          onChange={(event) => setParams({ vacancy: event.target.value })}
        >
          {vacancies?.map((v) => (
            <option key={v.id} value={v.id}>
              {v.title} · {v.company} #{v.id}
            </option>
          ))}
        </select>
        <Results key={selected.id + view} id={selected.id} view={view} />
      </section>
    </div>
  );
}
