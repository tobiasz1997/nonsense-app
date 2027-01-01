import type { FinanceSettings } from '@interfaces/finance';
import { Button } from '@components/ui/Buttons';
import FormCheckbox from '@components/ui/FormCheckbox';
import FormInput from '@components/ui/FormInput';
import FormSelect from '@components/ui/FormSelect';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { chartRanges, entryTypes } from '../financeValidators';
import { inputAmount, parseAmount, useSaveSettings } from './settingsHelpers';

type Fields = Omit<FinanceSettings, 'cashReserve' | 'foreignCash'> & {
	cashReserve: string;
	foreignCash: string;
};

export const Preferences = ({ settings }: { settings: FinanceSettings }) => {
	const t = useTranslations('finances.config');
	const {
		register,
		handleSubmit,
		reset,
		setError,
		formState: { errors, isDirty, isSubmitSuccessful }
	} = useForm<Fields>({
		defaultValues: {
			...settings,
			cashReserve: inputAmount(settings.cashReserve ?? 0),
			foreignCash: inputAmount(settings.foreignCash ?? 0),
			showFreeCash: settings.showFreeCash ?? false,
			showCashReserve: settings.showCashReserve ?? false,
			showForeignCash: settings.showForeignCash ?? false
		}
	});
	const save = useSaveSettings();
	const validateAmount = (value: string) =>
		(parseAmount(value) ?? -1) >= 0 || t('nonNegativeAmount');
	const submit = (value: Fields) => {
		const cashReserve = parseAmount(value.cashReserve);
		const foreignCash = parseAmount(value.foreignCash);
		if (cashReserve === null || foreignCash === null) {
			return;
		}
		if (
			save({ field: 'settings', value: { ...value, cashReserve, foreignCash } })
		) {
			reset(value);
		} else {
			setError('root', { message: t('failed') });
		}
	};
	return (
		<form
			onSubmit={handleSubmit(submit)}
			className="grid gap-4 py-3 md:grid-cols-2"
		>
			<FormSelect
				label={t('defaultType')}
				options={entryTypes.map((value) => ({
					value,
					label: t(`types.${value}`)
				}))}
				{...register('defaultTransactionType')}
			/>
			<FormSelect
				label={t('range')}
				options={chartRanges.map((value) => ({
					value,
					label: t(`ranges.${value}`)
				}))}
				{...register('chartRange')}
			/>
			<div className="space-y-3">
				<FormInput
					label={t('cashReserve')}
					inputMode="decimal"
					error={errors.cashReserve?.message}
					{...register('cashReserve', { validate: validateAmount })}
				/>
				<FormCheckbox
					label={t('showCashReserve')}
					{...register('showCashReserve')}
				/>
			</div>
			<div className="space-y-3">
				<FormInput
					label={t('foreignCash')}
					inputMode="decimal"
					error={errors.foreignCash?.message}
					{...register('foreignCash', { validate: validateAmount })}
				/>
				<FormCheckbox
					label={t('showForeignCash')}
					{...register('showForeignCash')}
				/>
			</div>
			<div className="md:col-span-2">
				<FormCheckbox label={t('showFreeCash')} {...register('showFreeCash')} />
			</div>
			<div className="flex items-center justify-end gap-3 md:col-span-2">
				{errors.root && <p role="alert">{errors.root.message}</p>}
				{isSubmitSuccessful && !isDirty && <output>{t('saved')}</output>}
				<Button type="submit" className="max-w-max" disabled={!isDirty}>
					{t('save')}
				</Button>
			</div>
		</form>
	);
};
