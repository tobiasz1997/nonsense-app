import type { AppPage } from '@interfaces/appPage';
import FinancePage from '@components/features/Finances/FinancePage';

const FinanceAddPage: AppPage = () => <FinancePage section="add" />;

FinanceAddPage.layoutType = 'full';
export default FinanceAddPage;
