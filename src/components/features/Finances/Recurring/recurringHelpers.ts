import type {
	Entry,
	FinanceData,
	FinanceTransaction,
	RecurringTransaction as Series
} from '@interfaces/finance';
import { v5 } from 'uuid';

export type SeriesChange =
	| { kind: 'save'; template: Series; today: string }
	| { kind: 'pause' | 'resume' | 'end' | 'restore'; id: string; today: string }
	| {
			kind: 'update' | 'remove';
			entry: FinanceTransaction;
			following: boolean;
	  };

export const intervals = [1, 2, 3, 6, 12];
export const monthIndex = (period: string) =>
	Number(period.slice(0, 4)) * 12 + Number(period.slice(5)) - 1;
export const monthAt = (index: number) =>
	String(Math.floor(index / 12)).padStart(4, '0') +
	'-' +
	String((index % 12) + 1).padStart(2, '0');

export const entryFields = (item: Entry): Entry => {
	const { categoryId, subcategoryId, amount, comment, type } = item;
	const base = { categoryId, subcategoryId, amount, comment };
	return type === 'investmentWithdrawal'
		? { ...base, type, withdrawnCapital: item.withdrawnCapital }
		: { ...base, type };
};

export const occurrence = (
	series: Series,
	period: string
): FinanceTransaction => {
	const timestamp = series.createdAt ?? '1970-01-01T00:00:00.000Z';
	return {
		...entryFields(series),
		id: v5(period, series.id),
		period,
		createdAt: timestamp,
		updatedAt: timestamp,
		status: 'planned',
		recurringTransactionId: series.id
	};
};

export const transactionsThrough = (wallet: FinanceData, through: string) => {
	if (!wallet.recurringTransactions.length) {
		return wallet.transactions;
	}
	const templates = new Map(wallet.recurringTransactions.map((s) => [s.id, s]));
	const entries = wallet.transactions.filter((e) => {
		const s =
			e.recurringTransactionId && templates.get(e.recurringTransactionId);
		if (s && e.status === 'planned' && e.period > through) {
			return false;
		}
		return (
			!s ||
			e.status === 'completed' ||
			s.active ||
			Boolean(s.pausedFrom && e.period < s.pausedFrom) ||
			Boolean(s.ended)
		);
	});
	const occupied = new Set(
		entries.map((e) => e.recurringTransactionId + ':' + e.period)
	);
	for (const s of wallet.recurringTransactions) {
		const excluded = new Set(s.excludedPeriods);
		for (const period of scheduledMonths(s, through)) {
			if (!excluded.has(period) && !occupied.has(s.id + ':' + period)) {
				entries.push(occurrence(s, period));
			}
		}
	}
	return entries;
};

export const applySeriesChange = (
	wallet: FinanceData,
	change: SeriesChange
): FinanceData | null => {
	const id =
		'entry' in change
			? change.entry.recurringTransactionId
			: change.kind === 'save'
				? change.template.id
				: change.id;
	const series = wallet.recurringTransactions.find((s) => s.id === id);
	if (!series) {
		return change.kind === 'save'
			? {
					...wallet,
					recurringTransactions: [
						...wallet.recurringTransactions,
						change.template
					]
				}
			: null;
	}
	let transactions = wallet.transactions;
	const replace = (next: Series) => ({
		...wallet,
		transactions,
		recurringTransactions: wallet.recurringTransactions.map((s) =>
			s.id === id ? next : s
		)
	});
	const before = (cutoff: string) =>
		transactions.filter(
			(e) =>
				e.recurringTransactionId !== id ||
				e.status === 'completed' ||
				e.period < cutoff
		);
	const stop = (cutoff: string) => {
		const finish =
			cutoff <= series.startPeriod
				? series.startPeriod
				: monthAt(monthIndex(cutoff) - 1);
		const endPeriod =
			series.endPeriod && series.endPeriod < finish ? series.endPeriod : finish;
		transactions = before(cutoff);
		const excludedPeriods = series.excludedPeriods.filter(
			(p) => p <= endPeriod
		);
		if (
			cutoff <= series.startPeriod &&
			!transactions.some(
				(e) =>
					e.recurringTransactionId === id && e.period === series.startPeriod
			) &&
			!excludedPeriods.includes(series.startPeriod)
		) {
			excludedPeriods.push(series.startPeriod);
		}
		return replace({
			...series,
			active: false,
			ended: true,
			pausedFrom: null,
			endPeriod,
			excludedPeriods
		});
	};
	if (change.kind === 'pause') {
		return series.active
			? replace({ ...series, active: false, pausedFrom: change.today })
			: null;
	}
	if (change.kind === 'resume') {
		if (series.active || series.ended) {
			return null;
		}
		const from = series.pausedFrom ?? change.today;
		const skipped = new Set(series.excludedPeriods);
		const completed = new Set(
			transactions
				.filter(
					(e) => e.recurringTransactionId === id && e.status === 'completed'
				)
				.map((e) => e.period)
		);
		for (const period of scheduledMonths(
			{ ...series, active: true },
			change.today
		)) {
			if (period >= from && period < change.today && !completed.has(period)) {
				skipped.add(period);
			}
		}
		transactions = transactions.filter(
			(e) =>
				e.recurringTransactionId !== id ||
				e.status === 'completed' ||
				e.period < from ||
				e.period >= change.today
		);
		return replace({
			...series,
			active: true,
			pausedFrom: null,
			excludedPeriods: [...skipped]
		});
	}
	if (change.kind === 'end') {
		return stop(series.pausedFrom ?? change.today);
	}
	if (change.kind === 'restore') {
		const ended =
			series.ended ||
			Boolean(series.endPeriod && series.endPeriod < change.today);
		if (!ended) {
			return null;
		}
		return replace({
			...series,
			active: true,
			ended: false,
			pausedFrom: null,
			endPeriod: null
		});
	}
	// Preserve earlier plans when changing the template, including its cadence.
	const freezeBefore = (cutoff: string) => {
		const saved = new Set(
			transactions
				.filter((e) => e.recurringTransactionId === id)
				.map((e) => e.period)
		);
		const excluded = new Set(series.excludedPeriods);
		const prior: FinanceTransaction[] = [];
		for (const p of scheduledMonths(series, cutoff)) {
			if (p < cutoff && !saved.has(p) && !excluded.has(p)) {
				prior.push(occurrence(series, p));
			}
		}
		transactions = [...transactions, ...prior];
	};
	if (change.kind === 'save') {
		const next = change.template;
		if (
			series.ended ||
			(series.startPeriod < change.today &&
				next.startPeriod !== series.startPeriod)
		) {
			return null;
		}
		const cutoff = series.pausedFrom ?? change.today;
		freezeBefore(cutoff);
		const excludedPeriods = series.excludedPeriods.filter(
			(p) => p >= next.startPeriod && (!next.endPeriod || p <= next.endPeriod)
		);
		transactions = transactions.filter(
			(e) =>
				e.recurringTransactionId !== id ||
				e.status === 'completed' ||
				e.period < cutoff ||
				(e.period >= next.startPeriod &&
					(!next.endPeriod || e.period <= next.endPeriod) &&
					(monthIndex(e.period) - monthIndex(next.startPeriod)) %
						next.intervalMonths ===
						0)
		);
		return replace({
			...next,
			excludedPeriods,
			active: series.active,
			pausedFrom: series.pausedFrom ?? null,
			plannedFrom: cutoff
		});
	}
	if (!('entry' in change)) {
		return null;
	}
	const { entry, following } = change;
	const { period } = entry;
	const stored = transactions.find(
		(e) => e.recurringTransactionId === id && e.period === period
	);
	if (
		entry.type === 'adjustment' ||
		(following && stored?.status === 'completed') ||
		(stored
			? stored.id !== entry.id
			: entry.id !== v5(period, series.id) ||
				series.excludedPeriods.includes(period) ||
				!isScheduled(series, period))
	) {
		return null;
	}
	if (change.kind === 'remove') {
		if (following) {
			return stop(period);
		}
		transactions = transactions.filter((e) => e.id !== entry.id);
		if (
			period < series.startPeriod ||
			(series.endPeriod && period > series.endPeriod)
		) {
			return replace(series);
		}
		return replace({
			...series,
			excludedPeriods: [...series.excludedPeriods, period]
		});
	}
	if (following) {
		freezeBefore(period);
		// Earlier months may have a different cadence. Keep their dates and IDs.
		const frozenUntil = series.plannedFrom;
		const frozen = transactions.filter(
			(e) =>
				e.recurringTransactionId === id &&
				e.status === 'planned' &&
				e.period >= period &&
				frozenUntil &&
				e.period < frozenUntil
		);
		transactions = before(period);
		for (const row of frozen) {
			transactions.push({
				...entryFields(entry),
				id: row.id,
				period: row.period,
				createdAt: row.createdAt,
				updatedAt: entry.updatedAt,
				recurringTransactionId: series.id,
				status: row.period === period ? entry.status : 'planned'
			});
		}
		if (
			entry.status === 'completed' &&
			!frozen.some((row) => row.period === period)
		) {
			transactions.push(entry);
		}
		const {
			startPeriod,
			endPeriod,
			intervalMonths,
			excludedPeriods,
			active,
			pausedFrom,
			ended,
			plannedFrom
		} = series;
		return replace({
			id: series.id,
			startPeriod,
			endPeriod,
			intervalMonths,
			excludedPeriods,
			active,
			pausedFrom: pausedFrom ?? null,
			ended: ended ?? false,
			createdAt: series.createdAt ?? entry.createdAt,
			plannedFrom: plannedFrom ?? series.startPeriod,
			...entryFields(entry)
		});
	}
	transactions = [...transactions.filter((e) => e.id !== entry.id), entry];
	return replace(series);
};

const isScheduled = (s: Series, p: string) =>
	p >= s.startPeriod &&
	(!s.plannedFrom || p >= s.plannedFrom) &&
	(!s.endPeriod || p <= s.endPeriod) &&
	(s.active || s.ended || Boolean(s.pausedFrom && p < s.pausedFrom)) &&
	(monthIndex(p) - monthIndex(s.startPeriod)) % s.intervalMonths === 0;

function* scheduledMonths(s: Series, through: string) {
	const last = monthIndex(
		s.endPeriod && s.endPeriod < through ? s.endPeriod : through
	);
	for (let i = monthIndex(s.startPeriod); i <= last; i += s.intervalMonths) {
		const period = monthAt(i);
		if (isScheduled(s, period)) {
			yield period;
		}
	}
}
