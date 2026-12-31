import type { SeriesChange } from '@components/features/Finances/Recurring/recurringHelpers';
import type { FinanceData, FinanceTransaction } from '@interfaces/finance';
import type { PayloadAction } from '@reduxjs/toolkit';
import { isFinanceData } from '@components/features/Finances/financeValidators';
import { applySeriesChange } from '@components/features/Finances/Recurring/recurringHelpers';
import { createSlice } from '@reduxjs/toolkit';

export type FinanceState = {
	wallet: FinanceData | null;
	owner: string | null;
	dirty: boolean;
	sync: 'local' | 'ready' | 'saving' | 'error' | 'conflict';
	etag: string | null;
	lastExport: string | null;
	walletRevision: number;
};

type WalletOpen = { data: FinanceData; created: boolean; etag?: string };
type WalletSync = {
	sync: FinanceState['sync'];
	etag?: string | null;
	dirty?: boolean;
};

type TransactionChange =
	| {
			kind: 'add';
			entries: FinanceTransaction[];
			categories: FinanceData['categories'];
	  }
	| { kind: 'edit'; entry: FinanceTransaction }
	| { kind: 'delete'; id: string };

type SettingsChange =
	| { field: 'settings'; value: FinanceData['settings'] }
	| { field: 'categories'; value: FinanceData['categories'] }
	| { field: 'openingBalance'; value: FinanceData['openingBalance'] }
	| {
			field: 'adjustment';
			value: Extract<FinanceTransaction, { type: 'adjustment' }>;
	  };

export const initialFinanceState: FinanceState = {
	wallet: null,
	owner: null,
	dirty: false,
	sync: 'local',
	etag: null,
	lastExport: null,
	walletRevision: 0
};

const financesSlice = createSlice({
	name: 'finances',
	initialState: initialFinanceState,
	reducers: {
		openWallet: (state, { payload }: PayloadAction<WalletOpen>) => {
			if ((!payload.created || state.owner) && isFinanceData(payload.data)) {
				return {
					...initialFinanceState,
					wallet: payload.data,
					owner: state.owner,
					walletRevision: state.walletRevision + 1,
					dirty: payload.created,
					sync: payload.created || payload.etag ? 'ready' : 'local',
					etag: payload.etag ?? null
				};
			}
		},
		saveFinanceSettings: (
			state,
			{ payload }: PayloadAction<SettingsChange>
		) => {
			const { wallet, owner } = state;
			if (!wallet || !owner) {
				return;
			}
			const updated =
				payload.field === 'adjustment'
					? { ...wallet, transactions: [...wallet.transactions, payload.value] }
					: { ...wallet, [payload.field]: payload.value };
			if (isFinanceData(updated)) {
				state.wallet = updated;
				state.dirty = true;
			}
		},
		changeTransactions: (
			state,
			{ payload }: PayloadAction<TransactionChange>
		) => {
			const { wallet, owner } = state;
			if (!owner || !wallet) {
				return;
			}
			const updated = { ...wallet };
			if (payload.kind === 'add') {
				if (
					!payload.entries.length ||
					payload.entries.some(
						(entry) =>
							entry.type === 'adjustment' ||
							entry.recurringTransactionId !== null
					)
				) {
					return;
				}
				updated.categories = [...wallet.categories, ...payload.categories];
				updated.transactions = [...wallet.transactions, ...payload.entries];
			} else {
				const id = payload.kind === 'delete' ? payload.id : payload.entry.id;
				const original = wallet.transactions.find((entry) => entry.id === id);
				if (!original || original.recurringTransactionId) {
					return;
				}
				if (payload.kind === 'delete') {
					updated.transactions = wallet.transactions.filter(
						(entry) => entry.id !== id
					);
				} else {
					const { entry } = payload;
					if (
						entry.createdAt !== original.createdAt ||
						entry.recurringTransactionId !== original.recurringTransactionId ||
						(entry.type === 'adjustment') !== (original.type === 'adjustment')
					) {
						return;
					}
					updated.transactions = wallet.transactions.map((row) =>
						row.id === id ? entry : row
					);
				}
			}
			if (isFinanceData(updated)) {
				state.wallet = updated;
				state.dirty = true;
			}
		},
		changeRecurring: (state, { payload }: PayloadAction<SeriesChange>) => {
			if (!state.owner || !state.wallet) {
				return;
			}
			const updated = applySeriesChange(state.wallet, payload);
			if (updated && isFinanceData(updated)) {
				state.wallet = updated;
				state.dirty = true;
			}
		},
		markWalletChanged: (state) => {
			if (state.owner && state.wallet) {
				state.dirty = true;
			}
		},
		markWalletExported: (state, { payload }: PayloadAction<string>) => {
			if (state.owner && state.wallet) {
				if (state.sync === 'local') {
					state.dirty = false;
				}
				state.lastExport = payload;
			}
		},
		setWalletSync: (state, { payload }: PayloadAction<WalletSync>) => {
			if (state.owner && state.wallet) {
				Object.assign(state, payload);
			}
		},
		closeWallet: (state) => ({
			...initialFinanceState,
			owner: state.owner,
			walletRevision: state.walletRevision + 1
		})
	}
});

export const {
	openWallet,
	saveFinanceSettings,
	changeTransactions,
	changeRecurring,
	closeWallet,
	markWalletChanged,
	markWalletExported,
	setWalletSync
} = financesSlice.actions;
export default financesSlice.reducer;
