import type { RootState } from '@store/store';
import type { PropsWithChildren } from 'react';
import { FinanceSignOutContext } from '@components/features/Finances/FinanceSession';
import { useConfirmation } from '@components/ui/ConfirmationModal';
import { loadTasks, setTaskScope } from '@store/slices/tasks.slice';
import { useAppDispatch, useAppSelector } from '@store/store';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useContext, useEffect } from 'react';
import { useStore } from 'react-redux';

export const useTaskScope = () => {
	const { data, status } = useSession();
	if (status === 'unauthenticated') {
		return null;
	}
	if (status === 'authenticated' && data?.user?.id && data.user.tenantId) {
		return `${data.user.tenantId}:${data.user.id}`;
	}
	return undefined;
};

export const TasksSession = ({
	active,
	children
}: PropsWithChildren<{ active: boolean }>) => {
	const t = useTranslations('tasks');
	const scope = useTaskScope();
	const dispatch = useAppDispatch();
	const store = useStore<RootState>();
	const dirty = useAppSelector((state) => state.tasksSlice.dirty);
	const confirm = useConfirmation();
	const confirmFinanceSignOut = useContext(FinanceSignOutContext);

	useEffect(() => {
		dispatch(setTaskScope(scope));
		if (
			active &&
			scope !== undefined &&
			store.getState().tasksSlice.sync === 'idle'
		) {
			dispatch(loadTasks());
		}
	}, [active, scope, dispatch, store]);

	useEffect(() => {
		if (!dirty) {
			return;
		}
		const warn = (event: BeforeUnloadEvent) => {
			event.preventDefault();
			event.returnValue = true;
		};
		window.addEventListener('beforeunload', warn);
		return () => window.removeEventListener('beforeunload', warn);
	}, [dirty]);

	const handleSignOut = async () => {
		const tasks = store.getState().tasksSlice;
		if (
			tasks.scope &&
			tasks.dirty &&
			!(await confirm({
				title: t('sync.discardTitle'),
				content: t('sync.discard'),
				variant: 'delete'
			}))
		) {
			return false;
		}
		return confirmFinanceSignOut();
	};

	return (
		<FinanceSignOutContext.Provider value={handleSignOut}>
			{children}
		</FinanceSignOutContext.Provider>
	);
};
