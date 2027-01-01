import { useFormatter } from 'next-intl';

export const useSummaryFormat = () => {
	const format = useFormatter();
	const money = (value: number, signed = false) =>
		format.number(value / 100, {
			style: 'currency',
			currency: 'PLN',
			signDisplay: signed ? 'exceptZero' : 'auto'
		});
	const percent = (value: number | null, signed = false) =>
		value === null
			? '—'
			: format.number(value / 100, {
					style: 'percent',
					maximumFractionDigits: 2,
					signDisplay: signed ? 'exceptZero' : 'auto'
				});
	return { money, percent };
};
