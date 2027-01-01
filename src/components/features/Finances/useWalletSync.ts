import type { FinanceData } from '@interfaces/finance';
import type { createFinanceStore } from '@store/store';
import { encryptWallet } from '@crypto/financeCrypto';
import { setWalletSync } from '@store/slices/finances.slice';
import { useEffect } from 'react';
import {
	createAzureStorage,
	StorageError
} from '../../../storage/azureStorage';

type Store = ReturnType<typeof createFinanceStore>;
type Snapshot = { wallet: FinanceData; key: CryptoKey };

export const walletStorage = createAzureStorage('finances');

export const useWalletSync = (store: Store, requireOwner: () => Snapshot) => {
	useEffect(() => {
		let active = true;
		let timer: ReturnType<typeof setTimeout> | undefined;

		const save = async () => {
			const { etag, walletRevision } = store.getState();
			const { wallet, key } = requireOwner();
			const isActive = () =>
				active && store.getState().walletRevision === walletRevision;
			const isCurrent = () =>
				store.getState().wallet === wallet && requireOwner().key === key;

			store.dispatch(setWalletSync({ sync: 'saving' }));
			try {
				const token = await encryptWallet(wallet, key);
				if (!isActive()) {
					return;
				}
				if (!isCurrent()) {
					store.dispatch(setWalletSync({ sync: 'ready' }));
					return;
				}
				const version = await walletStorage.save(token, etag);
				if (isActive()) {
					// Edits during the request must use the newly returned version.
					store.dispatch(
						setWalletSync({ sync: 'ready', etag: version, dirty: !isCurrent() })
					);
				}
			} catch (error) {
				if (isActive()) {
					const conflict =
						error instanceof StorageError && error.status === 412;
					store.dispatch(
						setWalletSync({ sync: conflict ? 'conflict' : 'error' })
					);
				}
			}
		};

		const schedule = () => {
			clearTimeout(timer);
			const { owner, wallet, dirty, sync } = store.getState();
			if (owner && wallet && dirty && sync === 'ready') {
				timer = setTimeout(save, 2000);
			}
		};

		schedule();
		const unsubscribe = store.subscribe(schedule);
		return () => {
			active = false;
			clearTimeout(timer);
			unsubscribe();
		};
	}, [store, requireOwner]);
};
