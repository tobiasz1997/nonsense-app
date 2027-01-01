import type { FinanceData } from '@interfaces/finance';
import { Button } from '@components/ui/Buttons';
import FormCalendarInput from '@components/ui/FormCalendarInput';
import FormInput from '@components/ui/FormInput';
import { useFormatter, useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { v4 as uuid } from 'uuid';
import { getFinanceMonths } from '../financeSelectors';
import { getWalletMonth } from '../FinanceSession';
import { parseAmount, useSaveSettings } from './settingsHelpers';

type Fields = { period: string; actual: string; comment: string };

export const BalanceAdjustment = ({ wallet }: { wallet: FinanceData }) => {
	const t = useTranslations('finances.config');
	const format = useFormatter();
	const [today] = useState(getWalletMonth);
	const {
		register,
		control,
		handleSubmit,
		reset,
		setError,
		formState: { errors, isSubmitSuccessful, isDirty }
	} = useForm<Fields>({
		defaultValues: { period: today, actual: '', comment: '' }
	});
	const [period, actual] = useWatch({ control, name: ['period', 'actual'] });
	const save = useSaveSettings();
	const months = useMemo(
		() => getFinanceMonths(wallet, today),
		[wallet, today]
	);
	const balance = months.find((month) => month.period === period)?.balance;
	const target = parseAmount(actual);
	const difference =
		balance !== undefined && target !== null ? target - balance : null;
	const money = (value: number | undefined | null) =>
		value === null || value === undefined
			? '—'
			: format.number(value / 100, { style: 'currency', currency: 'PLN' });

	const submit = (data: Fields) => {
		if (!difference || !Number.isSafeInteger(difference)) {
			setError('actual', {
				message: difference === 0 ? t('unchanged') : t('invalidAmount')
			});
			return;
		}
		const now = new Date().toISOString();
		const ok = save({
			field: 'adjustment',
			value: {
				id: uuid(),
				type: 'adjustment',
				amount: difference,
				period: data.period,
				createdAt: now,
				updatedAt: now,
				status: 'completed',
				recurringTransactionId: null,
				comment: data.comment.trim() || null
			}
		});
		if (!ok) {
			setError('root', { message: t('failed') });
			return;
		}
		reset({ period: data.period, actual: '', comment: '' });
	};
	if (!months.length) {
		return <p>{t('future')}</p>;
	}
	return (
		<form
			noValidate
			className="space-y-4 py-3"
			onSubmit={(event) => handleSubmit(submit)(event)}
		>
			<p>{t('adjustmentHint')}</p>
			<div className="grid gap-3 sm:grid-cols-2">
				<FormCalendarInput
					type="month"
					label={t('period')}
					min={wallet.openingBalance.startPeriod}
					max={today}
					error={errors.period?.message}
					{...register('period', {
						validate: (value) =>
							months.some((month) => month.period === value) ||
							t('invalidPeriod')
					})}
				/>
				<FormInput
					inputMode="decimal"
					label={t('actual')}
					error={errors.actual?.message}
					{...register('actual', {
						validate: (value) =>
							parseAmount(value) !== null || t('invalidAmount')
					})}
				/>
			</div>
			<FormInput label={t('comment')} {...register('comment')} />
			<div className="flex flex-wrap items-center justify-between gap-3 font-bold tabular-nums">
				<output>
					{t('calculated')} {money(balance)}
				</output>
				<output>
					{t('difference')} {money(difference)}
				</output>
				<Button
					type="submit"
					className="max-w-max"
					disabled={!actual || difference === 0}
				>
					{t('adjust')}
				</Button>
			</div>
			{difference === 0 && <p>{t('unchanged')}</p>}
			{errors.root && <p role="alert">{errors.root.message}</p>}
			{isSubmitSuccessful && !isDirty && <output>{t('saved')}</output>}
		</form>
	);
};
