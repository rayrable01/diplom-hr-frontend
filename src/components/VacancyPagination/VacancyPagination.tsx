import { changePageAndScrollToTop, getPagination } from '@/utils/pagination';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ui from '@/ui/Workspace/Workspace.module.css';
import styles from './VacancyPagination.module.css';

interface Props {
  page: number;
  total: number;
  size: number;
  onPageChange: (pageNumber: number) => void;
}

export const VacancyPagination = ({ page, total, size, onPageChange }: Props) => {
  const { currentPage, pageCount, startIndex, endIndex } = getPagination(page, total, size);

  if (pageCount <= 1) return null;

  return (
    <nav className={ui.row} aria-label="Страницы">
      <span className={ui.muted}>
        {startIndex + 1}–{endIndex} из {total}
      </span>
      <div className={ui.actions}>
        <button
          className={ui.secondary}
          aria-label="Назад"
          disabled={currentPage <= 1}
          onClick={() => changePageAndScrollToTop(currentPage - 1, onPageChange)}
        >
          <ChevronLeft size={17} />
        </button>
        <div className={styles.pages}>
          <select
            className={ui.input}
            aria-label="Страница"
            value={currentPage}
            onChange={(event) => changePageAndScrollToTop(Number(event.target.value), onPageChange)}
          >
            {Array.from({ length: pageCount }, (_, index) => (
              <option key={index} value={index + 1}>
                {index + 1} из {pageCount}
              </option>
            ))}
          </select>
        </div>
        <button
          className={ui.secondary}
          aria-label="Вперёд"
          disabled={currentPage >= pageCount}
          onClick={() => changePageAndScrollToTop(currentPage + 1, onPageChange)}
        >
          <ChevronRight size={17} />
        </button>
      </div>
    </nav>
  );
};
