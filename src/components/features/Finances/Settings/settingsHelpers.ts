import type { FinanceCategory, FinanceData } from '@interfaces/finance';
import type { createFinanceStore } from '@store/store';
import { saveFinanceSettings } from '@store/slices/finances.slice';
import { useStore } from 'react-redux';

type Change = Parameters<typeof saveFinanceSettings>[0];

export const useFinanceStore =
	useStore.withTypes<ReturnType<typeof createFinanceStore>>();

export const useSaveSettings = () => {
	const store = useFinanceStore();
	return (change: Change) => {
		const before = store.getState().wallet;
		store.dispatch(saveFinanceSettings(change));
		return before !== store.getState().wallet;
	};
};

export const parseAmount = (text: string) => {
	const trimmed = text.trim();
	if (
		!/^-?(?:\d+|\d{1,3}(?:[\u00a0\u202f ]\d{3})+)(?:[,.]\d{1,2})?$/.test(
			trimmed
		)
	) {
		return null;
	}
	const normalized = trimmed.replace(/[\u00a0\u202f ]/g, '');
	const [whole, fraction = ''] = normalized.split(/[,.]/);
	const amount = Number(whole + fraction.padEnd(2, '0'));
	return Number.isSafeInteger(amount) ? amount : null;
};

export const inputAmount = (amount: number) => {
	const digits = Math.abs(amount).toString().padStart(3, '0');
	return (amount < 0 ? '-' : '') + digits.slice(0, -2) + ',' + digits.slice(-2);
};

export const ordered = (items: FinanceCategory[]) =>
	items.toSorted((a, b) => a.order - b.order);

export const categoryColor = (color: string | null) =>
	color && /^#[\da-f]{6}$/i.test(color) ? color : null;

export const usedCategoryIds = (wallet: FinanceData) => {
	const ids = new Set<string>();
	for (const category of wallet.categories) {
		if (category.parentId) {
			ids.add(category.parentId);
		}
	}
	for (const item of [
		...wallet.openingBalance.investments,
		...wallet.transactions,
		...wallet.recurringTransactions
	]) {
		if ('categoryId' in item) {
			ids.add(item.categoryId);
			if (item.subcategoryId) {
				ids.add(item.subcategoryId);
			}
		}
	}
	return ids;
};
