import type { WeatherForecast } from '@api/weather.api';
import type { WeatherCity } from '@components/features/Weather/weatherCities.const';
import type { LatLngExpression } from 'leaflet';
import type { Map as LeafletMap } from 'leaflet';
import WeatherCityMarker from '@components/features/Weather/WeatherCityMarker';
import { Control, map, tileLayer } from 'leaflet';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

type Props = {
	forecasts: WeatherForecast['cities'];
	date: string;
	dates: string[];
	cities: WeatherCity[];
};

const DEFAULT_CENTER: LatLngExpression = [50.5, 19.5];
const DEFAULT_ZOOM = 7;

const WeatherMap = ({ forecasts, date, dates, cities }: Props) => {
	const t = useTranslations('weather');
	const [hasTileError, setHasTileError] = useState(false);
	const [mapInstance, setMapInstance] = useState<LeafletMap | null>(null);
	const containerRef = useRef<HTMLElement>(null);

	useEffect(() => {
		const container = containerRef.current;
		if (!container) {
			return;
		}
		const instance = map(container, {
			minZoom: 3,
			maxZoom: 19,
			scrollWheelZoom: false,
			zoomControl: false
		});
		instance.setView(DEFAULT_CENTER, DEFAULT_ZOOM);
		new Control.Zoom({
			zoomInTitle: t('zoomIn'),
			zoomOutTitle: t('zoomOut')
		}).addTo(instance);
		const tiles = tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
			maxZoom: 19,
			attribution:
				'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
		});
		tiles.on('tileerror', () => setHasTileError(true));
		tiles.on('tileload', () => setHasTileError(false));
		tiles.addTo(instance);
		const observer = new ResizeObserver(() => instance.invalidateSize());
		observer.observe(container);
		setMapInstance(instance);

		return () => {
			observer.disconnect();
			tiles.off();
			instance.remove();
		};
	}, [t]);

	return (
		<div className="space-y-3">
			{hasTileError && <p role="alert">{t('mapError')}</p>}
			<section
				ref={containerRef}
				aria-label={t('mapLabel')}
				className="relative z-0 h-[60dvh] min-h-80 w-full overflow-hidden rounded-xl"
			/>
			{mapInstance &&
				cities.map((city) => {
					const cityForecast = forecasts.find(
						(forecast) => forecast.id === city.id
					);
					const day = cityForecast?.days.find(
						(forecast) => forecast.date === date
					);
					const popupDays = dates.flatMap(
						(selected) =>
							cityForecast?.days.filter(
								(forecast) => forecast.date === selected
							) ?? []
					);
					return day ? (
						<WeatherCityMarker
							key={city.id}
							city={city}
							day={day}
							popupDays={popupDays}
							map={mapInstance}
						/>
					) : null;
				})}
		</div>
	);
};

export default WeatherMap;
