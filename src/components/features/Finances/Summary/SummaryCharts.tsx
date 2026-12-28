import { Button } from '@components/ui/Buttons';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { colorList } from '@utils/lists/color-list';
import cx from 'classnames';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import type { Month, Slice } from './summarySelectors';
import { formatFinanceMonth } from '../formatFinanceDate';
import { useSummaryFormat } from './useSummaryFormat';

type Props = {
	months: Month[];
	opening: Pick<Month, 'period' | 'capital' | 'balance' | 'invested'>;
	kind: 'flows' | 'wealth' | 'rate';
};
type Point = { period: string; values: (number | null)[] };
const card = 'min-w-0 rounded-xl bg-pistachio p-4 shadow-sm dark:bg-zinc-800';
const width = 540;
const height = 185;

export const Timeline = ({ months, opening, kind }: Props) => {
	const t = useTranslations('finances');
	const format = useFormatter();
	const [selected, setSelected] = useState<number | null>(null);
	const { money, percent } = useSummaryFormat();
	const title = t(`summary.${kind}`);
	const bars = kind === 'flows';
	const labels = bars
		? [
				t('config.types.income'),
				t('config.types.businessExpense'),
				t('config.types.expense')
			]
		: kind === 'wealth'
			? [t('balance'), t('invested'), t('capital')]
			: [t('summary.savingsRate')];
	const points: Point[] =
		kind === 'wealth'
			? [opening, ...months].map((m) => ({
					period: m.period,
					values: [m.balance, m.invested, m.capital]
				}))
			: months.map((m) => ({
					period: m.period,
					values: bars
						? [m.income, m.businessExpense, m.expense]
						: [m.savingsRate]
				}));
	const values = points.flatMap((p) => p.values.filter((v) => v !== null));
	const low = values.reduce((a, b) => Math.min(a, b), 0);
	const high = values.reduce((a, b) => Math.max(a, b), 0);
	const span = high - low || 1;
	const step = width / points.length;
	const x = (index: number) => step * (index + 0.5);
	const y = (value: number) => height - ((value - low) / span) * height;
	const active = selected ?? points.length - 1;
	const point = points[active];
	const periodLabel = (period: string) =>
		period ? formatFinanceMonth(period) : t('config.opening');
	const tick = (v: number) =>
		kind === 'rate'
			? percent(v)
			: format.number(v / 100, {
					notation: 'compact',
					maximumFractionDigits: 1
				});
	return (
		<figure className={cx(card, kind === 'rate' && 'lg:col-span-2')}>
			<figcaption className="mb-3 text-lg font-bold">{title}</figcaption>
			{!values.length ? (
				<p>{t('summary.empty')}</p>
			) : (
				<div className="mx-auto max-w-3xl">
					<svg
						viewBox="-76 -12 620 215"
						className="w-full"

						aria-label={title}
					>
						{(high === low ? [0] : [high, (high + low) / 2, low]).map((v) => (
							<g key={v}>
								<text
									x="-7"
									y={y(v) + 4}
									textAnchor="end"
									fontSize="13"
									fill="currentColor"
								>
									{tick(v)}
								</text>
								<line
									x2={width}
									y1={y(v)}
									y2={y(v)}
									stroke="currentColor"
									opacity=".14"
								/>
							</g>
						))}
						<line
							x2={width}
							y1={y(0)}
							y2={y(0)}
							stroke="currentColor"
							opacity=".4"
						/>
						<rect
							x={step * active}
							width={step}
							height={height}
							fill="currentColor"
							opacity=".06"
						/>
						{labels.map((label, j) => {
							const barWidth = Math.min(step * 0.25, 26);
							return (
								<g key={label} fill={colorList[j]}>
									{!bars && (
										<path
											d={points
												.map((p, i) => {
													const v = p.values[j];
													if (v === null) {
														return '';
													}
													return (
														(points[i - 1]?.values[j] == null ? 'M' : 'L') +
														x(i) +
														' ' +
														y(v)
													);
												})
												.join(' ')}
											fill="none"
											stroke={colorList[j]}
											strokeWidth="3"
											strokeLinejoin="round"
										/>
									)}
									{points.map(({ values, period }, i) => {
										const v = values[j];
										if (v === null) {
											return null;
										}
										return bars ? (
											<rect
												key={period}
												x={x(i) + (j - 1.5) * barWidth}
												y={y(v)}
												width={barWidth * 0.9}
												height={y(0) - y(v)}
												rx="2"
											/>
										) : (
											<circle
												key={period}
												cx={x(i)}
												cy={y(v)}
												r={i === active ? 5 : Math.min(step / 3, 3)}
											/>
										);
									})}
								</g>
							);
						})}
						{points.map((p, i) => (
							<rect
								key={p.period}
								x={step * i}
								width={step}
								height={height}
								fill="transparent"
								className="cursor-pointer"
								onPointerEnter={() => setSelected(i)}
								onClick={() => setSelected(i)}
							>
								<title>
									{[
										periodLabel(p.period),
										...labels.map(
											(label, j) =>
												label +
												' ' +
												(kind === 'rate'
													? percent(p.values[j])
													: money(p.values[j] ?? 0))
										)
									].join(' · ')}
								</title>
							</rect>
						))}
					</svg>
					<div className="flex justify-between gap-1 text-xs">
						<span>{periodLabel(points[0].period)}</span>
						{points.length > 1 && (
							<span>{periodLabel(points[points.length - 1].period)}</span>
						)}
					</div>
					<div className="mt-3 rounded-lg bg-sage p-2 dark:bg-zinc-700">
						<div className="flex items-center justify-between">
							<Button
								type="button"
								size="small"
								variant="primary"
								className="w-auto! px-2!"
								icon={<ChevronLeftIcon aria-hidden="true" />}
								aria-label={t('summary.previous')}
								disabled={!active}
								onClick={() => setSelected(active - 1)}
							/>
							<strong>{periodLabel(point.period)}</strong>
							<Button
								type="button"
								size="small"
								variant="primary"
								className="w-auto! px-2!"
								icon={<ChevronRightIcon aria-hidden="true" />}
								aria-label={t('summary.next')}
								disabled={active === points.length - 1}
								onClick={() => setSelected(active + 1)}
							/>
						</div>
						<dl aria-live="polite" className="space-y-1 px-2 pt-2 text-sm">
							{labels.map((label, j) => (
								<div
									key={label}
									className="flex flex-wrap justify-between gap-1"
								>
									<dt>
										<Dot index={j} />
										{label}
									</dt>
									<dd className="font-bold tabular-nums">
										{kind === 'rate'
											? percent(point.values[j])
											: money(point.values[j] ?? 0)}
									</dd>
								</div>
							))}
						</dl>
					</div>
				</div>
			)}
		</figure>
	);
};

export const CategoryChart = ({
	items,
	title
}: {
	items: Slice[];
	title: string;
}) => {
	const t = useTranslations('finances');
	const [selected, setSelected] = useState(0);
	const { money, percent } = useSummaryFormat();
	const total = items.reduce((sum, c) => sum + c.amount, 0);
	const item = items[selected];
	let running = 0;
	const arcs = [];
	for (const c of items) {
		const offset = (running / total) * 100;
		running += c.amount;
		arcs.push({ size: (c.amount / total) * 100, offset });
	}
	return (
		<figure className={card}>
			<figcaption className="mb-3 text-lg font-bold">{title}</figcaption>
			{!item ? (
				<p>{t('summary.empty')}</p>
			) : (
				<>
					<svg
						viewBox="0 0 120 120"
						className="mx-auto w-44"

						aria-label={title}
					>
						{arcs.map(({ size, offset }, i) => (
							<circle
								key={items[i].id}
								transform="rotate(-90 60 60)"
								cx="60"
								cy="60"
								r="46"
								fill="none"
								pathLength="100"
								stroke={colorList[i % colorList.length]}
								strokeWidth={selected === i ? 19 : 14}
								strokeDasharray={size + ' ' + (100 - size)}
								strokeDashoffset={-offset}
								className="cursor-pointer"
								onPointerEnter={() => setSelected(i)}
								onClick={() => setSelected(i)}
							>
								<title>
									{items[i].name} · {money(items[i].amount)} · {percent(size)}
								</title>
							</circle>
						))}
						<text
							x="60"
							y="64"
							textAnchor="middle"
							fill="currentColor"
							fontSize="12"
							fontWeight="bold"
						>
							{percent(arcs[selected].size)}
						</text>
					</svg>
					<p
						aria-live="polite"
						className="my-2 text-center font-bold wrap-anywhere"
					>
						{item.name} · {money(item.amount)}
					</p>
					<ul className="max-h-52 overflow-auto">
						{items.map((c, i) => (
							<li key={c.id}>
								<button
									type="button"
									aria-pressed={i === selected}
									onClick={() => setSelected(i)}
									onFocus={() => setSelected(i)}
									className={cx(
										'flex w-full flex-wrap justify-between gap-1 rounded px-2 py-1 text-left text-sm',
										i === selected && 'bg-sage dark:bg-zinc-700'
									)}
								>
									<span className="wrap-anywhere">
										<Dot index={i} />
										{c.name}
									</span>
									<span className="tabular-nums">{money(c.amount)}</span>
								</button>
							</li>
						))}
					</ul>
					<div className="mt-2 flex flex-wrap justify-between border-t pt-2 font-bold">
						<span>{t('summary.total')}</span>
						<span>{money(total)}</span>
					</div>
				</>
			)}
		</figure>
	);
};

const Dot = ({ index }: { index: number }) => (
	<svg aria-hidden="true" className="mr-2 inline size-3" viewBox="0 0 10 10">
		<circle cx="5" cy="5" r="5" fill={colorList[index % colorList.length]} />
	</svg>
);
