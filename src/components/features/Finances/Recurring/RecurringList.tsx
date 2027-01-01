import type { FinanceData, RecurringTransaction } from '@interfaces/finance';
import { Button } from '@components/ui/Buttons';
import { useConfirmation } from '@components/ui/ConfirmationModal';
import Header from '@components/ui/Header';
import Modal from '@components/ui/Modal';
import ModalBox from '@components/ui/ModalBox';
import {
	PencilSquareIcon,
	PauseIcon,
	PlayIcon,
	StopIcon,
	PlusIcon
} from '@heroicons/react/24/outline';
import { useReturnFocus } from '@hooks/useReturnFocus';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { getWalletMonth } from '../FinanceSession';
import { formatFinanceMonth } from '../formatFinanceDate';
import { TransactionForm } from '../Transactions/TransactionForm';
import { useChangeRecurring } from './useChangeRecurring';

type Props = { wallet: FinanceData; canEdit: boolean };

export const RecurringList = ({ wallet, canEdit }: Props) => {
	const t = useTranslations('finances');
	const format = useFormatter();
	const [today] = useState(getWalletMonth);
	const [editor, setEditor] = useState<RecurringTransaction | null>();
	const [failed, setFailed] = useState(false);
	const confirm = useConfirmation();
	const change = useChangeRecurring();
	useReturnFocus(editor !== undefined);
	const categories = new Map(wallet.categories.map((c) => [c.id, c.name]));
	const templates = wallet.recurringTransactions;
	return (
		<div className="space-y-4">
			<div className="flex flex-wrap gap-2">
				{canEdit && (
					<Button
						className="max-w-max"
						icon={<PlusIcon />}
						onClick={() => setEditor(null)}
					>
						{t('recurring.add')}
					</Button>
				)}
			</div>
			{failed && <p role="alert">{t('config.failed')}</p>}
			{!templates.length ? (
				<p className="py-5 text-center">{t('recurring.empty')}</p>
			) : (
				<ul className="divide-y divide-green-dark/20 dark:divide-pistachio/20">
					{templates.map((s) => {
						const ended =
							s.ended || Boolean(s.endPeriod && s.endPeriod < today);
						const category = [
							categories.get(s.categoryId),
							categories.get(s.subcategoryId ?? '')
						]
							.filter(Boolean)
							.join(' / ');
						const name = s.comment || category;
						const toggle = s.active ? 'pause' : 'resume';
						const ToggleIcon = s.active ? PauseIcon : PlayIcon;
						return (
							<li
								key={s.id}
								className="grid items-center gap-3 py-4 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto]"
							>
								<div className="min-w-0 wrap-anywhere">
									<p className="font-bold">{name}</p>
									<p className="text-sm">
										{t(`transactions.types.${s.type}`)} · {category}
									</p>
								</div>
								<div className="space-y-1">
									<p className="font-bold tabular-nums">
										{format.number(s.amount / 100, {
											style: 'currency',
											currency: 'PLN'
										})}{' '}
										· {t('recurring.every', { count: s.intervalMonths })}
									</p>
									<p className="text-sm">
										{formatFinanceMonth(s.startPeriod)} –{' '}
										{s.endPeriod
											? formatFinanceMonth(s.endPeriod)
											: t('recurring.indefinite')}{' '}
										·{' '}
										{t(
											ended
												? 'recurring.ended'
												: s.active
													? 'recurring.active'
													: 'recurring.paused'
										)}
									</p>
								</div>
								{canEdit && !ended && (
									<div className="flex gap-2">
										<Button
											size="fit"
											className="size-9!"
											variant="secondary"
											aria-label={t('config.edit', { name })}
											title={t('config.edit', { name })}
											icon={<PencilSquareIcon />}
											onClick={() => setEditor(s)}
										/>
										<Button
											size="fit"
											className="size-9!"
											variant="secondary"
											aria-label={t(`recurring.${toggle}`, { name })}
											title={t(`recurring.${toggle}`, { name })}
											icon={<ToggleIcon />}
											onClick={() =>
												setFailed(!change({ kind: toggle, id: s.id, today }))
											}
										/>
										<Button
											size="fit"
											className="size-9!"
											variant="delete"
											aria-label={t('recurring.stop', { name })}
											title={t('recurring.stop', { name })}
											icon={<StopIcon />}
											onClick={async () => {
												if (
													await confirm({
														title: t('recurring.stop', { name }),
														content: t('recurring.confirm', { name }),
														variant: 'delete'
													})
												) {
													setFailed(!change({ kind: 'end', id: s.id, today }));
												}
											}}
										/>
									</div>
								)}
								{canEdit && ended && (
									<Button
										className="max-w-max"
										icon={<PlayIcon aria-hidden="true" />}
										onClick={async () => {
											if (
												await confirm({
													title: t('recurring.restore'),
													content: t('recurring.confirmRestore', { name })
												})
											) {
												setFailed(
													!change({ kind: 'restore', id: s.id, today })
												);
											}
										}}
									>
										{t('recurring.restore')}
									</Button>
								)}
							</li>
						);
					})}
				</ul>
			)}
			{canEdit && editor !== undefined && (
				<Modal>
					<ModalBox onClose={() => setEditor(undefined)}>
						<div className="max-h-[80dvh] space-y-4 overflow-auto p-1 text-green-dark dark:text-white">
							<Header
								as="h3"
								title={t(editor ? 'recurring.edit' : 'recurring.add')}
								className="pr-10"
							/>
							<TransactionForm
								wallet={wallet}
								series={editor}
								onClose={() => setEditor(undefined)}
							/>
						</div>
					</ModalBox>
				</Modal>
			)}
		</div>
	);
};
