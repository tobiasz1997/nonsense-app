import type { WeatherDay, WeatherForecast } from '@api/weather.api';
import type { WeatherProfile } from '@components/features/Weather/weatherCities.const';
import type { NextApiRequest, NextApiResponse } from 'next';
import { WEATHER_PROFILES } from '@components/features/Weather/weatherCities.const';
import {
	addWeatherDays,
	getWeatherDate
} from '@components/features/Weather/weatherHelpers';
import { unstable_cache } from 'next/cache';

type JsonRecord = Record<string, unknown>;

const cachedForecasts = new Map<
	WeatherProfile,
	(date: string) => Promise<WeatherForecast>
>();
const pending = new Map<string, Promise<WeatherForecast>>();
const retryAfter = new Map<WeatherProfile, number>();

const getForecast = async (
	date: string,
	profile: WeatherProfile
): Promise<WeatherForecast> => {
	const configuration = WEATHER_PROFILES[profile];
	if (Date.now() < (retryAfter.get(profile) ?? 0)) {
		throw new Error('Weather retry cooldown');
	}
	try {
		const parameters = new URLSearchParams({
			latitude: configuration.cities.map((city) => city.latitude).join(','),
			longitude: configuration.cities.map((city) => city.longitude).join(','),
			daily:
				'weather_code,temperature_2m_min,temperature_2m_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max',
			timezone: 'Europe/Warsaw',
			start_date: date,
			end_date: addWeatherDays(date, configuration.days - 1),
			temperature_unit: 'celsius',
			wind_speed_unit: 'kmh',
			precipitation_unit: 'mm'
		});
		const response = await fetch(
			`https://api.open-meteo.com/v1/forecast?${parameters}`,
			{
				cache: 'no-store',
				signal: AbortSignal.timeout(20_000)
			}
		);
		if (!response.ok) {
			throw new Error(`Weather HTTP ${response.status}`);
		}
		const body: unknown = await response.json();
		if (!Array.isArray(body) || body.length !== configuration.cities.length) {
			throw new Error('Invalid weather locations');
		}
		const cities = configuration.cities.map((city, index) => {
			const location: unknown = body[index];
			if (
				!isRecord(location) ||
				!isRecord(location.daily) ||
				typeof location.latitude !== 'number' ||
				typeof location.longitude !== 'number' ||
				Math.abs(location.latitude - city.latitude) > 0.5 ||
				Math.abs(location.longitude - city.longitude) > 0.5
			) {
				throw new Error('Invalid weather location');
			}
			const daily = location.daily;
			const dates = daily.time;
			if (
				!Array.isArray(dates) ||
				dates.length !== configuration.days ||
				!dates.every((value, day) => value === addWeatherDays(date, day))
			) {
				throw new Error('Invalid forecast dates');
			}
			const days: WeatherDay[] = dates.map((day, dayIndex) => ({
				date: day,
				code: readValue(daily, 'weather_code', dayIndex, configuration.days),
				minimum: readValue(
					daily,
					'temperature_2m_min',
					dayIndex,
					configuration.days
				),
				maximum: readValue(
					daily,
					'temperature_2m_max',
					dayIndex,
					configuration.days
				),
				precipitation: readValue(
					daily,
					'precipitation_sum',
					dayIndex,
					configuration.days
				),
				precipitationProbability: readValue(
					daily,
					'precipitation_probability_max',
					dayIndex,
					configuration.days
				),
				wind: readValue(
					daily,
					'wind_speed_10m_max',
					dayIndex,
					configuration.days
				)
			}));
			return { id: city.id, days };
		});
		return { date, profile, updatedAt: new Date().toISOString(), cities };
	} catch (error) {
		retryAfter.set(profile, Date.now() + 60_000);
		throw error;
	}
};

const handler = async (
	req: NextApiRequest,
	res: NextApiResponse<WeatherForecast | { error: string }>
) => {
	if (req.method !== 'GET') {
		res.setHeader('Allow', 'GET');
		return res.status(405).json({ error: 'Method not allowed' });
	}
	const profile = req.query.profile ?? 'cities';
	if (
		profile !== 'cities' &&
		profile !== 'mountainsToday' &&
		profile !== 'mountainsWeekend'
	) {
		return res.status(400).json({ error: 'Unknown weather profile' });
	}
	const date = getWeatherDate();
	const requestKey = `${profile}:${date}`;
	try {
		let request = pending.get(requestKey);
		if (!request) {
			request = getCachedForecast(profile)(date);
			pending.set(requestKey, request);
		}
		const forecast = await request;
		// The cache key includes the Polish calendar date, preventing yesterday's data after midnight.
		res.setHeader('Cache-Control', 'no-cache');
		return res.status(200).json(forecast);
	} catch {
		res.setHeader('Cache-Control', 'no-store');
		res.setHeader('Retry-After', '60');
		return res.status(503).json({ error: 'Weather temporarily unavailable' });
	} finally {
		pending.delete(requestKey);
	}
};

export default handler;

const getCachedForecast = (profile: WeatherProfile) => {
	let cached = cachedForecasts.get(profile);
	if (!cached) {
		cached = unstable_cache(
			(date: string) => getForecast(date, profile),
			['poland-weather-v3', profile],
			{ revalidate: WEATHER_PROFILES[profile].cacheSeconds }
		);
		cachedForecasts.set(profile, cached);
	}
	return cached;
};

const isRecord = (value: unknown): value is JsonRecord =>
	typeof value === 'object' && value !== null;

const readValue = (
	daily: JsonRecord,
	key: string,
	index: number,
	expectedDays: number
): number | null => {
	const values = daily[key];
	if (!Array.isArray(values) || values.length !== expectedDays) {
		throw new Error('Invalid daily weather values');
	}
	const value: unknown = values[index];
	if (value === null) {
		return null;
	}
	if (typeof value !== 'number' || !Number.isFinite(value)) {
		throw new Error('Invalid weather value');
	}
	return value;
};
