import type { FinanceState } from '@store/slices/finances.slice';
import { Button } from '@components/ui/Buttons';
import { useConfirmation } from '@components/ui/ConfirmationModal';
import Header from '@components/ui/Header';
import Modal from '@components/ui/Modal';
import ModalBox from '@components/ui/ModalBox';
import { WalletError } from '@crypto/financeCrypto';
import {
	ArrowDownTrayIcon,
	DocumentArrowUpIcon,
	KeyIcon,
	ClipboardDocumentIcon,
	PlusIcon,
	LockClosedIcon
} from '@heroicons/react/24/outline';
import { useReturnFocus } from '@hooks/useReturnFocus';
import { useFormatter, useTranslations } from 'next-intl';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import type { WalletBackup } from './FinanceSession';
import type { WalletMode } from './WalletForm';
import { selectFinanceMonths } from './financeSelectors';
import { getWalletMonth, useFinanceSession } from './FinanceSession';
import { formatFinanceDate, formatFinanceMonth } from './formatFinanceDate';
import { WalletForm } from './WalletForm';

export const WalletPanel = ({
	showUnsaved = true,
	showOverview = true
}: {
	showUnsaved?: boolean;
	showOverview?: boolean;
}) => {
	const t = useTranslations('finances');
	const format = useFormatter();
	const [mode, setMode] = useState<WalletMode | null>(null);
	const [backup, setBackup] = useState<WalletBackup | null>(null);
	const [message, setMessage] = useState('');
	const [busy, setBusy] = useState(false);
	const confirm = useConfirmation();
	const session = useFinanceSession();
	const wallet = useSelector((state: FinanceState) => state.wallet);
	const owner = useSelector((state: FinanceState) => state.owner);
	const dirty = useSelector((state: FinanceState) => state.dirty);
	const lastExport = useSelector((state: FinanceState) => state.lastExport);
	const lastExportDate = lastExport ? new Date(lastExport) : null;
	useReturnFocus(Boolean(mode || backup));
	const handleClose = async () => {
		if (
			!dirty ||
			(await confirm({
				title: t('close'),
				content: t('discard'),
				variant: 'delete'
			}))
		) {
			session.close();
			setMessage('');
		}
	};
	const handleExport = async () => {
		setBusy(true);
		setMessage('');
		try {
			setBackup(await session.prepareExport());
		} catch (error) {
			setMessage(
				t(
					error instanceof WalletError
						? `errors.${error.reason}`
						: 'errors.failed'
				)
			);
		} finally {
			setBusy(false);
		}
	};
	const handleDismiss = () => {
		setMode(null);
		setBackup(null);
		setMessage('');
	};
	const handleCopy = async () => {
		if (!backup) {
			return;
		}
		try {
			await navigator.clipboard.writeText(backup.token);
			backup.confirm();
			setMessage(t('copied'));
		} catch {
			setMessage(t('errors.copy'));
		}
	};
	const handleDownload = () => {
		if (!backup) {
			return;
		}
		const url = URL.createObjectURL(
			new Blob([backup.token], { type: 'application/octet-stream' })
		);
		const link = document.createElement('a');
		link.href = url;
		link.download =
			'nonsense-finances-' + new Date().toISOString().slice(0, 10) + '.enc';
		link.click();
		window.setTimeout(() => URL.revokeObjectURL(url), 30000);
		backup.confirm();
		setMessage(t('downloadStarted'));
	};
	return (
		<div className="w-full space-y-4">
			{wallet && (
				<>
					{showOverview && <WalletOverview />}
					{owner && (
						<div className="space-y-1 text-sm" aria-live="polite">
							{showUnsaved && dirty && (
								<p className="font-bold">{t('unsaved')}</p>
							)}
							{lastExportDate && (
								<p>
									{t('lastExport', {
										time: [
											formatFinanceDate(lastExportDate),
											format.dateTime(lastExportDate, {
												timeStyle: 'medium',
												timeZone: 'Europe/Warsaw'
											})
										].join(' ')
									})}
								</p>
							)}
						</div>
					)}
				</>
			)}
			<div className="grid gap-3 sm:grid-cols-2">
				{!wallet && owner && (
					<Button
						className="sm:col-span-2"
						icon={<PlusIcon />}
						onClick={() => setMode('create')}
					>
						{t('create')}
					</Button>
				)}
				{wallet && owner && (
					<>
						<Button
							icon={<ArrowDownTrayIcon />}
							disabled={busy}
							onClick={handleExport}
						>
							{t('export')}
						</Button>
						<Button
							variant="quaternary"
							disabled={busy}
							icon={<KeyIcon />}
							onClick={() => setMode('change')}
						>
							{t('change')}
						</Button>
					</>
				)}
				<Button
					variant="secondary"
					className="border border-green-dark/30"
					disabled={busy}
					icon={<DocumentArrowUpIcon />}
					onClick={() => setMode('file')}
				>
					{t('file')}
				</Button>
				<Button
					variant="secondary"
					className="border border-green-dark/30"
					disabled={busy}
					icon={<ClipboardDocumentIcon />}
					onClick={() => setMode('token')}
				>
					{t('token')}
				</Button>
				{wallet && (
					<Button
						className="sm:col-span-2"
						variant="primary"
						disabled={busy}
						icon={<LockClosedIcon />}
						onClick={handleClose}
					>
						{t('close')}
					</Button>
				)}
			</div>
			{!backup && message && <p role="alert">{message}</p>}
			{(mode || backup) && (
				<Modal>
					<ModalBox onClose={handleDismiss}>
						<div className="max-h-[80dvh] overflow-y-auto p-1 text-green-dark dark:text-white">
							{mode && <WalletForm mode={mode} onClose={handleDismiss} />}
							{backup && (
								<div className="space-y-4">
									<Header as="h2" title={t('export')} className="pr-10" />
									<p>{t('exportHint')}</p>
									<textarea
										readOnly
										aria-label={t('encryptedToken')}
										spellCheck={false}
										rows={4}
										value={backup.token}
										onFocus={(event) => event.target.select()}
										className="w-full rounded bg-white p-3 font-mono text-sm text-green-dark"
									/>
									<div className="grid gap-3 sm:grid-cols-2">
										<Button
											icon={<ArrowDownTrayIcon />}
											onClick={handleDownload}
										>
											{t('download')}
										</Button>
										<Button
											icon={<ClipboardDocumentIcon />}
											variant="quaternary"
											onClick={handleCopy}
										>
											{t('copy')}
										</Button>
									</div>
									<output>{message}</output>
								</div>
							)}
						</div>
					</ModalBox>
				</Modal>
			)}
		</div>
	);
};

const WalletOverview = () => {
	const t = useTranslations('finances');
	const format = useFormatter();
	const [today] = useState(getWalletMonth);
	const wallet = useSelector((state: FinanceState) => state.wallet);
	const period =
		wallet && wallet.openingBalance.startPeriod > today
			? wallet.openingBalance.startPeriod
			: today;
	const month = useSelector((state: FinanceState) =>
		selectFinanceMonths(state, period).at(-1)
	);
	if (!wallet || !month) {
		return null;
	}
	return (
		<div className="space-y-3">
			<p>
				{t('overview', {
					period: formatFinanceMonth(period),
					start: formatFinanceMonth(wallet.openingBalance.startPeriod),
					count: wallet.transactions.length
				})}
			</p>
			<dl className="grid gap-2 sm:grid-cols-3">
				{(['balance', 'invested', 'capital'] as const).map((key) => (
					<div key={key} className="rounded-lg bg-sage p-3 dark:bg-zinc-700">
						<dt className="text-sm">{t(key)}</dt>
						<dd className="wrap-anywhere font-bold tabular-nums">
							{format.number(month[key] / 100, {
								style: 'currency',
								currency: 'PLN'
							})}
						</dd>
					</div>
				))}
			</dl>
		</div>
	);
};
