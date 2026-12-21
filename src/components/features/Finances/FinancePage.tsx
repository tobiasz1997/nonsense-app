import type { FinanceState } from '@store/slices/finances.slice';
import { ButtonGroup } from '@components/ui/Buttons';
import CustomBox from '@components/ui/CustomBox';
import Header from '@components/ui/Header';
import Loader from '@components/ui/Loader';
import {
	WalletIcon,
	ChartBarIcon,
	PlusCircleIcon,
	ListBulletIcon,
	ArrowPathIcon,
	Cog6ToothIcon,
	LockClosedIcon,
	LockOpenIcon
} from '@heroicons/react/24/outline';
import { financeRoutes } from '@routes/app.routes';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Image from 'next/image';
import Link from 'next/link';
import { useSelector } from 'react-redux';
import { RecurringList } from './Recurring/RecurringList';
import { FinanceSettings } from './Settings/FinanceSettings';
import { FinanceSummary } from './Summary/FinanceSummary';
import { TransactionForm } from './Transactions/TransactionForm';
import { TransactionHistory } from './Transactions/TransactionHistory';
import { WalletPanel } from './WalletPanel';

type Section = keyof typeof financeRoutes;
type Props = { section: Section };

const sections = [
	{ key: 'summary', icon: ChartBarIcon, ownerOnly: false },
	{ key: 'add', icon: PlusCircleIcon, ownerOnly: true },
	{ key: 'history', icon: ListBulletIcon, ownerOnly: false },
	{ key: 'recurring', icon: ArrowPathIcon, ownerOnly: false },
	{ key: 'settings', icon: Cog6ToothIcon, ownerOnly: true }
] as const;

const FinancePage = ({ section }: Props) => {
	const t = useTranslations('finances');
	const { status } = useSession();
	const signedIn = useSelector((state: FinanceState) => Boolean(state.owner));
	const wallet = useSelector((state: FinanceState) => state.wallet);
	const dirty = useSelector((state: FinanceState) => state.dirty);
	const revision = useSelector((state: FinanceState) => state.walletRevision);
	const closed = !wallet;
	const StatusIcon = closed ? LockClosedIcon : LockOpenIcon;
	const restricted =
		!signedIn &&
		sections.some((item) => item.key === section && item.ownerOnly);

	if (status === 'loading') {
		return <Loader />;
	}

	return (
		<div className="na-p-page space-y-5 text-green-dark dark:text-pistachio">
			<Header title={t('title')}>
				<span className="inline-flex items-center gap-2 text-sm font-bold">
					<StatusIcon aria-hidden="true" className="size-4" />
					{t(closed ? 'closed' : signedIn ? 'owner' : 'readOnly')}
				</span>
			</Header>
			<ButtonGroup
				fullWidth
				aria-label={t('navigation')}
				value={section}
				items={sections
					.filter((item) => signedIn || !item.ownerOnly)
					.map(({ key, icon }) => ({
						value: key,
						icon,
						href: financeRoutes[key],
						label: t(`sections.${key}`)
					}))}
			/>
			{wallet &&
			!restricted &&
			(section === 'add' ||
				section === 'history' ||
				section === 'recurring') ? (
				<CustomBox
					key={revision}
					className="space-y-4 max-sm:p-3 dark:bg-zinc-800!"
					header={
						<div className="flex flex-wrap items-center justify-between gap-2">
							<Header as="h2" title={t(`sections.${section}`)} />
							{dirty && (
								<Link
									className="text-sm font-bold underline"
									href={financeRoutes.summary}
								>
									{t('unsaved')}
								</Link>
							)}
						</div>
					}
				>
					{section === 'add' ? (
						<TransactionForm wallet={wallet} />
					) : section === 'recurring' ? (
						<RecurringList wallet={wallet} canEdit={signedIn} />
					) : (
						<TransactionHistory wallet={wallet} canEdit={signedIn} />
					)}
				</CustomBox>
			) : section === 'settings' && signedIn && !closed ? (
				<FinanceSettings />
			) : section === 'summary' && wallet ? (
				<>
					<FinanceSummary key={revision} wallet={wallet} />
					<CustomBox
						className="p-4! dark:bg-zinc-800!"
						header={
							<Header as="h2" title={t('config.management')} className="mb-3" />
						}
					>
						<WalletPanel showOverview={false} />
					</CustomBox>
				</>
			) : (
				<CustomBox className="py-10 text-center dark:bg-zinc-800! sm:py-14">
					<div className="mx-auto flex max-w-xl flex-col items-center gap-4">
						<WalletIcon
							aria-hidden="true"
							className="size-12 text-green-dark dark:text-yellow"
						/>
						<Header
							as="h2"
							title={restricted ? t('restricted') : t(`sections.${section}`)}
						/>
						{closed ? (
							<>
								<p>{t(signedIn ? 'ownerHint' : 'guestHint')}</p>
								{!signedIn && (
									<Link
										href={{
											pathname: '/login',
											query: { callbackUrl: financeRoutes[section] }
										}}
										className="inline-flex items-center gap-3 rounded-lg bg-green-dark px-5 py-3 font-bold text-yellow hover:bg-green-dark/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
									>
										<Image src="/microsoft.svg" alt="" width={20} height={20} />
										{t('signIn')}
									</Link>
								)}
							</>
						) : restricted ? (
							<Link className="underline" href={financeRoutes.summary}>
								{t('sections.summary')}
							</Link>
						) : section !== 'summary' && section !== 'settings' ? (
							<p>{t('upcoming')}</p>
						) : null}
						{!restricted && <WalletPanel />}
					</div>
				</CustomBox>
			)}
		</div>
	);
};
export default FinancePage;
