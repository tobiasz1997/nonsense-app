import type { FinanceData } from '@interfaces/finance';
import type { FinanceState } from '@store/slices/finances.slice';
import { Button, ButtonGroup } from '@components/ui/Buttons';
import CustomBox from '@components/ui/CustomBox';
import FormCalendarInput from '@components/ui/FormCalendarInput';
import Header from '@components/ui/Header';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/20/solid';
import cx from 'classnames';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import type { Range } from './summarySelectors';
import { compareFinanceValues } from '../financeSelectors';
import { getWalletMonth } from '../FinanceSession';
import { chartRanges, isPeriod } from '../financeValidators';
import { formatFinanceMonth } from '../formatFinanceDate';
import { monthAt, monthIndex } from '../Recurring/recurringHelpers';
import { EntryList } from './EntryList';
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
const panel = 'p-4! shadow-sm! dark:bg-zinc-800!';
export const FinanceSummary = ({ wallet }: Props) => {
	const t = useTranslations('finances');
	const [today] = useState(getWalletMonth);
	const [period, setPeriod] = useState(today);
	const [range, setRange] = useState<Range>(wallet.settings.chartRange);
	const [comparison, setComparison] = useState<'monthly' | 'yearly'>('monthly');
	const summary = useSelector((state: FinanceState) =>
		selectSummary(state, period, range)
	);
	const payments = useSelector((state: FinanceState) =>
		selectPayments(state, period)
	);
	const { money, percent } = useSummaryFormat();
	const start = wallet.openingBalance.startPeriod;
	if (!summary) {
		return (
			<CustomBox className={panel}>
				<p>{t('summary.future', { start: formatFinanceMonth(start) })}</p>
			</CustomBox>
		);
	}
	const { current, months, opening } = summary;
	const previous = summary[comparison];
	const cashReserve = wallet.settings.cashReserve ?? 0;
	const foreignCash = wallet.settings.foreignCash ?? 0;
	const cashInformation = [
		{
			key: 'cashReserve',
			value: cashReserve,
			visible: wallet.settings.showCashReserve
		},
		{
			key: 'foreignCash',
			value: foreignCash,
			visible: wallet.settings.showForeignCash
		},
		{
			key: 'freeCash',
			value: current.balance - cashReserve - foreignCash,
			visible: wallet.settings.showFreeCash
		}
	].filter((item) => item.visible);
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

	const formatComparison = (key: (typeof metrics)[number]) => {
		const value = current[key];
		const old = previous?.[key];
		if (value == null || old == null) {
			return t('summary.noComparison');
		}

		const { difference, percent: changePercent } = compareFinanceValues(
			value,
			old
		);
		if (difference === null) {
			return t('summary.noComparison');
		}
		if (key === 'savingsRate') {
			return t('summary.points', { value: Math.round(difference * 100) / 100 });
		}
		return `${money(difference, true)} · ${percent(changePercent, true)}`;
	};

	return (
		<section className="space-y-5 dark:text-white">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<div className="flex items-center gap-2">
					<Button
						type="button"
						className="w-auto! shrink-0"
						aria-label={t('summary.previous')}
						icon={<ChevronLeftIcon aria-hidden="true" />}
						disabled={period <= start}
						onClick={() => setPeriod(monthAt(monthIndex(period) - 1))}
					/>
					<FormCalendarInput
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
						type="button"
						className="w-auto! shrink-0"
						aria-label={t('summary.next')}
						icon={<ChevronRightIcon aria-hidden="true" />}
						disabled={period >= today}
						onClick={() => setPeriod(monthAt(monthIndex(period) + 1))}
					/>
				</div>
				<ButtonGroup
					size="small"
					aria-label={t('summary.comparison')}
					value={comparison}
					onChange={setComparison}
					items={[
						{ value: 'monthly', label: t('summary.monthly') },
						{ value: 'yearly', label: t('summary.yearly') }
					]}
				/>
			</div>
			<dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
				{metrics.map((key) => (
					<CustomBox
						key={key}
						className={cx(
							'min-w-0 p-4! shadow-sm!',
							key === 'capital'
								? 'bg-green-dark! text-yellow dark:bg-yellow! dark:text-green-dark'
								: 'dark:bg-zinc-800!'
						)}
					>
						<dt className="text-sm">{label(key)}</dt>
						<dd className="my-1 text-xl font-bold wrap-anywhere tabular-nums sm:text-2xl">
							{key === 'savingsRate'
								? percent(current.savingsRate)
								: money(current[key])}
						</dd>
						<dd className="text-sm tabular-nums">{formatComparison(key)}</dd>
					</CustomBox>
				))}
			</dl>
			{period === today && cashInformation.length > 0 && (
				<dl
					className={cx('grid gap-3', {
						'sm:grid-cols-2': cashInformation.length === 2,
						'sm:grid-cols-3': cashInformation.length === 3
					})}
				>
					{cashInformation.map(({ key, value }) => (
						<CustomBox
							key={key}
							className={cx(
								'min-w-0 p-4! shadow-sm!',
								key === 'freeCash'
									? 'bg-yellow! text-green-dark dark:bg-yellow! dark:text-green-dark'
									: 'dark:bg-zinc-800!'
							)}
						>
							<dt className="text-sm">{t(`summary.${key}`)}</dt>
							<dd className="my-1 text-xl font-bold wrap-anywhere tabular-nums sm:text-2xl">
								{money(value)}
							</dd>
						</CustomBox>
					))}
				</dl>
			)}
			<CustomBox className={panel}>
				<div className="flex flex-wrap justify-between gap-2">
					<span>
						{t('summary.forecast', { period: formatFinanceMonth(period) })}
					</span>
					<strong>{money(current.forecastBalance)}</strong>
				</div>
			</CustomBox>
			<div className="flex flex-wrap items-center justify-between gap-3">
				<Header
					as="h2"
					title={
						<>
							{formatFinanceMonth(summary.start)} – {formatFinanceMonth(period)}
						</>
					}
				/>
				<ButtonGroup
					size="small"
					aria-label={t('config.range')}
					value={range}
					onChange={setRange}
					items={chartRanges.map((value) => ({
						value,
						label: t(`config.ranges.${value}`)
					}))}
				/>
			</div>
			<div className="grid gap-4 lg:grid-cols-2">
				{(['averages', 'investments'] as const).map((group) => (
					<CustomBox
						key={group}
						className={panel}
						header={
							<Header as="h3" title={t(`summary.${group}`)} className="mb-3" />
						}
					>
						<dl className="space-y-2">
							{summary[group].map(({ key, value }) => (
								<div key={key} className="flex flex-wrap justify-between gap-2">
									<dt>{label(key)}</dt>
									<dd className="font-bold tabular-nums">{money(value)}</dd>
								</div>
							))}
						</dl>
					</CustomBox>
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
			<div className="grid gap-4 lg:grid-cols-2">
				<EntryList
					title={t('summary.recent', { period: formatFinanceMonth(period) })}
					wallet={wallet}
					entries={summary.recent}
				/>
				<EntryList
					title={t('summary.upcoming', { period: formatFinanceMonth(period) })}
					wallet={wallet}
					entries={payments}
				/>
			</div>
		</section>
	);
};
