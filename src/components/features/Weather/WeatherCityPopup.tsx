import type { WeatherDay } from '@api/weather.api';
import WeatherDayDetails from '@components/features/Weather/WeatherDayDetails';
import Header from '@components/ui/Header';
import classNames from 'classnames';

type Props = {
	cityName: string;
	days: WeatherDay[];
};

const WeatherCityPopup = ({ cityName, days }: Props) => {
	const hasMultipleDays = days.length > 1;

	return (
		<div
			className={classNames(
				'max-h-[60dvh] space-y-2 overflow-x-hidden overflow-y-auto overscroll-contain text-xs text-green-dark sm:text-sm',
				hasMultipleDays
					? 'w-[calc(100vw-7rem)] max-w-lg'
					: 'w-64 max-w-[calc(100vw-7rem)]'
			)}
		>
			<Header as="h2" title={cityName} />
			<div
				className={classNames(
					'grid gap-3',
					hasMultipleDays ? 'grid-cols-2' : 'grid-cols-1'
				)}
			>
				{days.map((forecast) => (
					<WeatherDayDetails key={forecast.date} day={forecast} />
				))}
			</div>
		</div>
	);
};

export default WeatherCityPopup;
