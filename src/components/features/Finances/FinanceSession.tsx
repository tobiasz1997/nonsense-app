import type { FinanceData } from '@interfaces/finance';
import type { createFinanceStore } from '@store/store';
import type { PropsWithChildren } from 'react';
import { useConfirmation } from '@components/ui/ConfirmationModal';
import { encryptWallet, WalletError } from '@crypto/financeCrypto';
import {
	openWallet,
	closeWallet,
	markWalletChanged,
	markWalletExported
} from '@store/slices/finances.slice';
import { useTranslations } from 'next-intl';
import { createContext, useContext, useEffect, useMemo } from 'react';
import { isFinanceData } from './financeValidators';
import { useWalletSync } from './useWalletSync';

type Store = ReturnType<typeof createFinanceStore>;
type Session = ReturnType<typeof createWalletSession>;
export type WalletBackup = { token: string; confirm: () => void };

const SessionContext = createContext<Session | null>(null);
export const FinanceSignOutContext = createContext<() => Promise<boolean>>(
	async () => true
);

export const getWalletMonth = () =>
	new Intl.DateTimeFormat('sv-SE', {
		year: 'numeric',
		month: '2-digit',
		timeZone: 'Europe/Warsaw'
	}).format(new Date());

export const FinanceSession = ({
	store,
	children
}: PropsWithChildren<{ store: Store }>) => {
	const t = useTranslations('finances');
	const session = useMemo(() => createWalletSession(store), [store]);
	const confirm = useConfirmation();
	useWalletSync(store, session.requireOwner);

	useEffect(() => {
		const warn = (event: BeforeUnloadEvent) => {
			if (store.getState().dirty) {
				event.preventDefault();
				event.returnValue = true;
			}
		};
		const update = () => {
			if (store.getState().dirty) {
				window.addEventListener('beforeunload', warn);
			} else {
				window.removeEventListener('beforeunload', warn);
			}
		};
		update();
		const unsubscribe = store.subscribe(update);
		return () => {
			unsubscribe();
			window.removeEventListener('beforeunload', warn);
		};
	}, [store]);

	const handleSignOut = async () => {
		if (
			store.getState().dirty &&
			!(await confirm({
				title: t('signOutTitle'),
				content: t('discard'),
				variant: 'delete'
			}))
		) {
			return false;
		}
		session.close();
		return true;
	};

	return (
		<FinanceSignOutContext.Provider value={handleSignOut}>
			<SessionContext.Provider value={session}>
				{children}
			</SessionContext.Provider>
		</FinanceSignOutContext.Provider>
	);
};

export const useFinanceSession = () => {
	const session = useContext(SessionContext);
	if (!session) {
		throw new Error('Missing FinanceSession');
	}
	return session;
};

export const createWalletSession = (store: Store) => {
	// The non-extractable password key belongs to this session only, never to Redux.
	let secret: CryptoKey | null = null;
	const requireOwner = () => {
		const { owner, wallet } = store.getState();
		if (!owner || !wallet || !secret) {
			throw new WalletError('invalid');
		}
		return { wallet, key: secret };
	};
	return {
		requireOwner,
		open: (
			data: FinanceData,
			key: CryptoKey,
			created: boolean,
			etag?: string
		) => {
			const { owner } = store.getState();
			if ((created && !owner) || !isFinanceData(data)) {
				throw new WalletError('invalid');
			}
			secret = owner ? key : null;
			store.dispatch(openWallet({ data, created, etag }));
		},
		changePassword: (key: CryptoKey) => {
			requireOwner();
			secret = key;
			store.dispatch(markWalletChanged());
		},
		prepareExport: async (): Promise<WalletBackup> => {
			const { wallet, key } = requireOwner();
			const token = await encryptWallet(wallet, key);
			const current = () =>
				store.getState().wallet === wallet && secret === key;
			if (!current()) {
				throw new WalletError('invalid');
			}
			return {
				token,
				confirm: () => {
					if (current()) {
						store.dispatch(markWalletExported(new Date().toISOString()));
					}
				}
			};
		},
		close: () => {
			secret = null;
			store.dispatch(closeWallet());
		}
	};
};
