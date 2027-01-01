import {
	NbpRateCode,
	useGetCurrencyRates,
	useGetGoldRates
} from '@api/nbp.api';
import CurrencyRateCard from '@components/features/CurrencyRates/CurrencyRateCard/CurrencyRateCard';
import { getCurrencySummary } from '@components/features/CurrencyRates/currencyRatesHelpers';
import CustomBox from '@components/ui/CustomBox';
import Header from '@components/ui/Header';
import Loader from '@components/ui/Loader';
import { useTranslations } from 'next-intl';

const CURRENCIES: NbpRateCode[] = ['EUR', 'GBP', 'USD', 'CZK', 'GOLD'];

const CurrencyRates = () => {
	const t = useTranslations('currencyRates');
	const { data, error } = useGetCurrencyRates();
	const gold = useGetGoldRates();

	return (
		<section className="w-full space-y-4" aria-label={t('title')}>
			<Header as="h2" title={t('title')} />
			{error && data && <p role="alert">{t('currencyRefreshError')}</p>}
			{gold.error && gold.data && <p role="alert">{t('goldRefreshError')}</p>}
			<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
				{CURRENCIES.map((code) => {
					const cardClassName = code === 'GOLD' ? 'md:col-span-2' : undefined;
					const sourceData = code === 'GOLD' ? gold.data : data;
					const sourceError = code === 'GOLD' ? gold.error : error;
					const summary = sourceData
						? getCurrencySummary(sourceData, code)
						: undefined;
					if (!summary) {
						return (
							<CustomBox
								key={code}
								className={`flex min-h-48 flex-col gap-3 rounded-2xl! text-green-dark dark:text-pistachio ${cardClassName ?? ''}`}
								header={
									<Header
										as="h3"
										title={
											<>
												{t(code)}
												{code !== 'GOLD' && <> · {code}</>}
											</>
										}
									/>
								}
							>
								<div className="flex flex-1 items-center justify-center text-center">
									{sourceError ? (
										<p role="alert">{t('loadRateError', { name: t(code) })}</p>
									) : sourceData ? (
										<p>{t('noRate', { name: t(code) })}</p>
									) : (
										<div
											aria-live="polite"
											className="flex w-full items-center justify-center"
										>
											<p className="sr-only">
												{t('loadingRate', { name: t(code) })}
											</p>
											<Loader />
										</div>
									)}
								</div>
							</CustomBox>
						);
					}
					return (
						<CurrencyRateCard
							key={code}
							code={code}
							summary={summary}
							className={cardClassName}
						/>
					);
				})}
			</div>
			<p className="text-sm text-green-dark dark:text-pistachio">
				{t('source')}{' '}
				<a
					href="https://nbp.pl"
					target="_blank"
					rel="noopener noreferrer"
					className="rounded underline focus-visible:outline-2 focus-visible:outline-offset-4"
				>
					{t('nbp')}
				</a>
			</p>
		</section>
	);
};

export default CurrencyRates;
