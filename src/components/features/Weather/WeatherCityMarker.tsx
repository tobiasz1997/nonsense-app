import type { WeatherDay } from '@api/weather.api';
import type { WeatherCity } from '@components/features/Weather/weatherCities.const';
import type { Map as LeafletMap } from 'leaflet';
import type { Marker } from 'leaflet';
import WeatherCityBadge from '@components/features/Weather/WeatherCityBadge';
import WeatherCityPopup from '@components/features/Weather/WeatherCityPopup';
import { divIcon, marker } from 'leaflet';
import { useTranslations } from 'next-intl';
import { useEffect, useState, useRef } from 'react';
import { createPortal } from 'react-dom';

type Props = {
	city: WeatherCity;
	day: WeatherDay;
	map: LeafletMap;
	popupDays?: WeatherDay[];
};

const WeatherCityMarker = ({ city, day, map, popupDays }: Props) => {
	const t = useTranslations('weather');
	const [containers] = useState(() => ({
		badge: document.createElement('div'),
		popup: document.createElement('div')
	}));
	const markerRef = useRef<Marker | null>(null);
	const details = popupDays ?? [day];

	useEffect(() => {
		const cityMarker = marker([city.latitude, city.longitude], {
			icon: divIcon({
				html: containers.badge,
				className: '',
				iconSize: [96, 60],
				iconAnchor: [48, 30]
			}),
			title: `${city.name}: ${t('openCity')}`,
			keyboard: true,
			riseOnHover: true
		})
			.bindPopup(containers.popup, { minWidth: 0, maxWidth: 560 })
			.addTo(map);
		markerRef.current = cityMarker;
		return () => {
			cityMarker.remove();
			markerRef.current = null;
		};
	}, [city, containers, map, t]);

	useEffect(() => {
		if (markerRef.current?.isPopupOpen()) {
			markerRef.current.getPopup()?.update();
		}
	}, [day, popupDays]);

	return (
		<>
			{createPortal(
				<WeatherCityBadge cityName={city.name} day={day} />,
				containers.badge
			)}
			{createPortal(
				<WeatherCityPopup cityName={city.name} days={details} />,
				containers.popup
			)}
		</>
	);
};

export default WeatherCityMarker;
