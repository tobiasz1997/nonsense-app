import type {
	FinanceData,
	FinanceSettings,
	FinanceTransaction
} from '@interfaces/finance';
import type { FinanceState } from '@store/slices/finances.slice';
import { createSelector } from '@reduxjs/toolkit';
import { cashChange, selectFinanceMonths } from '../financeSelectors';
import {
	monthAt,
	monthIndex,
	transactionsThrough
} from '../Recurring/recurringHelpers';

export type Range = FinanceSettings['chartRange'];
export type Month = ReturnType<typeof selectFinanceMonths>[number];
export type Slice = { name: string; amount: number; id: string };
export const flows = [
	'income',
	'businessExpense',
	'expense',
	'available',
	'savings',
	'investment'
] as const;
export const results = [
	'investment',
	'withdrawnCapital',
	'investmentWithdrawal',
	'gain',
	'loss',
	'investmentResult'
] as const;

export const selectSummary = createSelector(
	[
		selectFinanceMonths,
		(state: FinanceState) => state.wallet,
		(_state: FinanceState, _period: string, range: Range) => range
	],
	(history, wallet, range) => {
		const current = history.at(-1);
		if (!current || !wallet) {
			return null;
		}
		const count =
			range === 'ALL'
				? history.length
				: range === 'YTD'
					? Number(current.period.slice(5))
					: parseInt(range, 10);
		const months = history.slice(-count);
		const start = months[0].period;
		const end = current.period;
		const totals = (key: (typeof flows)[number] | (typeof results)[number]) =>
			months.reduce((sum, m) => sum + m[key], 0);
		const previous = history.at(-months.length - 1);
		const invested = wallet.openingBalance.investments.reduce(
			(sum, i) => sum + i.amount,
			0
		);
		const balance = wallet.openingBalance.cash;
		const opening = previous ?? {
			period: '',
			balance,
			invested,
			capital: balance + invested
		};
		const completed = wallet.transactions.filter(
			(e) => e.status === 'completed' && e.period <= end
		);
		const entries = completed.filter((e) => e.period >= start);
		return {
			current,
			months,
			opening,
			start,
			end,
			monthly: history.at(-2),
			yearly: history.at(-13),
			averages: flows.map((key) => ({
				key,
				value: Math.round(totals(key) / months.length)
			})),
			investments: results.map((key) => ({ key, value: totals(key) })),
			expenses: breakdown(wallet, entries, 'expense'),
			purchases: breakdown(wallet, entries, 'investment'),
			recent: completed
				.sort(
					(a, b) =>
						b.period.localeCompare(a.period) ||
						b.createdAt.localeCompare(a.createdAt)
				)
				.slice(0, 5)
		};
	}
);

export const selectPayments = createSelector(
	[
		(state: FinanceState) => state.wallet,
		(_state: FinanceState, period: string) => period
	],
	(wallet, period) => {
		if (!wallet) {
			return [];
		}
		// Extend the preview for annual series or skipped payments.
		let horizon = 12;
		let payments: FinanceTransaction[] = [];
		while (true) {
			const last = Math.min(119999, monthIndex(period) + horizon - 1);
			const through = monthAt(last);
			payments = transactionsThrough(wallet, through)
				.filter(
					(e) =>
						e.period >= period &&
						e.period <= through &&
						e.status === 'planned' &&
						cashChange(e) < 0
				)
				.sort(
					(a, b) =>
						a.period.localeCompare(b.period) ||
						a.createdAt.localeCompare(b.createdAt)
				);
			if (
				payments.length >= 5 ||
				last === 119999 ||
				!(
					wallet.recurringTransactions.some(
						(s) =>
							(s.active ||
								s.ended ||
								Boolean(s.pausedFrom && s.pausedFrom > through)) &&
							cashChange(s) < 0 &&
							(!s.endPeriod || s.endPeriod > through)
					) ||
					wallet.transactions.some(
						(e) =>
							e.status === 'planned' && e.period > through && cashChange(e) < 0
					)
				)
			) {
				return payments.slice(0, 5);
			}
			horizon *= 2;
		}
	}
);

const breakdown = (
	wallet: FinanceData,
	entries: FinanceTransaction[],
	type: 'expense' | 'investment'
): Slice[] => {
	const amounts = new Map<string, number>();
	for (const e of entries) {
		if (e.type === type) {
			amounts.set(e.categoryId, (amounts.get(e.categoryId) ?? 0) + e.amount);
		}
	}
	return wallet.categories
		.map(({ name, id }) => ({ id, name, amount: amounts.get(id) ?? 0 }))
		.filter((c) => c.amount > 0)
		.sort((a, b) => b.amount - a.amount);
};
