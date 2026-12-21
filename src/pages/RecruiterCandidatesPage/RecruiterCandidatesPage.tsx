import RecruiterTemplate from '@/layout/RecruiterTemplate/RecruiterTemplate';
import CandidatesTemplate from '@/layout/CandidatesTemplate/CandidatesTemplate';

const RecruiterCandidatesPage = () => (
  <RecruiterTemplate>
    {(results) => <CandidatesTemplate results={results} title="Рейтинг кандидатов" ranked />}
  </RecruiterTemplate>
);

export default RecruiterCandidatesPage;
