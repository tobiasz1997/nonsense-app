import type { EconomicIndicator } from '@api/gus.api';
import { useFormatter, useTranslations } from 'next-intl';

export const useEconomicFormatter = (indicator: EconomicIndicator) => {
	const t = useTranslations('economicIndicators');
	const format = useFormatter();

	const formatPeriod = (date: string) => {
		const value = new Date(`${date}T12:00:00Z`);
		return indicator === 'inflation'
			? format.dateTime(value, {
					month: 'long',
					year: 'numeric',
					timeZone: 'UTC'
				})
			: t('quarter', {
					quarter: Math.floor(value.getUTCMonth() / 3) + 1,
					year: value.getUTCFullYear()
				});
	};
	const formatPercent = (value: number) =>
		format.number(value / 100, {
			style: 'percent',
			minimumFractionDigits: 1,
			maximumFractionDigits: 1,
			signDisplay: 'exceptZero'
		});

	return { formatPeriod, formatPercent };
};
