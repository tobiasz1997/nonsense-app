import type { FinanceData, Period } from '@interfaces/finance';
import { validate as isUuid } from 'uuid';

type Row = Record<string, unknown>;

export const categoryTypes = [
	'income',
	'businessExpense',
	'expense',
	'investment'
] as const;
export const entryTypes = [...categoryTypes, 'investmentWithdrawal'] as const;
export const chartRanges = ['3M', '6M', '12M', 'YTD', 'ALL'] as const;

export const isPeriod = (value: unknown): value is Period =>
	typeof value === 'string' && /^[0-9]{4}-(0[1-9]|1[0-2])$/.test(value);

export const isFinanceData = (value: unknown): value is FinanceData => {
	if (!isRow(value) || value.version !== 1) {
		return false;
	}
	const {
		settings,
		openingBalance,
		categories,
		transactions,
		recurringTransactions
	} = value;
	if (
		!isRow(settings) ||
		!oneOf(settings.defaultTransactionType, entryTypes) ||
		!oneOf(settings.chartRange, chartRanges) ||
		(settings.cashReserve !== undefined &&
			(!integer(settings.cashReserve) || settings.cashReserve < 0)) ||
		(settings.foreignCash !== undefined &&
			(!integer(settings.foreignCash) || settings.foreignCash < 0)) ||
		(settings.showFreeCash !== undefined &&
			typeof settings.showFreeCash !== 'boolean') ||
		(settings.showCashReserve !== undefined &&
			typeof settings.showCashReserve !== 'boolean') ||
		(settings.showForeignCash !== undefined &&
			typeof settings.showForeignCash !== 'boolean') ||
		!isRow(openingBalance) ||
		!isPeriod(openingBalance.startPeriod) ||
		!integer(openingBalance.cash) ||
		!rows(openingBalance.investments) ||
		!rows(categories) ||
		!rows(transactions) ||
		!rows(recurringTransactions)
	) {
		return false;
	}

	const start = openingBalance.startPeriod;
	const ids = new Set<string>();
	const validId = ({ id }: Row) => {
		if (typeof id !== 'string' || !isUuid(id) || ids.has(id)) {
			return false;
		}
		ids.add(id);
		return true;
	};
	const byId = new Map(categories.map((item) => [item.id, item]));
	for (const item of categories) {
		const parent = byId.get(item.parentId);
		if (
			!validId(item) ||
			!oneOf(item.type, categoryTypes) ||
			typeof item.name !== 'string' ||
			!item.name.trim() ||
			!nullableText(item.color) ||
			!nullableText(item.icon) ||
			!integer(item.order) ||
			item.order < 0 ||
			typeof item.archived !== 'boolean' ||
			(item.parentId !== null &&
				(parent?.parentId !== null || parent.type !== item.type))
		) {
			return false;
		}
	}

	const matchesCategory = (item: Row, type: unknown) => {
		const parent = byId.get(item.categoryId);
		return (
			parent?.parentId === null &&
			parent.type === type &&
			(item.subcategoryId === null ||
				byId.get(item.subcategoryId)?.parentId === parent.id)
		);
	};
	if (
		!openingBalance.investments.every(
			(item) =>
				validId(item) &&
				positive(item.amount) &&
				matchesCategory(item, 'investment')
		)
	) {
		return false;
	}

	const validEntry = (item: Row) => {
		const withdrawal = item.type === 'investmentWithdrawal';
		return (
			oneOf(item.type, entryTypes) &&
			nullableText(item.comment) &&
			matchesCategory(item, withdrawal ? 'investment' : item.type) &&
			(withdrawal
				? integer(item.amount) &&
					item.amount >= 0 &&
					positive(item.withdrawnCapital)
				: positive(item.amount))
		);
	};
	const templates = new Map(
		recurringTransactions.map((item) => [item.id, item])
	);
	for (const item of recurringTransactions) {
		const { startPeriod, endPeriod, excludedPeriods } = item;
		if (
			!validId(item) ||
			!validEntry(item) ||
			!isPeriod(startPeriod) ||
			startPeriod < start ||
			(endPeriod !== null &&
				(!isPeriod(endPeriod) || endPeriod < startPeriod)) ||
			!positive(item.intervalMonths) ||
			typeof item.active !== 'boolean' ||
			(item.createdAt !== undefined && !timestamp(item.createdAt)) ||
			(item.pausedFrom != null &&
				(!isPeriod(item.pausedFrom) || item.active || item.ended)) ||
			(item.plannedFrom !== undefined && !isPeriod(item.plannedFrom)) ||
			(item.ended !== undefined &&
				(typeof item.ended !== 'boolean' ||
					(item.ended && (item.active || !endPeriod)))) ||
			!Array.isArray(excludedPeriods) ||
			!excludedPeriods.every(
				(period) =>
					isPeriod(period) &&
					period >= startPeriod &&
					(endPeriod === null || period <= endPeriod)
			) ||
			new Set(excludedPeriods).size !== excludedPeriods.length
		) {
			return false;
		}
	}

	const seen = new Set<string>();
	for (const item of transactions) {
		const { period, recurringTransactionId, amount } = item;
		if (
			!validId(item) ||
			!isPeriod(period) ||
			period < start ||
			!timestamp(item.createdAt) ||
			!timestamp(item.updatedAt) ||
			Date.parse(item.updatedAt) < Date.parse(item.createdAt)
		) {
			return false;
		}
		if (item.type === 'adjustment') {
			if (
				!integer(amount) ||
				amount === 0 ||
				!nullableText(item.comment) ||
				item.status !== 'completed' ||
				recurringTransactionId !== null
			) {
				return false;
			}
			continue;
		}
		if (!validEntry(item) || !oneOf(item.status, ['planned', 'completed'])) {
			return false;
		}
		if (recurringTransactionId === null) {
			continue;
		}
		const template = templates.get(recurringTransactionId);
		if (!template || typeof recurringTransactionId !== 'string') {
			return false;
		}
		const key = recurringTransactionId + ':' + period;
		if (
			seen.has(key) ||
			(Array.isArray(template.excludedPeriods) &&
				template.excludedPeriods.includes(period))
		) {
			return false;
		}
		seen.add(key);
	}
	return true;
};

const isRow = (value: unknown): value is Row =>
	typeof value === 'object' && value !== null && !Array.isArray(value);
const rows = (value: unknown): value is Row[] =>
	Array.isArray(value) && value.every(isRow);
const nullableText = (value: unknown) =>
	value === null || typeof value === 'string';
const integer = (value: unknown): value is number =>
	typeof value === 'number' && Number.isSafeInteger(value);
const positive = (value: unknown): value is number =>
	integer(value) && value > 0;
const oneOf = (value: unknown, options: readonly string[]) =>
	typeof value === 'string' && options.includes(value);
const timestamp = (value: unknown): value is string =>
	typeof value === 'string' &&
	/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/.test(value) &&
	Number.isFinite(Date.parse(value)) &&
	new Date(value).toISOString() ===
		(value.length === 20 ? value.slice(0, -1) + '.000Z' : value);
