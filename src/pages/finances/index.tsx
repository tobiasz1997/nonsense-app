import type { AppPage } from '@interfaces/appPage';
import FinancePage from '@components/features/Finances/FinancePage';

const FinanceSummaryPage: AppPage = () => <FinancePage section="summary" />;

FinanceSummaryPage.layoutType = 'full';
export default FinanceSummaryPage;
