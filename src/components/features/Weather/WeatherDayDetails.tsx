import type { WeatherDay } from '@api/weather.api';
import { getWeatherCondition } from '@components/features/Weather/weatherHelpers';
import WeatherIcon from '@components/features/Weather/WeatherIcon';
import Header from '@components/ui/Header';
import { useFormatter, useTranslations } from 'next-intl';

type Props = { day: WeatherDay };

const WeatherDayDetails = ({ day }: Props) => {
	const t = useTranslations('weather');
	const format = useFormatter();

	const formatValue = (value: number | null, unit: string) =>
		value === null
			? t('unavailable')
			: `${format.number(value, { maximumFractionDigits: 1 })}${unit}`;

	const weatherDetails = [
		['maximum', formatValue(day.maximum, ' °C')],
		['minimum', formatValue(day.minimum, ' °C')],
		['precipitation', formatValue(day.precipitation, ' mm')],
		[
			'precipitationProbability',
			formatValue(day.precipitationProbability, '%')
		],
		['wind', formatValue(day.wind, ' km/h')]
	];

	return (
		<section
			className="min-w-0 space-y-2 border-t border-green-dark/20 pt-2"
			aria-label={day.date}
		>
			<Header
				as="h3"
				title={
					<time dateTime={day.date}>
						{format.dateTime(new Date(`${day.date}T12:00:00Z`), {
							dateStyle: 'full',
							timeZone: 'Europe/Warsaw'
						})}
					</time>
				}
			/>
			<p className="my-0! flex items-center gap-2">
				<WeatherIcon code={day.code} />
				<span className="min-w-0">
					{t(`conditions.${getWeatherCondition(day.code)}`)}
				</span>
			</p>
			<dl className="space-y-1">
				{weatherDetails.map(([key, value]) => (
					<div
						key={key}
						className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-2"
					>
						<dt className="min-w-0">{t(key)}</dt>
						<dd className="shrink-0 whitespace-nowrap font-bold tabular-nums">
							{value}
						</dd>
					</div>
				))}
			</dl>
		</section>
	);
};

export default WeatherDayDetails;
