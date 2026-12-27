import { useState } from 'react';
import { useDecideMutation } from '@/api/applications';
import { stages, type Stage, type Application } from '@/types/applications';
import type { Results } from '@/types/scoring';
import { date } from '@/utils/display';
import { ApplicationMaterials } from '@/components/ApplicationMaterials/ApplicationMaterials';
import { Modal } from '@/ui/Modal/Modal';
import ui from '@/ui/Workspace/Workspace.module.css';
import { ScoreTable } from './ScoreTable';

const decisions: Record<Stage, string> = {
  ...stages,
  interview: 'Пригласить на интервью',
  deferred: 'Отложить',
  rejected: 'Отказать',
};

interface Props {
  isOpen: boolean;
  item: Application;
  results?: Results;
  close: () => void;
  evaluate?: () => void;
  unavailable: boolean;
}

export const CandidateCard = ({ isOpen, item, results, close, evaluate, unavailable }: Props) => {
  const [saveDecision, decisionState] = useDecideMutation();

  const [status, setStatus] = useState<Stage>(item.status);

  const handleSaveDecision = async () => {
    if ('data' in (await saveDecision({ id: item.id, vacancyId: item.vacancyId, status }))) close();
  };

  return (
    <Modal isOpen={isOpen} title={item.candidateName} onClose={close} size="lg">
      <div className={ui.stack}>
        <div className={ui.row}>
          <span className={ui.muted}>
            Отклик № {item.id} · {date(item.createdAt)}
          </span>
          <span className={ui.badge}>{stages[item.status]}</span>
        </div>

        <div className={ui.row}>
          <span>{item.candidateEmail}</span>
          {evaluate ? (
            <button className={ui.primary} onClick={evaluate}>
              Оценить кандидата
            </button>
          ) : null}
        </div>

        {results?.batch ? <ScoreTable title="Оценка в рейтинге" value={results.batch} /> : null}
        {results?.individual ? (
          <ScoreTable title="Индивидуальная оценка" value={results.individual} />
        ) : null}
        {!results?.batch && !results?.individual ? (
          <span className={ui.muted}>{unavailable ? 'Оценка недоступна' : 'Без оценки'}</span>
        ) : null}
        <ApplicationMaterials item={item} />
        <div className={ui.notice}>
          <div className={ui.list}>
            <strong>Решение рекрутера</strong>
            <select
              aria-label="Решение рекрутера"
              className={ui.input}
              value={status}
              onChange={(event) => setStatus(event.target.value as Stage)}
            >
              {Object.entries(decisions).map(([key, title]) => (
                <option key={key} value={key}>
                  {title}
                </option>
              ))}
            </select>
            <button
              className={ui.primary}
              disabled={decisionState.isLoading || status === item.status}
              onClick={handleSaveDecision}
            >
              Сохранить решение
            </button>
            {decisionState.isError ? <span role="alert">Не удалось сохранить решение</span> : null}
          </div>
        </div>
      </div>
    </Modal>
  );
};
