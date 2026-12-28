import type { FinanceData, OpeningInvestment } from '@interfaces/finance';
import { Button } from '@components/ui/Buttons';
import FormCalendarInput from '@components/ui/FormCalendarInput';
import FormInput from '@components/ui/FormInput';
import FormSelect from '@components/ui/FormSelect';
import Header from '@components/ui/Header';
import { PlusIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useFormatter, useTranslations } from 'next-intl';
import { useFieldArray, useForm, useWatch } from 'react-hook-form';
import { v4 as uuid } from 'uuid';
import { isPeriod } from '../financeValidators';
import { formatFinanceMonth } from '../formatFinanceDate';
import {
	inputAmount,
	ordered,
	parseAmount,
	useSaveSettings
} from './settingsHelpers';

type Fields = {
	startPeriod: string;
	cash: string;
	investments: {
		investmentId: string;
		categoryId: string;
		subcategoryId: string;
		amount: string;
	}[];
};

export const OpeningBalanceForm = ({ wallet }: { wallet: FinanceData }) => {
	const t = useTranslations('finances.config');
	const format = useFormatter();
	const { openingBalance } = wallet;
	const {
		register,
		handleSubmit,
		control,
		setValue,
		setError,
		reset,
		formState: { errors, isDirty, isSubmitSuccessful }
	} = useForm<Fields>({
		defaultValues: {
			startPeriod: openingBalance.startPeriod,
			cash: inputAmount(openingBalance.cash),
			investments: openingBalance.investments.map(
				({ id, categoryId, subcategoryId, amount }) => ({
					investmentId: id,
					categoryId,
					subcategoryId: subcategoryId ?? '',
					amount: inputAmount(amount)
				})
			)
		}
	});
	const { fields, append, remove } = useFieldArray({
		control,
		name: 'investments'
	});
	const investments = useWatch({ control, name: 'investments' });
	const cash = useWatch({ control, name: 'cash' });
	const save = useSaveSettings();
	const categories = ordered(
		wallet.categories.filter((item) => item.type === 'investment')
	);
	const earliest = [
		...wallet.transactions.map((item) => item.period),
		...wallet.recurringTransactions.map((item) => item.startPeriod)
	].sort()[0];
	const total = investments.reduce(
		(sum, row) => sum + (parseAmount(row.amount) ?? 0),
		parseAmount(cash) ?? 0
	);
	const canAdd = categories.some((item) => !item.parentId && !item.archived);
	const submit = (data: Fields) => {
		const amount = parseAmount(data.cash);
		if (amount === null || !Number.isSafeInteger(total)) {
			setError('cash', { message: t('invalidAmount') });
			return;
		}
		const items: OpeningInvestment[] = [];
		for (const row of data.investments) {
			const value = parseAmount(row.amount);
			if (value === null || value <= 0) {
				return;
			}
			items.push({
				id: row.investmentId,
				categoryId: row.categoryId,
				subcategoryId: row.subcategoryId || null,
				amount: value
			});
		}
		if (
			!save({
				field: 'openingBalance',
				value: {
					startPeriod: data.startPeriod,
					cash: amount,
					investments: items
				}
			})
		) {
			setError('root', { message: t('failed') });
			return;
		}
		reset(data);
	};
	return (
		<form noValidate onSubmit={handleSubmit(submit)} className="space-y-4 py-3">
			<div className="grid gap-3 sm:grid-cols-2">
				<FormCalendarInput
					type="month"
					max={earliest}
					label={t('start')}
					error={errors.startPeriod?.message}
					{...register('startPeriod', {
						validate: (value) =>
							!isPeriod(value)
								? t('invalidPeriod')
								: earliest && value > earliest
									? t('beforeEntries', { period: formatFinanceMonth(earliest) })
									: true
					})}
				/>
				<FormInput
					inputMode="decimal"
					label={t('cash')}
					error={errors.cash?.message}
					{...register('cash', {
						validate: (value) =>
							parseAmount(value) !== null || t('invalidAmount')
					})}
				/>
			</div>
			<Header as="h3" title={t('investments')} />
			{fields.map((field, index) => {
				const row = investments[index] ?? field;
				const original = openingBalance.investments.find(
					(item) => item.id === row.investmentId
				);
				const options = (parentId: string | null, existing?: string | null) =>
					categories
						.filter(
							(item) =>
								item.parentId === parentId &&
								(!item.archived || item.id === existing)
						)
						.map((item) => ({
							value: item.id,
							label: item.archived
								? item.name + ' (' + t('archived') + ')'
								: item.name
						}));
				const parents = options(null, original?.categoryId);
				const children = options(row.categoryId, original?.subcategoryId);
				const errorsAt = errors.investments?.[index];
				return (
					<div
						key={field.id}
						className="grid items-start gap-2 rounded-lg bg-sage p-3 md:grid-cols-[1fr_1fr_1fr_auto] dark:bg-zinc-700"
					>
						<FormSelect
							label={t('category')}
							options={[{ value: '', label: t('choose') }, ...parents]}
							error={errorsAt?.categoryId?.message}
							{...register(`investments.${index}.categoryId`, {
								validate: (value) =>
									parents.some((option) => option.value === value) ||
									t('required'),
								onChange: () =>
									setValue(`investments.${index}.subcategoryId`, '')
							})}
						/>
						<FormSelect
							label={t('subcategory')}
							options={[{ value: '', label: t('none') }, ...children]}
							error={errorsAt?.subcategoryId?.message}
							{...register(`investments.${index}.subcategoryId`, {
								validate: (value) =>
									!value ||
									children.some((option) => option.value === value) ||
									t('required')
							})}
						/>
						<FormInput
							label={t('amount')}
							inputMode="decimal"
							error={errorsAt?.amount?.message}
							{...register(`investments.${index}.amount`, {
								validate: (value) =>
									(parseAmount(value) ?? 0) > 0 || t('positive')
							})}
						/>
						<Button
							type="button"
							className="size-10! self-center justify-self-end"
							size="fit"
							variant="delete"
							icon={<XMarkIcon />}
							aria-label={t('removeRow', { index: index + 1 })}
							onClick={() => remove(index)}
						/>
					</div>
				);
			})}
			<Button
				type="button"
				className="max-w-max"
				size="small"
				disabled={!canAdd}
				icon={<PlusIcon />}
				onClick={() =>
					append({
						investmentId: uuid(),
						categoryId: '',
						subcategoryId: '',
						amount: ''
					})
				}
			>
				{t('addInvestment')}
			</Button>
			{!canAdd && <p>{t('noCategories')}</p>}
			<div className="flex flex-wrap items-center justify-between gap-3">
				<output className="font-bold tabular-nums">
					{t('openingTotal')}{' '}
					{Number.isSafeInteger(total)
						? format.number(total / 100, { style: 'currency', currency: 'PLN' })
						: '—'}
				</output>
				{errors.root && <p role="alert">{errors.root.message}</p>}
				{isSubmitSuccessful && !isDirty && <output>{t('saved')}</output>}
				<Button type="submit" className="max-w-max" disabled={!isDirty}>
					{t('save')}
				</Button>
			</div>
		</form>
	);
};
