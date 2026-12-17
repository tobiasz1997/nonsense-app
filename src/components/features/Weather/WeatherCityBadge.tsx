import type { WeatherDay } from '@api/weather.api';
import { getWeatherCondition } from '@components/features/Weather/weatherHelpers';
import WeatherIcon from '@components/features/Weather/WeatherIcon';
import { useFormatter, useTranslations } from 'next-intl';

type Props = {
	cityName: string;
	day: WeatherDay;
};

const WeatherCityBadge = ({ cityName, day }: Props) => {
	const t = useTranslations('weather');
	const format = useFormatter();
	const condition = t(`conditions.${getWeatherCondition(day.code)}`);

	const formatValue = (value: number | null, unit: string) =>
		value === null
			? t('unavailable')
			: `${format.number(value, { maximumFractionDigits: 1 })}${unit}`;

	return (
		<div className="flex w-24 flex-col items-center rounded-lg border border-green-dark/20 bg-pistachio/95 p-1 text-green-dark shadow-md dark:border-pistachio/20 dark:bg-zinc-800/95 dark:text-pistachio">
			<span className="w-full truncate text-center text-[10px] font-bold">
				{cityName}
			</span>
			<div className="flex items-center justify-center gap-1" title={condition}>
				<WeatherIcon code={day.code} />
				<span className="text-[11px] font-bold tabular-nums">
					{formatValue(day.maximum, '°')}
				</span>
				<span className="text-[10px] tabular-nums">
					{formatValue(day.minimum, '°')}
				</span>
			</div>
		</div>
	);
};

export default WeatherCityBadge;
