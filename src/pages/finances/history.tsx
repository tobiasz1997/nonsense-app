import type { AppPage } from '@interfaces/appPage';
import FinancePage from '@components/features/Finances/FinancePage';

const FinanceHistoryPage: AppPage = () => <FinancePage section="history" />;

FinanceHistoryPage.layoutType = 'full';
export default FinanceHistoryPage;
