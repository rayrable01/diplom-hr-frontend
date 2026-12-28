import { useState } from 'react';
import { useGetResumeQuery } from '@/api/applications';
import { ResumeEditor } from '@/components/ResumeEditor/ResumeEditor';
import { ResumeViewCard } from '@/components/ResumeViewCard/ResumeViewCard';
import { Container } from '@/ui/Container/Container';
import { QueryState } from '@/ui/Workspace/QueryState';
import ui from '@/ui/Workspace/Workspace.module.css';

export const MyResumePage = () => {
  const { currentData: resume, isError, refetch } = useGetResumeQuery();

  const [editing, setEditing] = useState(false);

  return (
    <Container size="md" className={ui.page}>
      <div className={ui.row}>
        <h1>Моё резюме</h1>
        {resume && !editing ? (
          <button className={ui.secondary} onClick={() => setEditing(true)}>
            Редактировать
          </button>
        ) : null}
      </div>

      {isError || resume === undefined ? (
        <QueryState retry={isError ? refetch : undefined} />
      ) : (
        <div className={ui.panel}>
          {!resume || editing ? (
            <ResumeEditor resume={resume} close={() => setEditing(false)} />
          ) : (
            <ResumeViewCard resume={resume} />
          )}
        </div>
      )}
    </Container>
  );
};
