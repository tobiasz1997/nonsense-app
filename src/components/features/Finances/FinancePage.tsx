import type { FinanceState } from '@store/slices/finances.slice';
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
import cx from 'classnames';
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
			<div className="flex flex-wrap items-center justify-between gap-3">
				<h1 className="na-title">{t('title')}</h1>
				<span className="inline-flex items-center gap-2 text-sm font-bold">
					<StatusIcon aria-hidden="true" className="size-4" />
					{t(closed ? 'closed' : signedIn ? 'owner' : 'readOnly')}
				</span>
			</div>
			<nav aria-label={t('navigation')} className="flex flex-wrap gap-2">
				{sections
					.filter((item) => signedIn || !item.ownerOnly)
					.map(({ key, icon: Icon }) => (
						<Link
							key={key}
							href={financeRoutes[key]}
							aria-current={section === key ? 'page' : undefined}
							className={cx(
								'inline-flex items-center gap-2 rounded-lg px-3 py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange',
								section === key
									? 'bg-green-dark text-yellow dark:bg-yellow dark:text-green-dark'
									: 'bg-pistachio hover:bg-green/40 dark:bg-zinc-800 dark:hover:bg-zinc-900'
							)}
						>
							<Icon className="size-5" aria-hidden="true" />
							{t(`sections.${key}`)}
						</Link>
					))}
			</nav>
			{wallet &&
			!restricted &&
			(section === 'add' ||
				section === 'history' ||
				section === 'recurring') ? (
				<section
					key={revision}
					className="space-y-4 rounded-xl bg-pistachio p-3 shadow-xl sm:p-5 dark:bg-zinc-800"
				>
					<div className="flex flex-wrap items-center justify-between gap-2">
						<h2 className="text-xl font-bold">{t(`sections.${section}`)}</h2>
						{dirty && (
							<Link
								className="text-sm font-bold underline"
								href={financeRoutes.summary}
							>
								{t('unsaved')}
							</Link>
						)}
					</div>
					{section === 'add' ? (
						<TransactionForm wallet={wallet} />
					) : section === 'recurring' ? (
						<RecurringList wallet={wallet} canEdit={signedIn} />
					) : (
						<TransactionHistory wallet={wallet} canEdit={signedIn} />
					)}
				</section>
			) : section === 'settings' && signedIn && !closed ? (
				<FinanceSettings />
			) : section === 'summary' && wallet ? (
				<>
					<FinanceSummary key={revision} wallet={wallet} />
					<section className="rounded-xl bg-pistachio p-4 shadow-xl dark:bg-zinc-800">
						<h2 className="mb-3 text-xl font-bold">{t('config.management')}</h2>
						<WalletPanel showOverview={false} />
					</section>
				</>
			) : (
				<section className="rounded-xl bg-pistachio px-5 py-10 text-center shadow-xl dark:bg-zinc-800 sm:py-14">
					<div className="mx-auto flex max-w-xl flex-col items-center gap-4">
						<WalletIcon
							aria-hidden="true"
							className="size-12 text-green-dark dark:text-yellow"
						/>
						<h2 className="text-2xl font-bold">
							{restricted ? t('restricted') : t(`sections.${section}`)}
						</h2>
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
				</section>
			)}
		</div>
	);
};
export default FinancePage;
