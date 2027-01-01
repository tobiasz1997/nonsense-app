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
import { setWalletSync } from '@store/slices/finances.slice';
import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { WalletBackup } from './FinanceSession';
import type { WalletMode } from './WalletForm';
import { selectFinanceMonths } from './financeSelectors';
import { getWalletMonth, useFinanceSession } from './FinanceSession';
import { formatFinanceDate, formatFinanceMonth } from './formatFinanceDate';
import { walletStorage } from './useWalletSync';
import { WalletForm } from './WalletForm';

export const WalletPanel = ({
	showOverview = true
}: {
	showOverview?: boolean;
}) => {
	const t = useTranslations('finances');
	const format = useFormatter();
	const [mode, setMode] = useState<WalletMode | null>(null);
	const [backup, setBackup] = useState<WalletBackup | null>(null);
	const [message, setMessage] = useState('');
	const [busy, setBusy] = useState(false);
	const [availability, setAvailability] = useState<
		'checking' | 'missing' | 'found' | 'failed'
	>('checking');
	const confirm = useConfirmation();
	const session = useFinanceSession();
	const wallet = useSelector((state: FinanceState) => state.wallet);
	const owner = useSelector((state: FinanceState) => state.owner);
	const dirty = useSelector((state: FinanceState) => state.dirty);
	const saving = useSelector((state: FinanceState) => state.sync === 'saving');
	const lastExport = useSelector((state: FinanceState) => state.lastExport);
	const lastExportDate = lastExport ? new Date(lastExport) : null;
	useReturnFocus(Boolean(mode || backup));
	useEffect(() => {
		if (!owner || wallet || availability !== 'checking') {
			return;
		}
		let active = true;
		walletStorage.get().then(
			(remote) => {
				if (active) {
					setAvailability(remote ? 'found' : 'missing');
				}
			},
			() => {
				if (active) {
					setAvailability('failed');
				}
			}
		);
		return () => {
			active = false;
		};
	}, [availability, owner, wallet]);

	const handleClose = async () => {
		if (
			!dirty ||
			(await confirm({
				title: t('close'),
				content: t('discard'),
				variant: 'delete'
			}))
		) {
			setAvailability('checking');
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
					{owner && lastExportDate && (
						<div className="space-y-1 text-sm" aria-live="polite">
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
						</div>
					)}
				</>
			)}
			<div className="grid gap-3 sm:grid-cols-2">
				{!wallet && owner && availability === 'checking' && (
					<output className="sm:col-span-2">{t('sync.checking')}</output>
				)}
				{!wallet && owner && availability === 'failed' && (
					<div className="space-y-2 sm:col-span-2">
						<p role="alert">{t('sync.failed')}</p>
						<Button onClick={() => setAvailability('checking')}>
							{t('sync.retry')}
						</Button>
					</div>
				)}
				{!wallet && owner && availability === 'found' && (
					<Button
						className="sm:col-span-2"
						icon={<KeyIcon />}
						onClick={() => setMode('azure')}
					>
						{t('azure')}
					</Button>
				)}
				{!wallet && owner && availability === 'missing' && (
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
							disabled={busy || saving}
							onClick={handleExport}
						>
							{t('export')}
						</Button>
						<Button
							variant="quaternary"
							disabled={busy || saving}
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
					disabled={busy || saving}
					icon={<DocumentArrowUpIcon />}
					onClick={() => setMode('file')}
				>
					{t('file')}
				</Button>
				<Button
					variant="secondary"
					className="border border-green-dark/30"
					disabled={busy || saving}
					icon={<ClipboardDocumentIcon />}
					onClick={() => setMode('token')}
				>
					{t('token')}
				</Button>
				{wallet && (
					<Button
						className="sm:col-span-2"
						variant="primary"
						disabled={busy || saving}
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

export const WalletSyncStatus = () => {
	const t = useTranslations('finances');
	const [reload, setReload] = useState(false);
	const [checking, setChecking] = useState(false);
	const [failed, setFailed] = useState(false);
	const active = useRef(true);
	const confirm = useConfirmation();
	const dispatch = useDispatch();
	const sync = useSelector((state: FinanceState) => state.sync);
	const dirty = useSelector((state: FinanceState) => state.dirty);
	useReturnFocus(reload);

	useEffect(() => {
		active.current = true;
		return () => {
			active.current = false;
		};
	}, []);

	const handleUpload = async () => {
		setChecking(true);
		setFailed(false);
		try {
			const remote = await walletStorage.get();
			if (!active.current) {
				return;
			}
			if (
				remote &&
				!(await confirm({
					title: t('sync.overwrite'),
					content: t('sync.overwriteHint'),
					variant: 'delete'
				}))
			) {
				return;
			}
			if (active.current) {
				dispatch(
					setWalletSync({
						sync: 'ready',
						dirty: true,
						etag: remote?.etag ?? null
					})
				);
			}
		} catch {
			setFailed(true);
		} finally {
			setChecking(false);
		}
	};

	const getColor = () => {
		if (checking || sync === 'saving') {
			return 'bg-blue-500';
		}
		if (failed || sync === 'error' || sync === 'conflict') {
			return 'bg-red-500';
		}
		if (dirty) {
			return 'bg-orange';
		}
		return sync === 'ready' ? 'bg-emerald-500' : 'bg-zinc-400';
	};

	const getMessage = () => {
		if (checking) {
			return t('sync.checking');
		}
		switch (sync) {
			case 'ready':
				return dirty ? t('unsaved') : t('sync.saved');
			case 'local':
				return dirty ? t('sync.localChanges') : t('sync.local');
			default:
				return t(`sync.${sync}`);
		}
	};

	return (
		<div className="flex flex-wrap items-center justify-end gap-2 text-sm font-bold">
			<output className="flex items-center gap-2 text-right">
				<span
					aria-hidden="true"
					className={`size-2 shrink-0 rounded-full ${getColor()}`}
				/>
				{getMessage()}
			</output>
			{failed && (
				<span role="alert" className="text-right">
					{t('sync.failed')}
				</span>
			)}
			{sync === 'error' && (
				<Button
					size="small"
					onClick={() => dispatch(setWalletSync({ sync: 'ready' }))}
				>
					{t('sync.retry')}
				</Button>
			)}
			{sync === 'conflict' && (
				<Button
					size="small"
					disabled={checking}
					onClick={() => setReload(true)}
				>
					{t('azure')}
				</Button>
			)}
			{(sync === 'local' || sync === 'conflict') && (
				<Button size="small" disabled={checking} onClick={handleUpload}>
					{t('sync.upload')}
				</Button>
			)}
			{reload && (
				<Modal>
					<ModalBox onClose={() => setReload(false)}>
						<WalletForm mode="azure" onClose={() => setReload(false)} />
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
