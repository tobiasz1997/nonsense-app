import EconomicIndicatorCard from '@components/features/EconomicIndicators/EconomicIndicatorCard';
import Header from '@components/ui/Header';
import { useTranslations } from 'next-intl';

const EconomicIndicators = () => {
	const t = useTranslations('economicIndicators');

	return (
		<section className="w-full space-y-4" aria-label={t('title')}>
			<Header as="h2" title={t('title')} />
			<div className="grid gap-4 md:grid-cols-2">
				<EconomicIndicatorCard indicator="inflation" />
				<EconomicIndicatorCard indicator="gdp" />
			</div>
			<p className="text-sm text-green-dark dark:text-pistachio">
				{t('source')}{' '}
				<a
					href="https://dbw.stat.gov.pl/"
					target="_blank"
					rel="noopener noreferrer"
					className="rounded underline focus-visible:outline-2 focus-visible:outline-offset-4"
				>
					{t('gus')}
				</a>
				{' · CC BY 4.0'}
			</p>
		</section>
	);
};

export default EconomicIndicators;
