import type {
	EconomicIndicator,
	EconomicMode,
	EconomicPoint
} from '@api/gus.api';
import { useEconomicFormatter } from '@components/features/EconomicIndicators/useEconomicFormatter';
import { useFormatter, useTranslations } from 'next-intl';
import { useId, useState } from 'react';

type Props = {
	indicator: EconomicIndicator;
	mode: EconomicMode;
	history: EconomicPoint[];
};

const WIDTH = 640;
const HEIGHT = 240;
const PADDING = 16;

const EconomicHistoryChart = ({ indicator, mode, history }: Props) => {
	const t = useTranslations('economicIndicators');
	const format = useFormatter();
	const [selectedDate, setSelectedDate] = useState<string | null>(null);
	const chartId = useId();
	const { formatPeriod, formatPercent } = useEconomicFormatter(indicator);
	const values = history.flatMap((point) => {
		const value = point[mode];
		return value === null ? [] : [{ date: point.date, value }];
	});
	const first = values.at(0);
	const last = values.at(-1);
	if (!first || !last) {
		return <p>{t('empty')}</p>;
	}
	const minimum = Math.min(...values.map((point) => point.value));
	const maximum = Math.max(...values.map((point) => point.value));
	const padding = (maximum - minimum) * 0.1 || 1;
	const lower = minimum - padding;
	const upper = maximum + padding;
	const start = Date.parse(first.date);
	const duration = Date.parse(last.date) - start;
	const points = values.map((point) => ({
		...point,
		x:
			duration === 0
				? WIDTH / 2
				: PADDING +
					((Date.parse(point.date) - start) / duration) * (WIDTH - 2 * PADDING),
		y:
			HEIGHT -
			PADDING -
			((point.value - lower) / (upper - lower)) * (HEIGHT - 2 * PADDING)
	}));
	const selected = points.find((point) => point.date === selectedDate);
	const ticks = [0, 0.25, 0.5, 0.75, 1];
	const modeLabel = mode === 'year' ? t('year') : t(`${indicator}Previous`);

	const handleSelect = (date: string) => {
		setSelectedDate((current) => (current === date ? null : date));
	};

	return (
		<figure className="space-y-4 text-green-dark dark:text-pistachio">
			<div className="grid grid-cols-1 gap-x-3 gap-y-2 sm:grid-cols-[4rem_minmax(0,1fr)]">
				<div className="relative hidden text-right text-xs tabular-nums sm:block">
					{ticks.map((tick) => (
						<span
							key={tick}
							className="absolute right-0 -translate-y-1/2"
							style={{
								top: `${((PADDING + tick * (HEIGHT - PADDING * 2)) / HEIGHT) * 100}%`
							}}
						>
							{formatPercent(upper - tick * (upper - lower))}
						</span>
					))}
				</div>
				<div className="relative min-w-0">
					<svg
						viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
						preserveAspectRatio="none"
						className="block h-48 w-full rounded-lg bg-white/40 dark:bg-black/10 sm:h-56"
						aria-labelledby={`${chartId}-title`}
					>
						<title id={`${chartId}-title`}>
							{t('chartDescription', { name: t(indicator), mode: modeLabel })}
						</title>
						{ticks.map((tick) => (
							<line
								key={tick}
								x1={PADDING}
								x2={WIDTH - PADDING}
								y1={PADDING + tick * (HEIGHT - PADDING * 2)}
								y2={PADDING + tick * (HEIGHT - PADDING * 2)}
								stroke="currentColor"
								vectorEffect="non-scaling-stroke"
								className="opacity-15"
							/>
						))}
						<polyline
							points={points.map(({ x, y }) => `${x},${y}`).join(' ')}
							fill="none"
							stroke="currentColor"
							strokeWidth={2.5}
							vectorEffect="non-scaling-stroke"
							className="text-orange dark:text-yellow"
						/>
						{points.map(({ x, y, date }) => (
							<circle
								key={date}
								cx={x}
								cy={y}
								r={3}
								fill="currentColor"
								className="text-orange dark:text-yellow"
							/>
						))}
					</svg>
					{points.map((point) => (
						<button
							key={point.date}
							type="button"
							aria-label={`${formatPeriod(point.date)}: ${formatPercent(point.value)}`}
							aria-pressed={selectedDate === point.date}
							aria-describedby={
								selectedDate === point.date ? `${chartId}-tooltip` : undefined
							}
							onClick={(event) => {
								const bounds =
									event.currentTarget.parentElement?.getBoundingClientRect();
								if (!bounds || event.detail === 0) {
									handleSelect(point.date);
									return;
								}
								const distance = (candidate: { x: number; y: number }) =>
									Math.hypot(
										(candidate.x / WIDTH) * bounds.width -
											(event.clientX - bounds.left),
										(candidate.y / HEIGHT) * bounds.height -
											(event.clientY - bounds.top)
									);
								const nearest = points.reduce((closest, candidate) =>
									distance(candidate) < distance(closest) ? candidate : closest
								);
								handleSelect(nearest.date);
							}}
							onKeyDown={(event) => {
								if (event.key === 'Escape' && selected) {
									event.stopPropagation();
									setSelectedDate(null);
								}
							}}
							style={{
								left: `${(point.x / WIDTH) * 100}%`,
								top: `${(point.y / HEIGHT) * 100}%`
							}}
							className="absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full hover:bg-orange/30 focus-visible:outline-2 focus-visible:outline-orange"
						/>
					))}
					{selected && (
						<div
							id={`${chartId}-tooltip`}
							role="tooltip"
							className="pointer-events-none absolute top-2 left-2 z-20 max-w-[calc(100%-1rem)] rounded-lg bg-green-dark p-3 text-sm text-white shadow-lg"
						>
							<p className="mb-1 flex items-center gap-2 font-bold">
								<span
									aria-hidden="true"
									className="h-2 w-2 rounded-full bg-orange"
								/>
								{t(indicator)} · {modeLabel}
							</p>
							<p>{formatPeriod(selected.date)}</p>
							<p className="font-bold">{formatPercent(selected.value)}</p>
						</div>
					)}
				</div>
				<div className="hidden sm:block" />
				<div className="hidden justify-between gap-2 text-xs sm:flex">
					<span>{formatPeriod(first.date)}</span>
					<span>{formatPeriod(last.date)}</span>
				</div>
			</div>
			<figcaption className="grid grid-cols-3 gap-3 text-sm">
				<p>
					{t('minimum')}
					<strong className="block tabular-nums">
						{formatPercent(minimum)}
					</strong>
				</p>
				<p>
					{t('maximum')}
					<strong className="block tabular-nums">
						{formatPercent(maximum)}
					</strong>
				</p>
				<p>
					{t('change')}
					<strong className="block tabular-nums">
						{t('percentagePoints', {
							value: format.number(last.value - first.value, {
								maximumFractionDigits: 1,
								signDisplay: 'exceptZero'
							})
						})}
					</strong>
				</p>
			</figcaption>
		</figure>
	);
};

export default EconomicHistoryChart;
