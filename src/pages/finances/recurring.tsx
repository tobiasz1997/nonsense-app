import type { AppPage } from '@interfaces/appPage';
import FinancePage from '@components/features/Finances/FinancePage';

const FinanceRecurringPage: AppPage = () => <FinancePage section="recurring" />;

FinanceRecurringPage.layoutType = 'full';
export default FinanceRecurringPage;
