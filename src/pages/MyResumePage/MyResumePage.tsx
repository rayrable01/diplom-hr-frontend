import { useState } from 'react';
import { useGetResumeQuery } from '@/api/applications';
import { ResumeEditor } from '@/components/ResumeEditor/ResumeEditor';
import { ResumeViewCard } from '@/components/ResumeViewCard/ResumeViewCard';
import { Container } from '@/ui/Container/Container';
import { QueryState } from '@/ui/Workspace/QueryState';
import ui from '@/ui/Workspace/Workspace.module.css';

export const MyResumePage = () => {
  const { data, isLoading, isError, refetch } = useGetResumeQuery();

  const [editing, setEditing] = useState(false);

  return (
    <Container size="md" className={ui.page}>
      <div className={ui.row}>
        <h1>Моё резюме</h1>
        {data && !editing ? (
          <button className={ui.secondary} onClick={() => setEditing(true)}>
            Редактировать
          </button>
        ) : null}
      </div>

      {isError || isLoading ? (
        <QueryState retry={isError ? refetch : undefined} />
      ) : (
        <div className={ui.panel}>
          {!data || editing ? (
            <ResumeEditor resume={data} close={() => setEditing(false)} />
          ) : (
            <ResumeViewCard resume={data} />
          )}
        </div>
      )}
    </Container>
  );
};
