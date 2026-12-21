import RecruiterTemplate from '@/layout/RecruiterTemplate/RecruiterTemplate';
import AnalyticsTemplate from '@/layout/AnalyticsTemplate/AnalyticsTemplate';

const RecruiterAnalyticPage = () => (
  <RecruiterTemplate>{(results) => <AnalyticsTemplate results={results} />}</RecruiterTemplate>
);

export default RecruiterAnalyticPage;
