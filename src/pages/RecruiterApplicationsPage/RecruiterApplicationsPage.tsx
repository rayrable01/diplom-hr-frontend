import RecruiterTemplate from '@/layout/RecruiterTemplate/RecruiterTemplate';
import CandidatesTemplate from '@/layout/CandidatesTemplate/CandidatesTemplate';

const RecruiterApplicationsPage = () => (
  <RecruiterTemplate>
    {(results) => <CandidatesTemplate results={results} title="Входящие отклики" />}
  </RecruiterTemplate>
);

export default RecruiterApplicationsPage;
