import type {
	FinanceCategory,
	FinanceData,
	FinanceTransaction,
	RecurringTransaction
} from '@interfaces/finance';
import { Button } from '@components/ui/Buttons';
import FormInput from '@components/ui/FormInput';
import FormSelect from '@components/ui/FormSelect';
import { PlusIcon } from '@heroicons/react/24/outline';
import { useReturnFocus } from '@hooks/useReturnFocus';
import cx from 'classnames';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import {
	FormProvider,
	useFieldArray,
	useForm,
	useWatch
} from 'react-hook-form';
import { v4 as uuid } from 'uuid';
import type { TransactionFields } from './transactionHelpers';
import { getWalletMonth } from '../FinanceSession';
import { isPeriod } from '../financeValidators';
import {
	entryFields,
	intervals,
	occurrence
} from '../Recurring/recurringHelpers';
import { useChangeRecurring } from '../Recurring/useChangeRecurring';
import { CategoryEditor } from '../Settings/CategoryEditor';
import { ordered, parseAmount } from '../Settings/settingsHelpers';
import {
	buildEntry,
	categoryTypeFor,
	makeRow,
	useChangeTransactions,
	validAmount
} from './transactionHelpers';
import { TransactionInputs } from './TransactionInputs';
import { TransactionSummary } from './TransactionSummary';

type Props = {
	wallet: FinanceData;
	series?: RecurringTransaction | null;
	original?: FinanceTransaction;
	onClose?: () => void;
};
type NewCategory = { index: number; item: FinanceCategory };

export const TransactionForm = ({
	wallet,
	original: transaction,
	series,
	onClose
}: Props) => {
	const t = useTranslations('finances');
	const [today] = useState(getWalletMonth);
	const [pending, setPending] = useState<FinanceCategory[]>([]);
	const [editor, setEditor] = useState<NewCategory | null>(null);
	const [saved, setSaved] = useState(0);
	const saving = useRef(false);
	const template = series !== undefined;
	const original = series
		? occurrence(series, series.startPeriod)
		: transaction;
	const single = template || Boolean(original);
	const initialType = wallet.settings.defaultTransactionType;
	const start = wallet.openingBalance.startPeriod;
	const defaultPeriod = original?.period ?? (today < start ? start : today);
	const methods = useForm<
		TransactionFields & { interval: string; end: string; scope: string }
	>({
		defaultValues: {
			interval: String(series?.intervalMonths ?? 1),
			end: series?.endPeriod ?? '',
			scope: 'one',
			period: defaultPeriod,
			rows: [makeRow(original?.type ?? initialType, original)]
		}
	});
	const {
		register,
		handleSubmit,
		control,
		setValue,
		getValues,
		reset,
		setError,
		formState: { errors, isSubmitting }
	} = methods;
	const { fields, append, insert, remove, replace } = useFieldArray({
		control,
		name: 'rows'
	});
	const rows = useWatch({ control, name: 'rows' });
	const changeSeries = useChangeRecurring();
	const change = useChangeTransactions();
	useReturnFocus(Boolean(editor));
	const categories = ordered([...wallet.categories, ...pending]);
	const siblings = editor
		? categories.filter(
				(item) =>
					item.type === editor.item.type &&
					item.parentId === editor.item.parentId
			)
		: [];
	const preview = rows.map((row) => ({
		type: row.type,
		amount: validAmount(row.type, row.amount)
			? (parseAmount(row.amount) ?? 0)
			: 0,
		status: row.planned ? ('planned' as const) : ('completed' as const)
	}));

	const clear = (period: string) => {
		reset({
			interval: '1',
			end: '',
			scope: 'one',
			period,
			rows: [makeRow(initialType)]
		});
		setPending([]);
	};
	const handleAddCategory = (index: number, parentId: string | null) => {
		const type = categoryTypeFor(getValues(`rows.${index}.type`));
		if (type === 'adjustment') {
			return;
		}
		const last = categories
			.filter((item) => item.type === type && item.parentId === parentId)
			.at(-1);
		setEditor({
			index,
			item: {
				id: uuid(),
				parentId,
				type,
				order: (last?.order ?? -1) + 1,
				name: '',
				icon: null,
				color: null,
				archived: false
			}
		});
	};
	const handleCategorySave = (item: FinanceCategory) => {
		if (!editor) {
			return;
		}
		const { index } = editor;
		setSaved(0);
		setPending((items) => [...items, item]);
		if (!item.parentId) {
			setValue(`rows.${index}.subcategoryId`, '');
		}
		setValue(
			`rows.${index}.${item.parentId ? 'subcategoryId' : 'categoryId'}`,
			item.id,
			{ shouldDirty: true }
		);
		methods.clearErrors(`rows.${index}`);
		setEditor(null);
	};
	const submit = ({ period, rows: values }: TransactionFields) => {
		const entries = values.map((row) => buildEntry(row, period, original));
		const used = new Set(
			values.flatMap((row) => [row.categoryId, row.subcategoryId])
		);
		const entry = entries[0];
		if (template || transaction?.recurringTransactionId) {
			if (entry.type === 'adjustment') {
				return;
			}
			const ok = template
				? changeSeries({
						kind: 'save',
						today,
						template: {
							...entryFields(entry),
							id: series?.id ?? entry.id,
							createdAt: series?.createdAt ?? entry.updatedAt,
							startPeriod: period,
							endPeriod: getValues('end') || null,
							intervalMonths: Number(getValues('interval')),
							active: true,
							excludedPeriods: []
						}
					})
				: changeSeries({
						kind: 'update',
						entry,
						following: getValues('scope') === 'following'
					});
			if (ok) {
				onClose?.();
			} else {
				setError('root', { message: t('config.failed') });
			}
			return;
		}
		const ok = original
			? change({ kind: 'edit', entry: entries[0] })
			: change({
					kind: 'add',
					entries,
					categories: pending.filter((item) => used.has(item.id))
				});
		if (!ok) {
			setError('root', { message: t('config.failed') });
			return;
		}
		if (original) {
			onClose?.();
			return;
		}
		clear(period);
		setSaved(entries.length);
	};
	return (
		<>
			<FormProvider {...methods}>
				<form
					noValidate
					className="space-y-4"
					onSubmit={async (event) => {
						event.preventDefault();
						if (saving.current || editor) {
							return;
						}
						saving.current = true;
						try {
							await handleSubmit(submit)(event);
						} finally {
							saving.current = false;
						}
					}}
					onChange={() => setSaved(0)}
				>
					<div className="max-w-xs">
						<FormInput
							type="month"
							min={start}
							readOnly={
								Boolean(transaction?.recurringTransactionId) ||
								Boolean(series && series.startPeriod < today)
							}
							label={t(template ? 'config.start' : 'config.period')}
							error={errors.period?.message}
							{...register('period', {
								validate: (value) =>
									(isPeriod(value) && value >= start) ||
									t('transactions.periodError', { period: start })
							})}
						/>
					</div>
					{template && (
						<div className="grid gap-3 sm:grid-cols-2">
							<FormSelect
								label={t('recurring.frequency')}
								options={Array.from(
									new Set([...intervals, series?.intervalMonths ?? 1])
								).map((n) => ({
									label: t('recurring.every', { count: n }),
									value: String(n)
								}))}
								{...register('interval')}
							/>
							<FormInput
								type="month"
								label={t('recurring.end')}
								error={errors.end?.message}
								{...register('end', {
									validate: (v) =>
										!v ||
										(isPeriod(v) &&
											v >= getValues('period') &&
											(!series || v >= today)) ||
										t('recurring.invalidEnd')
								})}
							/>
						</div>
					)}
					{transaction?.recurringTransactionId &&
						transaction.status === 'planned' && (
							<FormSelect
								label={t('recurring.scope')}
								options={['one', 'following'].map((value) => ({
									value,
									label: t(
										value === 'one' ? 'recurring.one' : 'recurring.following'
									)
								}))}
								{...register('scope')}
							/>
						)}
					<table
						className={cx('block w-full', !single && 'xl:table xl:table-fixed')}
						aria-label={t('transactions.entries')}
					>
						<tbody
							className={cx('grid gap-3', !single && 'xl:table-row-group')}
						>
							{fields.map((field, index) => (
								<TransactionInputs
									key={field.id}
									row={rows[index] ?? field}
									index={index}
									template={template}
									original={original}
									categories={categories}
									onRemove={() => {
										setSaved(0);
										if (fields.length === 1) {
											replace(makeRow(initialType));
										} else {
											remove(index);
										}
									}}
									onDuplicate={() => {
										setSaved(0);
										insert(index + 1, { ...getValues(`rows.${index}`) });
									}}
									onAddCategory={(parent) => handleAddCategory(index, parent)}
								/>
							))}
						</tbody>
					</table>
					{!single && (
						<>
							<Button
								type="button"
								className="max-w-max"
								size="small"
								icon={<PlusIcon />}
								onClick={() => {
									setSaved(0);
									append(
										makeRow(getValues('rows').at(-1)?.type ?? initialType)
									);
								}}
							>
								{t('transactions.addRow')}
							</Button>
							<TransactionSummary
								entries={preview}
								hidden={wallet.settings.hideAmounts}
							/>
						</>
					)}
					{errors.root && <p role="alert">{errors.root.message}</p>}
					{saved > 0 && (
						<output className="block font-bold">
							{t('transactions.saved', { count: saved })}
						</output>
					)}
					<div className="flex flex-wrap justify-end gap-2">
						<Button
							className="max-w-max"
							type="button"
							variant="secondary"
							onClick={() => {
								if (onClose) {
									onClose();
								} else {
									clear(defaultPeriod);
									setSaved(0);
								}
							}}
						>
							{t('transactions.cancel')}
						</Button>
						<Button
							type="submit"
							className="max-w-max"
							submitting={isSubmitting}
						>
							{single
								? t('config.save')
								: t('transactions.save', { count: fields.length })}
						</Button>
					</div>
				</form>
			</FormProvider>
			{editor && (
				<CategoryEditor
					item={editor.item}
					siblings={siblings}
					onSave={handleCategorySave}
					onClose={() => setEditor(null)}
				/>
			)}
		</>
	);
};
