import type { FinanceCategory, FinanceTransaction } from '@interfaces/finance';
import { Button } from '@components/ui/Buttons';
import FormCheckbox from '@components/ui/FormCheckbox';
import FormInput from '@components/ui/FormInput';
import FormSelect from '@components/ui/FormSelect';
import { PlusIcon } from '@heroicons/react/20/solid';
import { DocumentDuplicateIcon, XMarkIcon } from '@heroicons/react/24/outline';
import cx from 'classnames';
import { useTranslations } from 'next-intl';
import { useFormContext } from 'react-hook-form';
import type { TransactionFields, TransactionRow } from './transactionHelpers';
import { entryTypes } from '../financeValidators';
import { parseAmount } from '../Settings/settingsHelpers';
import { categoryTypeFor, validAmount } from './transactionHelpers';

type Props = {
	index: number;
	row: TransactionRow;
	categories: FinanceCategory[];
	template?: boolean;
	original?: FinanceTransaction;
	onDuplicate: () => void;
	onRemove: () => void;
	onAddCategory: (parent: string | null) => void;
};

export const TransactionInputs = ({
	index,
	row,
	categories,
	template,
	original,
	onDuplicate,
	onRemove,
	onAddCategory
}: Props) => {
	const t = useTranslations('finances');
	const {
		register,
		setValue,
		formState: { errors }
	} = useFormContext<TransactionFields>();
	const prefix = `rows.${index}` as const;
	const error = errors.rows?.[index];
	const isAdjustment = row.type === 'adjustment';
	const isSale = row.type === 'investmentWithdrawal';
	const existing = original?.type === 'adjustment' ? undefined : original;
	const group = categoryTypeFor(row.type);
	const options = (parent: string | null, selected?: string) =>
		categories
			.filter(
				(c) =>
					c.type === group &&
					c.parentId === parent &&
					(!c.archived || c.id === selected)
			)
			.map((c) => ({
				value: c.id,
				label: c.archived ? c.name + ' (' + t('config.archived') + ')' : c.name
			}));
	const parents = options(null, existing?.categoryId);
	const children = options(
		row.categoryId,
		existing?.subcategoryId ?? undefined
	);
	const clearSubcategory = () => setValue(`${prefix}.subcategoryId`, '');
	const isBatch = !template && !original;
	const cell = 'min-w-0';
	const addButton = (parent: string | null) => (
		<Button
			type="button"
			variant="secondary"
			className="w-auto! shrink-0"
			aria-label={t(parent ? 'config.addChild' : 'config.addCategory')}
			icon={<PlusIcon aria-hidden="true" />}
			onClick={() => onAddCategory(parent)}
		/>
	);
	return (
		<tr
			className={cx(
				'grid gap-2 sm:grid-cols-2',
				isBatch
					? 'rounded-lg bg-sage p-3 shadow-sm dark:bg-zinc-700'
					: 'rounded-lg bg-sage p-3 dark:bg-zinc-700/60'
			)}
		>
			{isAdjustment ? (
				<td className={cell}>{t('transactions.types.adjustment')}</td>
			) : (
				<>
					<td className={cell}>
						<FormSelect
							label={t('transactions.type')}
							options={entryTypes.map((value) => ({
								value,
								label: t(`transactions.types.${value}`)
							}))}
							{...register(`${prefix}.type`, {
								onChange: () => {
									setValue(`${prefix}.categoryId`, '');
									clearSubcategory();
									setValue(`${prefix}.withdrawnCapital`, '');
								}
							})}
						/>
					</td>
					<td className={cell}>
						<div className="flex items-start gap-1">
							<div className="min-w-0 flex-1">
								<FormSelect
									label={t('config.category')}
									value={row.categoryId}
									options={[
										{ value: '', label: t('config.choose') },
										...parents
									]}
									error={error?.categoryId?.message}
									{...register(`${prefix}.categoryId`, {
										onChange: clearSubcategory,
										validate: (value) =>
											parents.some((c) => c.value === value) ||
											t('config.required')
									})}
								/>
							</div>
							{!template && !original && addButton(null)}
						</div>
					</td>
					<td className={cell}>
						<div className="flex items-start gap-1">
							<div className="min-w-0 flex-1">
								<FormSelect
									label={t('config.subcategory')}
									value={row.subcategoryId}
									options={[
										{ value: '', label: t('config.none') },
										...children
									]}
									error={error?.subcategoryId?.message}
									{...register(`${prefix}.subcategoryId`, {
										validate: (value) =>
											!value ||
											children.some((c) => c.value === value) ||
											t('config.required')
									})}
								/>
							</div>
							{!template &&
								!original &&
								row.categoryId &&
								addButton(row.categoryId)}
						</div>
					</td>
				</>
			)}
			<td className={cx(cell, 'space-y-2')}>
				<FormInput
					label={t(isSale ? 'transactions.received' : 'config.amount')}
					inputMode="decimal"
					error={error?.amount?.message}
					{...register(`${prefix}.amount`, {
						validate: (value) =>
							validAmount(row.type, value) ||
							t(
								isAdjustment || isSale
									? 'config.invalidAmount'
									: 'config.positive'
							)
					})}
				/>
				{isSale && (
					<FormInput
						label={t('transactions.principal')}
						inputMode="decimal"
						error={error?.withdrawnCapital?.message}
						{...register(`${prefix}.withdrawnCapital`, {
							validate: (value) =>
								(parseAmount(value) ?? 0) > 0 || t('config.positive')
						})}
					/>
				)}
			</td>
			<td
				className={cx(cell, isBatch && 'sm:col-span-2')}
				colSpan={isBatch ? 2 : undefined}
			>
				<FormInput
					label={t('transactions.comment')}
					{...register(`${prefix}.comment`)}
				/>
			</td>
			{!template && !isAdjustment && (
				<td className="self-center">
					<FormCheckbox
						label={t('transactions.planned')}
						{...register(`${prefix}.planned`)}
					/>
				</td>
			)}
			{!template && !original && (
				<td className="self-center">
					<div className="flex justify-end gap-1">
						<Button
							type="button"
							size="fit"
							className="size-9!"
							variant="secondary"
							aria-label={t('transactions.duplicate', { index: index + 1 })}
							icon={<DocumentDuplicateIcon aria-hidden="true" />}
							onClick={onDuplicate}
						/>
						<Button
							type="button"
							size="fit"
							className="size-9!"
							variant="delete"
							aria-label={t('transactions.remove', { index: index + 1 })}
							icon={<XMarkIcon aria-hidden="true" />}
							onClick={onRemove}
						/>
					</div>
				</td>
			)}
		</tr>
	);
};
