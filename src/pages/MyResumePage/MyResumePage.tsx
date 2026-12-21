import { useResumeQuery } from '@/api/resumes';
import AccountTemplate from '@/layout/AccountTemplate/AccountTemplate';
import ResumeForm from '@/components/ResumeForm/ResumeForm';
import Panel from '@/ui/Panel/Panel';

const MyResumePage = () => {
  const { data: resume, isError } = useResumeQuery();

  return (
    <AccountTemplate title="Моё резюме">
      <Panel as="div">
        {isError && 'Не удалось загрузить резюме'}
        {!isError && resume === undefined && 'Загрузка…'}
        {resume !== undefined && <ResumeForm resume={resume} />}
      </Panel>
    </AccountTemplate>
  );
};

export default MyResumePage;
