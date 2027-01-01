import type { FinanceTransaction, TransactionType } from '@interfaces/finance';
import { changeTransactions } from '@store/slices/finances.slice';
import { v4 as uuid } from 'uuid';
import {
	inputAmount,
	parseAmount,
	useFinanceStore
} from '../Settings/settingsHelpers';

export type TransactionRow = {
	type: TransactionType;
	categoryId: string;
	subcategoryId: string;
	amount: string;
	withdrawnCapital: string;
	comment: string;
	planned: boolean;
};
export type TransactionFields = { period: string; rows: TransactionRow[] };

export const useChangeTransactions = () => {
	const store = useFinanceStore();
	return (change: Parameters<typeof changeTransactions>[0]) => {
		const before = store.getState().wallet;
		store.dispatch(changeTransactions(change));
		return before !== store.getState().wallet;
	};
};

export const categoryTypeFor = (type: TransactionType) =>
	type === 'investmentWithdrawal' ? 'investment' : type;

export const makeRow = (
	type: TransactionType,
	entry?: FinanceTransaction
): TransactionRow => ({
	type,
	categoryId: entry && entry.type !== 'adjustment' ? entry.categoryId : '',
	subcategoryId:
		entry && entry.type !== 'adjustment' ? (entry.subcategoryId ?? '') : '',
	amount: entry ? inputAmount(entry.amount) : '',
	withdrawnCapital:
		entry?.type === 'investmentWithdrawal'
			? inputAmount(entry.withdrawnCapital)
			: '',
	comment: entry?.comment ?? '',
	planned: entry?.status === 'planned'
});

export const validAmount = (type: TransactionType, text: string) => {
	const value = parseAmount(text);
	if (value === null) {
		return false;
	}
	if (type === 'adjustment') {
		return value !== 0;
	}
	return type === 'investmentWithdrawal' ? value >= 0 : value > 0;
};

export const buildEntry = (
	row: TransactionRow,
	period: string,
	original?: FinanceTransaction
): FinanceTransaction => {
	const now = new Date().toISOString();
	const base = {
		id: original?.id ?? uuid(),
		period,
		createdAt: original?.createdAt ?? now,
		updatedAt: now,
		comment: row.comment.trim() || null,
		amount: parseAmount(row.amount) ?? NaN
	};
	if (row.type === 'adjustment') {
		return {
			...base,
			type: 'adjustment',
			status: 'completed',
			recurringTransactionId: null
		};
	}
	const status: FinanceTransaction['status'] = row.planned
		? 'planned'
		: 'completed';
	const fields = {
		...base,
		categoryId: row.categoryId,
		subcategoryId: row.subcategoryId || null,
		status,
		recurringTransactionId: original?.recurringTransactionId ?? null
	};
	return row.type === 'investmentWithdrawal'
		? {
				...fields,
				type: row.type,
				withdrawnCapital: parseAmount(row.withdrawnCapital) ?? NaN
			}
		: { ...fields, type: row.type };
};
