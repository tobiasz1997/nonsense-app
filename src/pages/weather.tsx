import type { WeatherView } from '@components/features/Weather/weatherHelpers';
import type { AppPage } from '@interfaces/appPage';
import { useWeatherForecast } from '@api/weather.api';
import { WEATHER_PROFILES } from '@components/features/Weather/weatherCities.const';
import { getWeatherDates } from '@components/features/Weather/weatherHelpers';
import { Button, ButtonGroup } from '@components/ui/Buttons';
import CustomBox from '@components/ui/CustomBox';
import Header from '@components/ui/Header';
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

const WEATHER_GROUPS = [
	{ label: 'cityForecast', views: ['today', 'tomorrow', 'dayAfterTomorrow'] },
	{
		label: 'mountainForecast',
		views: ['mountainsToday', 'weekend', 'nextWeekend']
	}
] as const satisfies readonly {
	label: string;
	views: readonly WeatherView[];
}[];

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
			<Header title={t('title')} />
			<div className="space-y-2">
				{WEATHER_GROUPS.map(({ label, views }) => (
					<ButtonGroup<WeatherView>
						key={label}
						fullWidth
						size="small"
						aria-label={t(label)}
						value={selectedView}
						onChange={setSelectedView}
						items={views.map((value) => ({ value, label: t(value) }))}
					/>
				))}
			</div>
			<CustomBox
				className="space-y-3 text-green-dark max-sm:p-3 dark:bg-zinc-800! dark:text-pistachio"
				header={
					<Header
						as="h3"
						className="first-letter:uppercase"
						title={
							<span aria-live="polite">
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
							</span>
						}
					/>
				}
			>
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
			</CustomBox>
		</div>
	);
};

WeatherPage.layoutType = 'full';
export default WeatherPage;
