import type { FinanceData, FinanceTransaction } from '@interfaces/finance';
import { Button } from '@components/ui/Buttons';
import { useConfirmation } from '@components/ui/ConfirmationModal';
import Header from '@components/ui/Header';
import Modal from '@components/ui/Modal';
import ModalBox from '@components/ui/ModalBox';
import Pagination from '@components/ui/Pagination';
import {
	PencilSquareIcon,
	TrashIcon,
	CheckIcon
} from '@heroicons/react/24/outline';
import { useReturnFocus } from '@hooks/useReturnFocus';
import { useFormatter, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { cashChange } from '../financeSelectors';
import { getWalletMonth } from '../FinanceSession';
import { formatFinanceMonth } from '../formatFinanceDate';
import {
	monthAt,
	monthIndex,
	transactionsThrough
} from '../Recurring/recurringHelpers';
import { useChangeRecurring } from '../Recurring/useChangeRecurring';
import {
	filterHistory,
	HistoryFilters,
	initialFilters
} from './HistoryFilters';
import { TransactionForm } from './TransactionForm';
import { useChangeTransactions } from './transactionHelpers';
import { TransactionSummary } from './TransactionSummary';

type Props = { wallet: FinanceData; canEdit: boolean };
const PAGE_SIZE = 20;

export const TransactionHistory = ({ wallet, canEdit }: Props) => {
	const t = useTranslations('finances');
	const format = useFormatter();
	const [filters, setFilters] = useState(initialFilters);
	const [page, setPage] = useState(1);
	const [editing, setEditing] = useState<FinanceTransaction | null>(null);
	const [failed, setFailed] = useState(false);
	const [deleting, setDeleting] = useState<FinanceTransaction | null>(null);
	const [through, setThrough] = useState(() =>
		monthAt(Math.min(119999, monthIndex(getWalletMonth()) + 11))
	);
	const confirm = useConfirmation();
	const series = useChangeRecurring();
	const change = useChangeTransactions();
	useReturnFocus(Boolean(editing || deleting));
	const categories = useMemo(
		() => new Map(wallet.categories.map((c) => [c.id, c.name])),
		[wallet.categories]
	);
	const entries = useMemo(
		() => transactionsThrough(wallet, through),
		[wallet, through]
	);
	const items = useMemo(
		() => filterHistory(entries, filters),
		[entries, filters]
	);
	const currentPage = Math.max(
		1,
		Math.min(page, Math.ceil(items.length / PAGE_SIZE))
	);
	const money = (amount: number) =>
		format.number(amount / 100, { style: 'currency', currency: 'PLN' });

	const handleDelete = async (entry: FinanceTransaction) => {
		if (entry.recurringTransactionId && entry.status === 'planned') {
			setDeleting(entry);
			return;
		}
		if (
			await confirm({
				title: t('transactions.deleteTitle'),
				content: t('transactions.confirmDelete', {
					period: formatFinanceMonth(entry.period),
					amount: money(entry.amount)
				}),
				variant: 'delete'
			})
		) {
			setFailed(
				entry.recurringTransactionId
					? !series({ kind: 'remove', entry, following: false })
					: !change({ kind: 'delete', id: entry.id })
			);
		}
	};
	const handleComplete = (entry: FinanceTransaction) => {
		if (entry.status === 'planned') {
			const completed = {
				...entry,
				status: 'completed' as const,
				updatedAt: new Date().toISOString()
			};
			setFailed(
				entry.recurringTransactionId
					? !series({ kind: 'update', entry: completed, following: false })
					: !change({ kind: 'edit', entry: completed })
			);
		}
	};
	const handleExtend = async (months: number) => {
		const next = monthAt(Math.min(119999, monthIndex(through) + months));
		if (
			await confirm({
				title: t('recurring.extendTitle'),
				content: t('recurring.confirmExtend', {
					period: formatFinanceMonth(next)
				})
			})
		) {
			setThrough(next);
			setPage(1);
		}
	};
	return (
		<div className="space-y-4">
			{wallet.recurringTransactions.length > 0 && (
				<div className="flex flex-wrap items-center gap-3">
					<span>
						{t('recurring.through', { period: formatFinanceMonth(through) })}
					</span>
					{through < '9999-12' && (
						<>
							<Button
								size="small"
								className="max-w-max"
								onClick={() => handleExtend(1)}
							>
								{t('recurring.moreMonth')}
							</Button>
							<Button
								size="small"
								className="max-w-max"
								onClick={() => handleExtend(12)}
							>
								{t('recurring.more')}
							</Button>
						</>
					)}
				</div>
			)}
			<HistoryFilters
				entries={entries}
				categories={wallet.categories}
				filters={filters}
				onChange={(value) => {
					setFilters(value);
					setPage(1);
				}}
			/>
			<div className="flex flex-wrap items-center justify-between gap-2">
				<Header
					as="h3"
					title={t('transactions.count', { count: items.length })}
				/>
			</div>
			<TransactionSummary entries={items} />
			{failed && <p role="alert">{t('config.failed')}</p>}
			{!items.length && (
				<p className="py-5 text-center">
					{t(entries.length ? 'transactions.noMatches' : 'transactions.empty')}
				</p>
			)}
			<ul className="divide-y divide-green-dark/20 dark:divide-pistachio/20">
				{items
					.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
					.map((entry) => {
						const category =
							entry.type === 'adjustment'
								? ''
								: [
										categories.get(entry.categoryId),
										categories.get(entry.subcategoryId ?? '')
									]
										.filter(Boolean)
										.join(' / ');
						const label =
							entry.comment || category || formatFinanceMonth(entry.period);
						return (
							<li
								key={entry.id}
								className="grid items-center gap-2 py-3 sm:grid-cols-[7rem_1fr_auto] lg:grid-cols-[7rem_1fr_12rem_auto]"
							>
								<div>
									<time dateTime={entry.period} className="font-bold">
										{formatFinanceMonth(entry.period)}
									</time>
									<div className="text-sm">
										{t(`transactions.${entry.status}`)}
										{entry.recurringTransactionId && (
											<p>{t('sections.recurring')}</p>
										)}
									</div>
								</div>
								<div className="min-w-0 wrap-anywhere">
									<p className="text-sm">
										{t(`transactions.types.${entry.type}`)}
									</p>
									<p className="font-bold">{category}</p>
									{entry.comment && <p>{entry.comment}</p>}
								</div>
								<div className="tabular-nums sm:text-right">
									<p className="font-bold">{money(cashChange(entry))}</p>
									{entry.type === 'investmentWithdrawal' && (
										<p className="text-sm">
											{t('transactions.result')}{' '}
											{money(entry.amount - entry.withdrawnCapital)}
										</p>
									)}
								</div>
								{canEdit && (
									<div className="flex gap-2 sm:col-span-3 sm:justify-end lg:col-span-1">
										{entry.status === 'planned' && (
											<Button
												size="fit"
												className="size-9!"
												aria-label={t('transactions.complete', { name: label })}
												title={t('transactions.complete', { name: label })}
												icon={<CheckIcon />}
												onClick={() => handleComplete(entry)}
											/>
										)}
										<Button
											size="fit"
											className="size-9!"
											variant="secondary"
											aria-label={t('config.edit', { name: label })}
											icon={<PencilSquareIcon />}
											onClick={() => setEditing(entry)}
										/>
										<Button
											size="fit"
											className="size-9!"
											variant="delete"
											aria-label={t('config.delete', { name: label })}
											icon={<TrashIcon />}
											onClick={() => handleDelete(entry)}
										/>
									</div>
								)}
							</li>
						);
					})}
			</ul>
			<Pagination
				itemCount={items.length}
				pageSize={PAGE_SIZE}
				page={currentPage}
				setPage={setPage}
			/>
			{deleting && canEdit && (
				<Modal>
					<ModalBox onClose={() => setDeleting(null)}>
						<div className="space-y-3 text-green-dark dark:text-white">
							<Header
								as="h3"
								title={t('transactions.confirmDelete', {
									period: formatFinanceMonth(deleting.period),
									amount: money(deleting.amount)
								})}
								className="pr-10"
							/>
							{[false, true].map((following) => (
								<Button
									key={String(following)}
									variant="delete"
									onClick={() => {
										setFailed(
											!series({ kind: 'remove', entry: deleting, following })
										);
										setDeleting(null);
									}}
								>
									{t(following ? 'recurring.following' : 'recurring.one')}
								</Button>
							))}
							<Button variant="secondary" onClick={() => setDeleting(null)}>
								{t('transactions.cancel')}
							</Button>
						</div>
					</ModalBox>
				</Modal>
			)}
			{editing && canEdit && (
				<Modal>
					<ModalBox onClose={() => setEditing(null)}>
						<div className="max-h-[80dvh] space-y-4 overflow-auto p-1 text-green-dark dark:text-white">
							<Header
								as="h3"
								title={t('transactions.edit')}
								className="pr-10"
							/>
							<TransactionForm
								wallet={wallet}
								original={editing}
								onClose={() => setEditing(null)}
							/>
						</div>
					</ModalBox>
				</Modal>
			)}
		</div>
	);
};
