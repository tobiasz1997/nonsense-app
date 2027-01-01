import type { WeatherCondition } from '@components/features/Weather/weatherHelpers';
import { getWeatherCondition } from '@components/features/Weather/weatherHelpers';
import {
	Bars3Icon,
	BoltIcon,
	CloudArrowDownIcon,
	CloudIcon,
	QuestionMarkCircleIcon,
	SunIcon
} from '@heroicons/react/24/outline';

type Props = { code: number | null };

const WEATHER_ICONS = {
	clear: SunIcon,
	partlyCloudy: CloudIcon,
	cloudy: CloudIcon,
	fog: Bars3Icon,
	drizzle: CloudArrowDownIcon,
	freezingRain: CloudArrowDownIcon,
	rain: CloudArrowDownIcon,
	snow: CloudIcon,
	showers: CloudArrowDownIcon,
	thunderstorm: BoltIcon,
	unknown: QuestionMarkCircleIcon
} satisfies Record<WeatherCondition, typeof SunIcon>;

const WeatherIcon = ({ code }: Props) => {
	const Icon = WEATHER_ICONS[getWeatherCondition(code)];

	return <Icon aria-hidden="true" className="h-5 w-5 shrink-0 text-orange" />;
};

export default WeatherIcon;
