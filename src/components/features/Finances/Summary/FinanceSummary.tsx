import type { FinanceData, FinanceTransaction } from '@interfaces/finance';
import type { FinanceState } from '@store/slices/finances.slice';
import Button from '@components/ui/Button';
import FormInput from '@components/ui/FormInput';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import cx from 'classnames';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import type { Range } from './summarySelectors';
import { cashChange, compareFinanceValues } from '../financeSelectors';
import { getWalletMonth } from '../FinanceSession';
import { chartRanges, isPeriod } from '../financeValidators';
import { monthAt, monthIndex } from '../Recurring/recurringHelpers';
import { CategoryChart, Timeline } from './SummaryCharts';
import { selectSummary, selectPayments } from './summarySelectors';
import { useSummaryFormat } from './useSummaryFormat';

type Props = { wallet: FinanceData };
const metrics = [
	'income',
	'businessExpense',
	'expense',
	'available',
	'savings',
	'savingsRate',
	'balance',
	'invested',
	'capital'
] as const;
const panel = 'rounded-xl bg-pistachio p-4 shadow-sm dark:bg-zinc-800';
const options = 'flex flex-wrap gap-1';
const toggle = (selected: boolean) =>
	cx(
		'rounded-lg px-3 py-2 text-sm font-bold focus-visible:outline-orange',
		selected
			? 'bg-green-dark text-yellow dark:bg-yellow dark:text-green-dark'
			: 'bg-white text-green-dark hover:bg-green/30 dark:bg-zinc-700 dark:text-white'
	);

export const FinanceSummary = ({ wallet }: Props) => {
	const t = useTranslations('finances');
	const [today] = useState(getWalletMonth);
	const [period, setPeriod] = useState(today);
	const [range, setRange] = useState<Range>(wallet.settings.chartRange);
	const [comparison, setComparison] = useState<'monthly' | 'yearly'>('monthly');
	const [revealed, setRevealed] = useState(false);
	const summary = useSelector((state: FinanceState) =>
		selectSummary(state, period, range)
	);
	const payments = useSelector((state: FinanceState) =>
		selectPayments(state, period)
	);
	const { money, percent } = useSummaryFormat();
	const hidden = wallet.settings.hideAmounts && !revealed;
	const start = wallet.openingBalance.startPeriod;
	if (!summary) {
		return <p className={panel}>{t('summary.future', { start })}</p>;
	}
	const { current, months, opening } = summary;
	const previous = summary[comparison];
	const label = (
		key: (typeof metrics)[number] | (typeof summary.investments)[number]['key']
	) => {
		switch (key) {
			case 'balance':
			case 'capital':
			case 'invested':
				return t(key);
			case 'income':
			case 'businessExpense':
			case 'expense':
			case 'investment':
				return t(`config.types.${key}`);
			default:
				return t(`summary.${key}`);
		}
	};
	return (
		<section className="space-y-5 dark:text-white">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="flex items-center gap-1">
					<Button
						size="fit"
						className="size-10!"
						aria-label={t('summary.previous')}
						icon={<ChevronLeftIcon />}
						disabled={period <= start}
						onClick={() => setPeriod(monthAt(monthIndex(period) - 1))}
					/>
					<FormInput
						type="month"
						min={start}
						max={today}
						value={period}
						aria-label={t('config.period')}
						onChange={(event) => {
							const value = event.target.value;
							if (isPeriod(value) && value >= start && value <= today) {
								setPeriod(value);
							}
						}}
					/>
					<Button
						size="fit"
						className="size-10!"
						aria-label={t('summary.next')}
						icon={<ChevronRightIcon />}
						disabled={period >= today}
						onClick={() => setPeriod(monthAt(monthIndex(period) + 1))}
					/>
				</div>
				<div className={options}>
					{(['monthly', 'yearly'] as const).map((key) => (
						<button
							type="button"
							className={toggle(key === comparison)}
							key={key}
							aria-pressed={key === comparison}
							onClick={() => setComparison(key)}
						>
							{t(`summary.${key}`)}
						</button>
					))}
					{wallet.settings.hideAmounts && (
						<button
							type="button"
							className={toggle(revealed)}
							onClick={() => setRevealed(!revealed)}
						>
							{t(revealed ? 'config.conceal' : 'config.reveal')}
						</button>
					)}
				</div>
			</div>
			<dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{metrics.map((key) => {
					const value = current[key];
					const old = previous?.[key];
					const diff =
						value == null ? null : compareFinanceValues(value, old ?? null);
					const delta = diff?.difference;
					return (
						<div
							key={key}
							className={cx(
								'min-w-0 rounded-xl p-4 shadow-sm',
								key === 'capital'
									? 'bg-green-dark text-yellow dark:bg-yellow dark:text-green-dark'
									: 'bg-pistachio dark:bg-zinc-800'
							)}
						>
							<dt className="text-sm">{label(key)}</dt>
							<dd className="my-1 text-xl font-bold wrap-anywhere tabular-nums sm:text-2xl">
								{hidden
									? '••••'
									: key === 'savingsRate'
										? percent(current.savingsRate)
										: money(current[key])}
							</dd>
							{!hidden && (
								<dd className="text-sm tabular-nums">
									{delta == null
										? t('summary.noComparison')
										: key === 'savingsRate'
											? t('summary.points', {
													value: Math.round(delta * 100) / 100
												})
											: money(delta, true) +
												' · ' +
												percent(diff?.percent ?? null, true)}
								</dd>
							)}
						</div>
					);
				})}
			</dl>
			<div className={panel}>
				<div className="flex flex-wrap justify-between gap-2">
					<span>{t('summary.forecast', { period })}</span>
					<strong>{hidden ? '••••' : money(current.forecastBalance)}</strong>
				</div>
			</div>
			{!hidden && (
				<>
					<div className="flex flex-wrap items-center justify-between gap-3">
						<h2 className="text-lg font-bold">
							{summary.start} – {period}
						</h2>
						<div className={options}>
							{chartRanges.map((r) => (
								<button
									type="button"
									key={r}
									className={toggle(range === r)}
									aria-pressed={range === r}
									onClick={() => setRange(r)}
								>
									{t(`config.ranges.${r}`)}
								</button>
							))}
						</div>
					</div>
					<div className="grid gap-4 lg:grid-cols-2">
						{(['averages', 'investments'] as const).map((group) => (
							<div key={group} className={panel}>
								<h3 className="mb-3 text-lg font-bold">
									{t(`summary.${group}`)}
								</h3>
								<dl className="space-y-2">
									{summary[group].map(({ key, value }) => (
										<div
											key={key}
											className="flex flex-wrap justify-between gap-2"
										>
											<dt>{label(key)}</dt>
											<dd className="font-bold tabular-nums">{money(value)}</dd>
										</div>
									))}
								</dl>
							</div>
						))}
						<Timeline
							key={'flows' + range + period}
							kind="flows"
							months={months}
							opening={opening}
						/>
						<Timeline
							key={'wealth' + range + period}
							kind="wealth"
							months={months}
							opening={opening}
						/>
						<CategoryChart
							key={'expenses' + range + period}
							items={summary.expenses}
							title={t('summary.expenses')}
						/>
						<CategoryChart
							key={'purchases' + range + period}
							items={summary.purchases}
							title={t('summary.purchases')}
						/>
						<Timeline
							key={'rate' + range + period}
							kind="rate"
							months={months}
							opening={opening}
						/>
					</div>
				</>
			)}
			<div className="grid gap-4 lg:grid-cols-2">
				<EntryList
					title={t('summary.recent', { period })}
					wallet={wallet}
					entries={summary.recent}
					hidden={hidden}
				/>
				<EntryList
					title={t('summary.upcoming', { period })}
					wallet={wallet}
					entries={payments}
					hidden={hidden}
				/>
			</div>
		</section>
	);
};

const EntryList = ({
	wallet,
	entries,
	hidden,
	title
}: Props & {
	entries: FinanceTransaction[];
	hidden: boolean;
	title: string;
}) => {
	const t = useTranslations('finances');
	const { money } = useSummaryFormat();
	const names = new Map(wallet.categories.map((c) => [c.id, c.name]));
	return (
		<div className={panel}>
			<h3 className="mb-2 font-bold">{title}</h3>
			{!entries.length && <p>{t('summary.empty')}</p>}
			<ul className="divide-y divide-green-dark/20 dark:divide-white/20">
				{entries.map((e) => (
					<li
						key={e.id}
						className="flex flex-wrap items-center justify-between gap-2 py-2"
					>
						<div className="min-w-0 wrap-anywhere">
							<p className="text-sm">
								{e.period} · {t(`transactions.types.${e.type}`)}
							</p>
							{e.type !== 'adjustment' && (
								<p>{(!hidden && e.comment) || names.get(e.categoryId)}</p>
							)}
						</div>
						<strong className="tabular-nums">
							{hidden ? '••••' : money(cashChange(e), true)}
						</strong>
					</li>
				))}
			</ul>
		</div>
	);
};
