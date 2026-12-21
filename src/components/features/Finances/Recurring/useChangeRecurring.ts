import { changeRecurring } from '@store/slices/finances.slice';
import type { SeriesChange } from './recurringHelpers';
import { useFinanceStore } from '../Settings/settingsHelpers';

export const useChangeRecurring = () => {
	const store = useFinanceStore();
	return (change: SeriesChange) => {
		const before = store.getState().wallet;
		store.dispatch(changeRecurring(change));
		return before !== store.getState().wallet;
	};
};
