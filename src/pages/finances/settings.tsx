import type { AppPage } from '@interfaces/appPage';
import FinancePage from '@components/features/Finances/FinancePage';

const FinanceSettingsPage: AppPage = () => <FinancePage section="settings" />;

FinanceSettingsPage.layoutType = 'full';
export default FinanceSettingsPage;
