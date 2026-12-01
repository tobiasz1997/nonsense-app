import { fetcher } from '@utils/fetcher';
import useSWR from 'swr';

export type EconomicIndicator = 'inflation' | 'gdp';
export type EconomicMode = 'previous' | 'year';
export type EconomicPoint = {
	date: string;
	previous: number | null;
	year: number | null;
};
export type EconomicHistory = {
	indicator: EconomicIndicator;
	points: EconomicPoint[];
};

const DAY = 24 * 60 * 60 * 1000;

export const useGetEconomicHistory = (indicator: EconomicIndicator) => {
	return useSWR<EconomicHistory, Error>(
		`/api/gus/${indicator === 'gdp' ? 'gdp' : 'inflation'}`,
		fetcher<EconomicHistory>,
		{
			refreshInterval: DAY,
			dedupingInterval: DAY,
			errorRetryCount: 2,
			errorRetryInterval: 60_000
		}
	);
};
