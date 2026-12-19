import type { FC } from 'react';
import { useChangeStatusMutation } from '@/api/applications';
import { changeStatusRequest, type Application } from '@/types/applications';
import { stages } from '@/utils/hiring';
import controls from '@/ui/shared/controls.module.css';

interface ApplicationStatusSelectProps {
  application: Application;
}

export const ApplicationStatusSelect: FC<ApplicationStatusSelectProps> = ({ application }) => {
  const [changeStatus, { isLoading, isError }] = useChangeStatusMutation();

  const handleChange = (value: string) => {
    const { status } = changeStatusRequest.parse({ status: value });
    changeStatus({ id: application.id, status });
  };

  return (
    <label>
      Этап подбора{' '}
      <select
        className={controls.control}
        disabled={isLoading}
        value={application.status}
        onChange={(event) => handleChange(event.target.value)}
      >
        {Object.entries(stages).map(([key, title]) => (
          <option key={key} value={key}>
            {title}
          </option>
        ))}
      </select>
      {isError && <span role="alert">Не удалось изменить этап</span>}
    </label>
  );
};

export default ApplicationStatusSelect;
