import { FinanceSession } from '@components/features/Finances/FinanceSession';
import { TasksSession } from '@components/features/Todo/TasksSession';
import LayoutFull from '@components/layouts/LayoutFull';
import LayoutMinimal from '@components/layouts/LayoutMinimal';
import { ConfirmationProvider } from '@components/ui/ConfirmationModal';
import { LayoutType } from '@interfaces/layoutType';
import { appRoutes, financeRoutes } from '@routes/app.routes';
import { createFinanceStore } from '@store/store';
import { useSession } from 'next-auth/react';
import Head from 'next/head';
import { usePathname } from 'next/navigation';
import { FC, PropsWithChildren, useMemo } from 'react';
import { Provider } from 'react-redux';

type Props = {
	layoutType?: LayoutType;
};

const Layout: FC<PropsWithChildren<Props>> = (props) => {
	const pathName = usePathname();
	const { data: session, status } = useSession();
	const isFinancePage = Object.values(financeRoutes).includes(pathName ?? '');
	const identity = session?.user;
	const owner =
		status === 'authenticated' && identity?.tenantId && identity.id
			? `${identity.tenantId}:${identity.id}`
			: null;
	const financeStore = useMemo(() => createFinanceStore(owner), [owner]);

	const pageTitle = useMemo(() => {
		if (isFinancePage) {
			return appRoutes.finances.title;
		}
		return Object.values(appRoutes).find((x) => x.path === pathName)?.title;
	}, [pathName, isFinancePage]);

	const layout = () => {
		switch (props.layoutType) {
			case 'full':
				return (
					<LayoutFull>
						{isFinancePage ? (
							<Provider key={owner ?? 'guest'} store={financeStore}>
								{props.children}
							</Provider>
						) : (
							props.children
						)}
					</LayoutFull>
				);
			case 'minimal':
				return <LayoutMinimal>{props.children}</LayoutMinimal>;
			default:
				return <>{props.children}</>;
		}
	};

	return (
		<>
			<Head>
				<title>{`Nonsense App - ${pageTitle}`}</title>
			</Head>
			<ConfirmationProvider>
				<FinanceSession store={financeStore}>
					<TasksSession active={pathName === appRoutes.tasks.path}>
						{layout()}
					</TasksSession>
				</FinanceSession>
			</ConfirmationProvider>
		</>
	);
};

export default Layout;
