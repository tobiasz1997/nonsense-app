import { getWeatherDate } from '@components/features/Weather/weatherHelpers';
import { fetcher } from '@utils/fetcher';
import { useEffect, useState } from 'react';
import useSWR from 'swr';

export type WeatherDay = {
	date: string;
	code: number | null;
	minimum: number | null;
	maximum: number | null;
	precipitation: number | null;
	precipitationProbability: number | null;
	wind: number | null;
};
export type WeatherForecast = {
	date: string;
	profile: WeatherProfile;
	updatedAt: string;
	cities: { id: string; days: WeatherDay[] }[];
};

const DATE_CHECK_INTERVAL = 60_000;

export const useWeatherForecast = (profile: WeatherProfile = 'cities') => {
	const [date, setDate] = useState(getWeatherDate);
	const forecast = useSWR<WeatherForecast, Error>(
		`/api/weather?date=${date}&profile=${profile}`,
		fetcher<WeatherForecast>,
		{
			refreshInterval: WEATHER_PROFILES[profile].cacheSeconds * 1000,
			dedupingInterval: 60_000,
			errorRetryCount: 2,
			errorRetryInterval: 60_000
		}
	);

	useEffect(() => {
		const timer = setInterval(
			() => setDate(getWeatherDate()),
			DATE_CHECK_INTERVAL
		);
		return () => clearInterval(timer);
	}, []);

	return { ...forecast, date };
};
import type { WeatherProfile } from '@components/features/Weather/weatherCities.const';
import { WEATHER_PROFILES } from '@components/features/Weather/weatherCities.const';
