import type { FinanceCategory, FinanceTransaction } from '@interfaces/finance';
import { Button } from '@components/ui/Buttons';
import FormInput from '@components/ui/FormInput';
import FormSelect from '@components/ui/FormSelect';
import { useFormatter, useTranslations } from 'next-intl';
import { getWalletMonth } from '../FinanceSession';
import { entryTypes } from '../financeValidators';
import { ordered } from '../Settings/settingsHelpers';

export const initialFilters = () => {
	const [year, month] = getWalletMonth().split('-');
	return {
		year,
		month,
		type: '',
		categoryId: '',
		subcategoryId: '',
		status: '',
		search: '',
		sort: 'oldest'
	};
};
type Filters = ReturnType<typeof initialFilters>;
type Props = {
	filters: Filters;
	onChange: (value: Filters) => void;
	categories: FinanceCategory[];
	entries: FinanceTransaction[];
};

export const HistoryFilters = ({
	filters,
	onChange,
	categories,
	entries
}: Props) => {
	const t = useTranslations('finances');
	const format = useFormatter();
	const all = { value: '', label: t('transactions.all') };
	const availableYears = new Set(
		entries.map((entry) => entry.period.slice(0, 4))
	);
	if (filters.year) {
		availableYears.add(filters.year);
	}
	const years = Array.from(availableYears).sort().reverse();
	const months = Array.from({ length: 12 }, (_, i) => ({
		value: String(i + 1).padStart(2, '0'),
		label: format.dateTime(new Date(Date.UTC(2020, i, 1)), {
			month: 'long',
			timeZone: 'UTC'
		})
	}));
	const type =
		filters.type === 'investmentWithdrawal' ? 'investment' : filters.type;
	const names = new Map(categories.map((item) => [item.id, item.name]));
	const options = (parent: string | null) =>
		ordered(
			categories.filter(
				(c) =>
					(parent === '' ? c.parentId !== null : c.parentId === parent) &&
					(!type || c.type === type)
			)
		).map((c) => ({
			value: c.id,
			label:
				parent === '' && c.parentId
					? [names.get(c.parentId), c.name].join(' / ')
					: c.name
		}));
	return (
		<div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
			<FormSelect
				label={t('transactions.year')}
				options={[all, ...years.map((value) => ({ value, label: value }))]}
				value={filters.year}
				onChange={(event) => onChange({ ...filters, year: event.target.value })}
			/>
			<FormSelect
				label={t('config.period')}
				options={[all, ...months]}
				value={filters.month}
				onChange={(event) =>
					onChange({ ...filters, month: event.target.value })
				}
			/>
			<FormSelect
				label={t('transactions.type')}
				options={[
					all,
					...[...entryTypes, 'adjustment'].map((value) => ({
						value,
						label: t(`transactions.types.${value}`)
					}))
				]}
				value={filters.type}
				onChange={(event) =>
					onChange({
						...filters,
						type: event.target.value,
						categoryId: '',
						subcategoryId: ''
					})
				}
			/>
			<FormSelect
				label={t('transactions.status')}
				options={[
					all,
					...['planned', 'completed'].map((value) => ({
						value,
						label: t(`transactions.${value}`)
					}))
				]}
				value={filters.status}
				onChange={(event) =>
					onChange({ ...filters, status: event.target.value })
				}
			/>
			<FormSelect
				label={t('config.category')}
				options={[all, ...options(null)]}
				value={filters.categoryId}
				onChange={(event) =>
					onChange({
						...filters,
						categoryId: event.target.value,
						subcategoryId: ''
					})
				}
			/>
			<FormSelect
				label={t('config.subcategory')}
				options={[
					all,
					{ value: 'none', label: t('config.none') },
					...options(filters.categoryId)
				]}
				value={filters.subcategoryId}
				onChange={(event) =>
					onChange({ ...filters, subcategoryId: event.target.value })
				}
			/>
			<FormInput
				type="search"
				label={t('transactions.search')}
				value={filters.search}
				onChange={(event) =>
					onChange({ ...filters, search: event.target.value })
				}
			/>
			<FormSelect
				label={t('transactions.sort')}
				options={['latest', 'oldest', 'highest', 'lowest'].map((value) => ({
					value,
					label: t(`transactions.${value}`)
				}))}
				value={filters.sort}
				onChange={(event) => onChange({ ...filters, sort: event.target.value })}
			/>
			<Button
				className="max-w-max"
				variant="secondary"
				size="small"
				onClick={() => onChange(initialFilters())}
			>
				{t('transactions.reset')}
			</Button>
		</div>
	);
};

export const filterHistory = (
	entries: FinanceTransaction[],
	filters: Filters
) => {
	const search = filters.search.trim().toLowerCase();
	return entries
		.filter((entry) => {
			if (filters.year && !entry.period.startsWith(filters.year)) {
				return false;
			}
			if (filters.month && entry.period.slice(5) !== filters.month) {
				return false;
			}
			if (filters.type && entry.type !== filters.type) {
				return false;
			}
			if (filters.status && entry.status !== filters.status) {
				return false;
			}
			if (search && !entry.comment?.toLowerCase().includes(search)) {
				return false;
			}
			if (
				filters.categoryId &&
				(entry.type === 'adjustment' || entry.categoryId !== filters.categoryId)
			) {
				return false;
			}
			if (filters.subcategoryId) {
				const child = entry.type === 'adjustment' ? null : entry.subcategoryId;
				return (
					child ===
					(filters.subcategoryId === 'none' ? null : filters.subcategoryId)
				);
			}
			return true;
		})
		.reverse()
		.sort((a, b) => {
			if (filters.sort === 'highest') {
				return b.amount - a.amount;
			}
			if (filters.sort === 'lowest') {
				return a.amount - b.amount;
			}
			const order =
				b.period.localeCompare(a.period) ||
				Date.parse(b.createdAt) - Date.parse(a.createdAt);
			return filters.sort === 'oldest' ? -order : order;
		});
};
