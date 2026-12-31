import type { FinanceState } from '@store/slices/finances.slice';
import { Button } from '@components/ui/Buttons';
import { useConfirmation } from '@components/ui/ConfirmationModal';
import FormCalendarInput from '@components/ui/FormCalendarInput';
import FormCheckbox from '@components/ui/FormCheckbox';
import FormFileInput from '@components/ui/FormFileInput';
import FormInput from '@components/ui/FormInput';
import FormTextarea from '@components/ui/FormTextarea';
import Header from '@components/ui/Header';
import {
	decryptWallet,
	importPassword,
	MAX_BACKUP_BYTES,
	WalletError
} from '@crypto/financeCrypto';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { createFinanceCategories } from './financeCategories.const';
import { getWalletMonth, useFinanceSession } from './FinanceSession';
import { isPeriod } from './financeValidators';
import { walletStorage } from './useWalletSync';

export type WalletMode = 'create' | 'file' | 'token' | 'change' | 'azure';
type Props = { mode: WalletMode; onClose: () => void };
type Fields = {
	password: string;
	repeat: string;
	period: string;
	files: FileList;
	token: string;
};

export const WalletForm = ({ mode, onClose }: Props) => {
	const t = useTranslations('finances');
	const [visible, setVisible] = useState(false);
	const [currentMonth] = useState(getWalletMonth);
	const active = useRef(true);
	const confirm = useConfirmation();
	const session = useFinanceSession();
	const replacing = useSelector((state: FinanceState) => Boolean(state.wallet));
	const {
		register,
		handleSubmit,
		setError,
		setFocus,
		formState: { errors, isSubmitting }
	} = useForm<Fields>();
	const newPassword = mode === 'create' || mode === 'change';

	useEffect(() => {
		active.current = true;
		const firstField = {
			file: 'files',
			token: 'token',
			create: 'period',
			change: 'password',
			azure: 'password'
		} as const;
		setFocus(firstField[mode]);
		return () => {
			active.current = false;
		};
	}, [mode, setFocus]);

	const submit = async ({ password, files, token, period }: Fields) => {
		try {
			if (newPassword) {
				const secret = await importPassword(password);
				if (!active.current) {
					return;
				}
				if (mode === 'change') {
					session.changePassword(secret);
				} else {
					session.open(
						{
							version: 1,
							settings: {
								defaultTransactionType: 'expense',
								chartRange: '12M'
							},
							openingBalance: { startPeriod: period, cash: 0, investments: [] },
							categories: createFinanceCategories((key) =>
								t(`categories.${key}`)
							),
							transactions: [],
							recurringTransactions: []
						},
						secret,
						true
					);
				}
			} else {
				const remote = mode === 'azure' ? await walletStorage.get() : null;
				if (mode === 'azure' && !remote) {
					setError('root', { message: t('sync.missing') });
					return;
				}
				const source =
					mode === 'file'
						? await readBackup(files[0])
						: (remote?.data ?? token);
				const { data, secret } = await decryptWallet(source, password);
				if (!active.current) {
					return;
				}
				if (
					replacing &&
					!(await confirm({
						title: t('replaceTitle'),
						content: t('replace'),
						variant: 'delete'
					}))
				) {
					return;
				}
				if (!active.current) {
					return;
				}
				session.open(data, secret, false, remote?.etag);
			}
			onClose();
		} catch (error) {
			setError('root', {
				message: t(
					error instanceof WalletError
						? `errors.${error.reason}`
						: 'errors.failed'
				)
			});
		}
	};

	return (
		<form
			noValidate
			onSubmit={(event) => handleSubmit(submit)(event)}
			className="space-y-4"
		>
			<Header as="h2" title={t(mode)} className="pr-10" />
			{mode === 'create' && (
				<FormCalendarInput
					type="month"
					label={t('period')}
					defaultValue={currentMonth}
					{...register('period', {
						validate: (value) => isPeriod(value) || t('errors.period')
					})}
					error={errors.period?.message}
				/>
			)}
			{mode === 'file' && (
				<FormFileInput
					label={t('selectFile')}
					accept=".enc"
					{...register('files', {
						validate: (files) => Boolean(files?.length) || t('errors.file')
					})}
					error={errors.files?.message}
				/>
			)}
			{mode === 'token' && (
				<FormTextarea
					label={t('token')}
					rows={4}
					spellCheck={false}
					autoComplete="off"
					{...register('token', {
						required: t('errors.invalid'),
						maxLength: { value: MAX_BACKUP_BYTES, message: t('errors.size') }
					})}
					error={errors.token?.message}
				/>
			)}
			<FormInput
				type={visible ? 'text' : 'password'}
				label={t(newPassword ? 'newPassword' : 'password')}
				autoComplete={newPassword ? 'new-password' : 'current-password'}
				{...register('password', {
					validate: (value) =>
						Array.from(value).length >= 8 || t('errors.short')
				})}
				error={errors.password?.message}
			/>
			{newPassword && (
				<FormInput
					type={visible ? 'text' : 'password'}
					autoComplete="new-password"
					label={t('repeat')}
					{...register('repeat', {
						validate: (value, fields) =>
							value === fields.password || t('errors.match')
					})}
					error={errors.repeat?.message}
				/>
			)}
			<FormCheckbox
				checked={visible}
				onChange={() => setVisible((v) => !v)}
				label={t('showPassword')}
			/>
			{newPassword && <p className="text-sm">{t('passwordHint')}</p>}
			{mode === 'change' && <p className="text-sm">{t('changeHint')}</p>}
			{errors.root && (
				<p className="font-bold" role="alert">
					{errors.root.message}
				</p>
			)}
			<Button type="submit" submitting={isSubmitting}>
				{t(newPassword ? mode : 'open')}
			</Button>
		</form>
	);
};

const readBackup = async (file: File) => {
	if (file.size > MAX_BACKUP_BYTES) {
		throw new WalletError('size');
	}
	return file.text();
};
