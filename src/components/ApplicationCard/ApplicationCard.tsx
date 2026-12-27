import { type Application, stages } from '@/types/applications';
import { date } from '@/utils/display';
import { ApplicationMaterials } from '@/components/ApplicationMaterials/ApplicationMaterials';
import ui from '@/ui/Workspace/Workspace.module.css';

export const ApplicationCard = ({ item }: { item: Application }) => {
  return (
    <article className={ui.panel}>
      <div className={ui.stack}>
        <div className={ui.row}>
          <div>
            <h2>{item.vacancyTitle}</h2>
            <span className={ui.sub}>
              Отклик № {item.id} · {date(item.createdAt)}
            </span>
          </div>
          <span className={ui.badge}>{stages[item.status]}</span>
        </div>
        <details>
          <summary>Отправленные материалы</summary>
          <ApplicationMaterials item={item} />
        </details>
      </div>
    </article>
  );
};
