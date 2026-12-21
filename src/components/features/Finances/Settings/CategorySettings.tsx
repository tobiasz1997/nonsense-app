import type {
	CategoryType,
	FinanceCategory,
	FinanceData
} from '@interfaces/finance';
import { Button } from '@components/ui/Buttons';
import {
	ArrowUpIcon,
	ArrowDownIcon,
	PencilSquareIcon,
	TrashIcon,
	ArchiveBoxIcon,
	ArrowUturnLeftIcon,
	PlusIcon,
	ChevronRightIcon
} from '@heroicons/react/24/outline';
import { useReturnFocus } from '@hooks/useReturnFocus';
import cx from 'classnames';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';
import { v4 as uuid } from 'uuid';
import { categoryTypes } from '../financeValidators';
import { CategoryEditor, categoryIcons } from './CategoryEditor';
import {
	categoryColor,
	ordered,
	usedCategoryIds,
	useSaveSettings
} from './settingsHelpers';

export const CategorySettings = ({ wallet }: { wallet: FinanceData }) => {
	const t = useTranslations('finances.config');
	const [type, setType] = useState<CategoryType>('expense');
	const [editing, setEditing] = useState<FinanceCategory | null>(null);
	const [failed, setFailed] = useState(false);
	const save = useSaveSettings();
	useReturnFocus(Boolean(editing));
	const { categories } = wallet;
	const used = useMemo(() => usedCategoryIds(wallet), [wallet]);
	const groups = useMemo(() => {
		const result = new Map<string | null, FinanceCategory[]>();
		for (const item of ordered(
			categories.filter((category) => category.type === type)
		)) {
			const group = result.get(item.parentId) ?? [];
			group.push(item);
			result.set(item.parentId, group);
		}
		return result;
	}, [categories, type]);
	const roots = groups.get(null) ?? [];

	const commit = (value: FinanceCategory[]) => {
		const saved = save({ field: 'categories', value });
		setFailed(!saved);
		if (saved) {
			setEditing(null);
		}
	};
	const handleAdd = (parentId: string | null) => {
		const siblings = groups.get(parentId) ?? [];
		setEditing({
			id: uuid(),
			parentId,
			type,
			name: '',
			icon: null,
			color: null,
			archived: false,
			order: (siblings.at(-1)?.order ?? -1) + 1
		});
	};
	const handleSave = (item: FinanceCategory) => {
		commit(
			categories.some((c) => c.id === item.id)
				? categories.map((c) => (c.id === item.id ? item : c))
				: [...categories, item]
		);
	};
	const handleMove = (
		siblings: FinanceCategory[],
		index: number,
		direction: number
	) => {
		const sorted = [...siblings];
		const destination = index + direction;
		[sorted[index], sorted[destination]] = [sorted[destination], sorted[index]];
		const positions = new Map(sorted.map((item, order) => [item.id, order]));
		commit(
			categories.map((item) => ({
				...item,
				order: positions.get(item.id) ?? item.order
			}))
		);
	};
	const handleDelete = (item: FinanceCategory) => {
		if (
			!used.has(item.id) &&
			window.confirm(t('confirmDelete', { name: item.name }))
		) {
			commit(categories.filter((c) => c.id !== item.id));
		}
	};

	const renderRow = (
		item: FinanceCategory,
		index: number,
		siblings: FinanceCategory[]
	) => {
		const Icon = categoryIcons.get(item.icon ?? '') ?? categoryIcons.get('tag');
		const archived = item.archived;
		const label = (
			<span className="flex min-w-0 items-center gap-2">
				{Icon && (
					<Icon
						aria-hidden="true"
						className="size-5 shrink-0"
						stroke={categoryColor(item.color) ?? 'currentColor'}
					/>
				)}
				<span className="wrap-anywhere font-bold">{item.name}</span>
				{archived && <span className="text-xs">{t('archived')}</span>}
			</span>
		);
		const actions = [
			{
				key: 'up',
				icon: ArrowUpIcon,
				disabled: index === 0,
				run: () => handleMove(siblings, index, -1)
			},
			{
				key: 'down',
				icon: ArrowDownIcon,
				disabled: index === siblings.length - 1,
				run: () => handleMove(siblings, index, 1)
			},
			{ key: 'edit', icon: PencilSquareIcon, run: () => setEditing(item) },
			{
				key: archived ? 'restore' : 'archive',
				icon: archived ? ArrowUturnLeftIcon : ArchiveBoxIcon,
				run: () => handleSave({ ...item, archived: !archived })
			},
			{
				key: 'delete',
				icon: TrashIcon,
				disabled: used.has(item.id),
				run: () => handleDelete(item)
			}
		];
		return (
			<div
				key={item.id}
				className="border-b border-green-dark/15 py-2 last:border-0 dark:border-pistachio/20"
			>
				<div className="flex flex-wrap items-center justify-between gap-2">
					{label}
					<div className="ml-auto flex gap-1">
						{actions.map((action) => {
							const name = t(action.key, { name: item.name });
							return (
								<Button
									key={action.key}
									size="fit"
									variant="secondary"
									className="size-8! p-1 disabled:cursor-not-allowed"
									icon={<action.icon />}
									aria-label={name}
									title={
										action.key === 'delete' && action.disabled
											? t('inUse')
											: name
									}
									disabled={action.disabled}
									onClick={action.run}
								/>
							);
						})}
					</div>
				</div>
			</div>
		);
	};

	return (
		<div className="space-y-3 py-3">
			<div className="flex flex-wrap gap-2">
				{categoryTypes.map((key) => (
					<Button
						key={key}
						size="small"
						className="max-w-max"
						variant={key === type ? 'primary' : 'secondary'}
						aria-pressed={key === type}
						onClick={() => setType(key)}
					>
						{t(`types.${key}`)}
					</Button>
				))}
			</div>
			{roots.map((item, index) => {
				const children = groups.get(item.id) ?? [];
				return (
					<div
						key={item.id}
						className={cx(
							'rounded-lg bg-white/70 px-3 dark:bg-zinc-700',
							item.archived && 'border border-dashed'
						)}
					>
						{renderRow(item, index, roots)}
						<details className="group pb-2">
							<summary className="flex cursor-pointer items-center gap-1 text-sm font-bold">
								<ChevronRightIcon
									aria-hidden="true"
									className="size-4 group-open:rotate-90"
								/>
								{t('children', { count: children.length })}
							</summary>
							<div className="pl-4">
								{children.map(renderRow)}
								{!item.archived && (
									<Button
										icon={<PlusIcon />}
										className="mt-2 max-w-max"
										size="small"
										onClick={() => handleAdd(item.id)}
									>
										{t('addChild')}
									</Button>
								)}
							</div>
						</details>
					</div>
				);
			})}
			<Button
				icon={<PlusIcon />}
				className="max-w-max"
				onClick={() => handleAdd(null)}
			>
				{t('addCategory')}
			</Button>
			{failed && <p role="alert">{t('failed')}</p>}
			{editing && (
				<CategoryEditor
					item={editing}
					siblings={groups.get(editing.parentId) ?? []}
					onSave={handleSave}
					onClose={() => setEditing(null)}
				/>
			)}
		</div>
	);
};
