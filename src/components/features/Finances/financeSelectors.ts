import type {
	FinanceData,
	FinanceTransaction,
	Period
} from '@interfaces/finance';
import type { FinanceState } from '@store/slices/finances.slice';
import { createSelector } from '@reduxjs/toolkit';
import { isPeriod } from './financeValidators';
import {
	monthAt,
	monthIndex,
	transactionsThrough
} from './Recurring/recurringHelpers';

const emptyMonth = () => ({
	income: 0,
	businessExpense: 0,
	expense: 0,
	investment: 0,
	investmentWithdrawal: 0,
	withdrawnCapital: 0,
	gain: 0,
	loss: 0,
	adjustment: 0,
	plannedChange: 0
});

export const selectFinanceMonths = createSelector(
	[
		(state: FinanceState) => state.wallet,
		(_state: FinanceState, currentPeriod: Period) => currentPeriod
	],
	(wallet, currentPeriod) =>
		wallet ? getFinanceMonths(wallet, currentPeriod) : []
);

export const getFinanceMonths = (
	wallet: FinanceData,
	currentPeriod: Period
) => {
	const { startPeriod, cash, investments } = wallet.openingBalance;
	if (
		!isPeriod(currentPeriod) ||
		!isPeriod(startPeriod) ||
		currentPeriod < startPeriod
	) {
		return [];
	}
	const totals = new Map<Period, ReturnType<typeof emptyMonth>>();
	for (const entry of transactionsThrough(wallet, currentPeriod)) {
		if (entry.period < startPeriod || entry.period > currentPeriod) {
			continue;
		}
		const month = totals.get(entry.period) ?? emptyMonth();
		if (entry.status === 'planned') {
			month.plannedChange += cashChange(entry);
		} else {
			month[entry.type] += entry.amount;
			if (entry.type === 'investmentWithdrawal') {
				month.withdrawnCapital += entry.withdrawnCapital;
				const result = entry.amount - entry.withdrawnCapital;
				month.gain += Math.max(0, result);
				month.loss += Math.min(0, result);
			}
		}
		totals.set(entry.period, month);
	}
	const months = [];
	let balance = cash;
	let invested = investments.reduce((sum, item) => sum + item.amount, 0);
	let pending = 0;
	for (
		let index = monthIndex(startPeriod);
		index <= monthIndex(currentPeriod);
		index++
	) {
		const period = monthAt(index);
		const month = totals.get(period) ?? emptyMonth();
		const available = month.income - month.businessExpense;
		const savings = available - month.expense;
		const change =
			savings -
			month.investment +
			month.investmentWithdrawal +
			month.adjustment;
		balance += change;
		invested += month.investment - month.withdrawnCapital;
		pending += month.plannedChange;
		months.push({
			...month,
			period,
			available,
			savings,
			change,
			savingsRate: available > 0 ? (savings / available) * 100 : null,
			investmentResult: month.investmentWithdrawal - month.withdrawnCapital,
			balance,
			invested,
			capital: balance + invested,
			forecastBalance: balance + pending
		});
	}
	return months;
};

export const compareFinanceValues = (
	current: number,
	previous: number | null
) => ({
	difference: previous === null ? null : current - previous,
	percent:
		previous === null || previous === 0
			? null
			: ((current - previous) / Math.abs(previous)) * 100
});

export const selectFinanceStatistics = createSelector(
	[selectFinanceMonths],
	(months) => {
		const current = months.at(-1);
		if (!current) {
			return null;
		}
		return {
			current,
			averageExpense: Math.round(
				months.reduce((sum, month) => sum + month.expense, 0) / months.length
			),
			expenseMonthOverMonth: compareFinanceValues(
				current.expense,
				months.at(-2)?.expense ?? null
			),
			expenseYearOverYear: compareFinanceValues(
				current.expense,
				months.at(-13)?.expense ?? null
			)
		};
	}
);

export const cashChange = (
	entry: Pick<FinanceTransaction, 'type' | 'amount'>
) =>
	entry.type === 'expense' ||
	entry.type === 'businessExpense' ||
	entry.type === 'investment'
		? -entry.amount
		: entry.amount;
