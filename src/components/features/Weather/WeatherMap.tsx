import type { LatLngBoundsExpression } from 'leaflet';
import { Control, map, tileLayer } from 'leaflet';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';

const POLAND_BOUNDS: LatLngBoundsExpression = [
	[49, 14.1],
	[54.9, 24.2]
];

const WeatherMap = () => {
	const t = useTranslations('weather');
	const [hasTileError, setHasTileError] = useState(false);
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
		instance.fitBounds(POLAND_BOUNDS, { padding: [16, 16] });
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
		</div>
	);
};

export default WeatherMap;
