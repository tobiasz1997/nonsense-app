import type { AppPage } from '@interfaces/appPage';
import CustomBox from '@components/ui/CustomBox';
import Header from '@components/ui/Header';
import { useTranslations } from 'next-intl';

const CONTACT_EMAIL = 'grzegorz.tobiasz97@gmail.com';
const sections = [
	'data',
	'storage',
	'external',
	'retention',
	'rights'
] as const;

const PrivacyPage: AppPage = () => {
	const t = useTranslations('privacy');

	return (
		<div className="na-p-page space-y-5 text-green-dark dark:text-pistachio">
			<Header title={t('title')} />
			<CustomBox className="space-y-6 dark:bg-zinc-800!">
				<p>{t('intro')}</p>
				<section className="space-y-2">
					<Header as="h2" title={t('controller.title')} />
					<p>{t('controller.content')}</p>
					<p>
						{t('contact')}{' '}
						<a
							className="wrap-anywhere underline"
							href={`mailto:${CONTACT_EMAIL}`}
						>
							{CONTACT_EMAIL}
						</a>
					</p>
				</section>
				{sections.map((key) => (
					<section key={key} className="space-y-2">
						<Header as="h2" title={t(`${key}.title`)} />
						<p className="whitespace-pre-line">{t(`${key}.content`)}</p>
					</section>
				))}
				<p>
					<a
						className="underline"
						href="https://uodo.gov.pl/"
						target="_blank"
						rel="noopener noreferrer"
					>
						{t('authority')}
					</a>
				</p>
			</CustomBox>
		</div>
	);
};

PrivacyPage.layoutType = 'full';
export default PrivacyPage;
