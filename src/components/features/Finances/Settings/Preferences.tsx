import type { FinanceSettings } from '@interfaces/finance';
import { Button } from '@components/ui/Buttons';
import FormCheckbox from '@components/ui/FormCheckbox';
import FormSelect from '@components/ui/FormSelect';
import { useTranslations } from 'next-intl';
import { useForm } from 'react-hook-form';
import { chartRanges, entryTypes } from '../financeValidators';
import { useSaveSettings } from './settingsHelpers';

export const Preferences = ({ settings }: { settings: FinanceSettings }) => {
	const t = useTranslations('finances.config');
	const {
		register,
		handleSubmit,
		reset,
		formState: { isDirty, isSubmitSuccessful }
	} = useForm<FinanceSettings>({ defaultValues: settings });
	const save = useSaveSettings();
	const submit = (value: FinanceSettings) => {
		if (save({ field: 'settings', value })) {
			reset(value);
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
			<FormCheckbox label={t('hide')} {...register('hideAmounts')} />
			<div className="flex items-center justify-end gap-3">
				{isSubmitSuccessful && !isDirty && <output>{t('saved')}</output>}
				<Button type="submit" className="max-w-max" disabled={!isDirty}>
					{t('save')}
				</Button>
			</div>
		</form>
	);
};
