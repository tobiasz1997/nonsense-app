import Header from '@components/ui/Header';
import { AppPage } from '@interfaces/appPage';
import { useTranslations } from 'next-intl';

const NotesPage: AppPage = () => {
	const t = useTranslations('notes');

	return (
		<div className="na-p-page space-y-5">
			<Header title={t('title')} />
			<p>{t('empty')}</p>
		</div>
	);
};

export { requireAuth as getServerSideProps } from '@utils/auth';

NotesPage.layoutType = 'full';
export default NotesPage;
