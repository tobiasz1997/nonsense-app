export type WeatherView =
	| 'today'
	| 'tomorrow'
	| 'dayAfterTomorrow'
	| 'mountainsToday'
	| 'weekend'
	| 'nextWeekend';

export type WeatherCondition = keyof typeof WEATHER_CODES;

const WEATHER_CODES = {
	clear: [0, 1],
	partlyCloudy: [2],
	cloudy: [3],
	fog: [45, 48],
	drizzle: [51, 53, 55],
	freezingRain: [56, 57, 66, 67],
	rain: [61, 63, 65],
	snow: [71, 73, 75, 77, 85, 86],
	showers: [80, 81, 82],
	thunderstorm: [95, 96, 97, 99],
	unknown: []
};

const WEATHER_CONDITIONS = new Map<number, WeatherCondition>();

for (const condition of Object.keys(WEATHER_CODES) as WeatherCondition[]) {
	for (const code of WEATHER_CODES[condition]) {
		WEATHER_CONDITIONS.set(code, condition);
	}
}

export const getWeatherDate = () =>
	new Intl.DateTimeFormat('en-CA', {
		timeZone: 'Europe/Warsaw',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit'
	}).format(new Date());

export const addWeatherDays = (date: string, days: number) => {
	const result = new Date(`${date}T12:00:00Z`);
	result.setUTCDate(result.getUTCDate() + days);
	return result.toISOString().slice(0, 10);
};

export const getWeatherCondition = (code: number | null): WeatherCondition =>
	code === null ? 'unknown' : (WEATHER_CONDITIONS.get(code) ?? 'unknown');

export const getWeatherDates = (date: string, view: WeatherView): string[] => {
	if (view === 'tomorrow') {
		return [addWeatherDays(date, 1)];
	}
	if (view === 'dayAfterTomorrow') {
		return [addWeatherDays(date, 2)];
	}
	if (view !== 'weekend' && view !== 'nextWeekend') {
		return [date];
	}
	const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
	// On Sunday the current weekend started yesterday, not six days from now.
	const saturday = addWeatherDays(
		date,
		weekday === 0 ? -1 : (6 - weekday + 7) % 7
	);
	if (view === 'nextWeekend') {
		return [addWeatherDays(saturday, 7), addWeatherDays(saturday, 8)];
	}
	return weekday === 0 ? [date] : [saturday, addWeatherDays(saturday, 1)];
};
