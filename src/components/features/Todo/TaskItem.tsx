import FormCheckbox from '@components/ui/FormCheckbox';
import {
	ArrowsUpDownIcon,
	PencilSquareIcon,
	TrashIcon
} from '@heroicons/react/24/outline';
import { TaskTag, TaskType } from '@interfaces/taskType';
import cx from 'classnames';
import { Reorder } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { FC, useId } from 'react';

type Props = {
	item: TaskType;
	tags: TaskTag[];
	onStatusChange: (id: string) => void;
	onDelete: (id: string) => void;
	onEdit: (item: TaskType) => void;
};

const TaskItem: FC<Props> = (props) => {
	const t = useTranslations('tasks');
	const checkboxId = useId();
	return (
		<Reorder.Item
			data-task-id={props.item.id}
			className={cx(
				'flex flex-wrap items-center justify-between gap-3 rounded-xl p-4 shadow sm:flex-nowrap',
				props.item.done ? 'bg-yellow/70' : 'bg-yellow'
			)}
			value={props.item}
		>
			<div
				className={cx(
					'flex min-w-0 flex-1 cursor-pointer items-center pl-3',
					props.tags.length > 0 && 'basis-full sm:basis-0'
				)}
				title={props.item.task}
			>
				<FormCheckbox
					id={checkboxId}
					checked={props.item.done}
					onChange={() => props.onStatusChange(props.item.id)}
					secondaryringcolor="true"
				/>
				<label
					htmlFor={checkboxId}
					className="ml-3 flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-1"
				>
					<span
						className={cx(
							'font-lg w-full capitalize line-clamp-3',
							props.item.done
								? 'text-green-dark/50 line-through decoration-pistachio decoration-2'
								: ''
						)}
					>
						{props.item.task}
					</span>
				</label>
			</div>
			<div className="ml-auto flex max-w-full items-center justify-end gap-3 sm:max-w-[65%]">
				{props.tags.length > 0 && (
					<div className="flex min-w-0 flex-wrap items-center justify-end gap-2">
						{props.tags.map((tag) => (
							<span
								key={tag.id}
								className={cx(
									'max-w-full rounded-full px-3 py-1 text-xs font-bold wrap-anywhere text-green-dark',
									props.item.done && 'opacity-50'
								)}
								style={{ backgroundColor: `${tag.color}55` }}
							>
								{tag.name}
							</span>
						))}
					</div>
				)}
				<button
					type="button"
					aria-label={t('editTask')}
					onClick={() => props.onEdit(props.item)}
					className="shrink-0 cursor-pointer rounded text-green-dark hover:text-green-dark/50 focus:outline-0 focus-within:ring-4 focus-within:ring-pistachio"
				>
					<PencilSquareIcon className="h-6 w-6 stroke-2" />
				</button>
				{props.item.done && (
					<button
						onClick={() => props.onDelete(props.item.id)}
						className="shrink-0 cursor-pointer rounded text-red hover:text-red/50 focus:outline-0 focus-within:ring-4 focus-within:ring-pistachio"
					>
						<TrashIcon className="h-6 w-6 stroke-2" />
					</button>
				)}
				<ArrowsUpDownIcon className="h-6 w-6 shrink-0 stroke-2 text-green-dark" />
			</div>
		</Reorder.Item>
	);
};

export default TaskItem;
