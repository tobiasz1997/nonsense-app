import type { WeatherView } from '@components/features/Weather/weatherHelpers';
import type { AppPage } from '@interfaces/appPage';
import { useWeatherForecast } from '@api/weather.api';
import { WEATHER_PROFILES } from '@components/features/Weather/weatherCities.const';
import { getWeatherDates } from '@components/features/Weather/weatherHelpers';
import Button from '@components/ui/Button';
import Loader from '@components/ui/Loader';
import { useTranslations, useFormatter } from 'next-intl';
import dynamic from 'next/dynamic';
import { useState } from 'react';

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

const WEATHER_VIEWS: WeatherView[] = [
	'today',
	'tomorrow',
	'dayAfterTomorrow',
	'mountainsToday',
	'weekend',
	'nextWeekend'
];

const WeatherPage: AppPage = () => {
	const t = useTranslations('weather');
	const format = useFormatter();
	const [selectedView, setSelectedView] = useState<WeatherView>('today');
	const profile =
		selectedView === 'weekend' || selectedView === 'nextWeekend'
			? 'mountainsWeekend'
			: selectedView === 'mountainsToday'
				? 'mountainsToday'
				: 'cities';
	const { data, error, date, isLoading, mutate } = useWeatherForecast(profile);
	const selectedDates = getWeatherDates(date, selectedView);
	const selectedDate = selectedDates[0];
	const forecasts =
		data?.date === date && data.profile === profile ? data.cities : [];
	const cities = WEATHER_PROFILES[profile].cities;

	return (
		<div className="na-p-page space-y-5">
			<h1 className="na-title">{t('title')}</h1>
			<section className="space-y-3 rounded-xl bg-pistachio p-3 text-green-dark shadow-xl dark:bg-zinc-800 dark:text-pistachio sm:p-5">
				<fieldset
					className="grid grid-cols-3 gap-2"
					aria-label={t('selectDay')}
				>
					{WEATHER_VIEWS.map((key) => (
						<Button
							key={key}
							type="button"
							size="small"
							variant={selectedView === key ? 'primary' : 'secondary'}
							className="h-auto! min-h-9 whitespace-normal! py-2"
							aria-pressed={selectedView === key}
							onClick={() => setSelectedView(key)}
						>
							{t(key)}
						</Button>
					))}
				</fieldset>
				<p className="text-sm" aria-live="polite">
					{selectedDates.map((day, index) => (
						<span key={day}>
							{index > 0 && ' – '}
							<time dateTime={day}>
								{format.dateTime(new Date(`${day}T12:00:00Z`), {
									dateStyle: 'full',
									timeZone: 'Europe/Warsaw'
								})}
							</time>
						</span>
					))}
				</p>
				{isLoading && (
					<div
						className="flex items-center gap-3"
						aria-live="polite"
						aria-busy="true"
					>
						<Loader />
						<span>{t('loading')}</span>
					</div>
				)}
				{error && (
					<div className="flex flex-wrap items-center gap-3">
						<p role="alert">
							{t(forecasts.length ? 'refreshError' : 'forecastError')}
						</p>
						<Button
							type="button"
							size="small"
							className="max-w-max"
							onClick={() => mutate()}
						>
							{t('retry')}
						</Button>
					</div>
				)}
				<WeatherMap
					forecasts={forecasts}
					date={selectedDate}
					dates={selectedDates}
					cities={cities}
				/>
				{profile === 'mountainsWeekend' && (
					<p className="text-sm">
						{t('weekendMapHint', {
							day: format.dateTime(new Date(`${selectedDate}T12:00:00Z`), {
								weekday: 'long',
								timeZone: 'Europe/Warsaw'
							})
						})}
					</p>
				)}
				<p className="text-sm">
					{t('source')}{' '}
					<a
						href="https://open-meteo.com/"
						target="_blank"
						rel="noopener noreferrer"
						className="rounded underline focus-visible:outline-2 focus-visible:outline-offset-4"
					>
						Open-Meteo
					</a>
					{' · '}
					<a
						href="https://creativecommons.org/licenses/by/4.0/"
						target="_blank"
						rel="noopener noreferrer"
						className="rounded underline focus-visible:outline-2 focus-visible:outline-offset-4"
					>
						CC BY 4.0
					</a>
				</p>
			</section>
		</div>
	);
};

WeatherPage.layoutType = 'full';
export default WeatherPage;
