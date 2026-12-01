import type { AppPage } from '@interfaces/appPage';
import Loader from '@components/ui/Loader';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';

const WeatherMap = dynamic(
	() => import('@components/features/Weather/WeatherMap'),
	{
		ssr: false,
		loading: () => (
			<div className="flex h-[60dvh] min-h-80 items-center justify-center">
				<Loader />
			</div>
		)
	}
);

const WeatherPage: AppPage = () => {
	const t = useTranslations('weather');

	return (
		<div className="na-p-page space-y-5">
			<h1 className="na-title">{t('title')}</h1>
			<section className="space-y-3 rounded-xl bg-pistachio p-3 text-green-dark shadow-xl dark:bg-zinc-800 dark:text-pistachio sm:p-5">
				<p>{t('description')}</p>
				<WeatherMap />
			</section>
		</div>
	);
};

WeatherPage.layoutType = 'full';
export default WeatherPage;
