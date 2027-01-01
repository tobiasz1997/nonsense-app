import AddTaskForm from '@components/features/Todo/AddTaskForm';
import TaskItem from '@components/features/Todo/TaskItem';
import { Button } from '@components/ui/Buttons';
import CustomBox from '@components/ui/CustomBox';
import FormSelect from '@components/ui/FormSelect';
import Header from '@components/ui/Header';
import Modal from '@components/ui/Modal';
import ModalBox from '@components/ui/ModalBox';
import { PlusIcon } from '@heroicons/react/24/solid';
import useArrayHelpers from '@hooks/useArrayHelpers';
import { useKeyPress } from '@hooks/useKeyPress';
import { useReturnFocus } from '@hooks/useReturnFocus';
import { SelectOption } from '@interfaces/selectOption';
import { TaskFormType } from '@interfaces/taskFormType';
import { TaskType } from '@interfaces/taskType';
import { todoListSortByOptions } from '@interfaces/todoListSortByOptions';
import {
	addTask,
	deleteTask,
	editTask,
	reorderTasks,
	setTaskStatus,
	sortTasks
} from '@store/slices/tasks.slice';
import { useAppDispatch, useAppSelector } from '@store/store';
import { Reorder } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { FC, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

const TodoList: FC = () => {
	const t = useTranslations('tasks');
	const [isAddTaskModalVisible, setIsAddTaskModalVisible] = useState(false);
	const [tagFilter, setTagFilter] = useState('');
	const [editingTask, setEditingTask] = useState<TaskType>();
	const { moveItem } = useArrayHelpers<TaskType>();
	const tasks = useAppSelector((state) => state.tasksSlice.items);
	const tags = useAppSelector((state) => state.tasksSlice.tags);
	const dispatch = useAppDispatch();
	const activeTagFilter = tags.some((tag) => tag.id === tagFilter)
		? tagFilter
		: '';
	const visibleTasks = activeTagFilter
		? tasks.filter((task) => task.tagIds.includes(activeTagFilter))
		: tasks;

	useReturnFocus(isAddTaskModalVisible);

	useKeyPress(['ArrowDown', 'ArrowUp'], (event) => {
		const element = event.target as HTMLElement;

		const taskId =
			element.closest<HTMLElement>('[data-task-id]')?.dataset.taskId;

		if (!taskId) {
			return;
		}

		dispatch(
			reorderTasks(
				moveItem(
					visibleTasks,
					(task) => task.id === taskId,
					event.key === 'ArrowUp' ? 'up' : 'down'
				)
			)
		);
	});

	const handleAddTask = (payload: TaskFormType) => {
		dispatch(
			addTask({
				id: uuidv4(),
				task: payload.task,
				tagIds: payload.tagIds,
				createdAt: new Date().toISOString()
			})
		);
		setIsAddTaskModalVisible(false);
	};

	const handleEditTask = (payload: TaskFormType) => {
		if (editingTask) {
			dispatch(editTask({ id: editingTask.id, ...payload }));
		}
		setIsAddTaskModalVisible(false);
	};

	const handleOpenAddTask = () => {
		setEditingTask(undefined);
		setIsAddTaskModalVisible(true);
	};

	const handleOpenEditTask = (item: TaskType) => {
		setEditingTask(item);
		setIsAddTaskModalVisible(true);
	};

	const sortByOptionsList: SelectOption[] = [
		{
			label: t('sort.completed'),
			value: 'completed' as todoListSortByOptions
		},
		{
			label: t('sort.notCompleted'),
			value: 'notCompleted' as todoListSortByOptions
		},
		{
			label: t('sort.createdDate'),
			value: 'createdDate' as todoListSortByOptions
		}
	];

	return (
		<>
			<CustomBox>
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="flex flex-wrap items-center gap-3">
						<FormSelect
							aria-label={t('sortLabel')}
							options={sortByOptionsList}
							onChange={(e) =>
								dispatch(sortTasks(e.target.value as todoListSortByOptions))
							}
						/>
						<FormSelect
							aria-label={t('filterTag')}
							options={[
								{ value: '', label: t('allTags') },
								...tags.map(({ id, name }) => ({ value: id, label: name }))
							]}
							value={activeTagFilter}
							onChange={(event) => setTagFilter(event.target.value)}
						/>
					</div>
					<Button
						className="max-w-max"
						aria-label={t('addTask')}
						variant="quaternary"
						icon={<PlusIcon />}
						onClick={handleOpenAddTask}
					/>
				</div>
				<Reorder.Group
					className="space-y-5"
					axis="y"
					values={visibleTasks}
					onReorder={(value) => dispatch(reorderTasks(value))}
				>
					{visibleTasks.map((item) => (
						<TaskItem
							key={item.id}
							item={item}
							tags={tags.filter((tag) => item.tagIds.includes(tag.id))}
							onStatusChange={(id) => dispatch(setTaskStatus(id))}
							onDelete={(id) => dispatch(deleteTask(id))}
							onEdit={handleOpenEditTask}
						/>
					))}
				</Reorder.Group>
			</CustomBox>

			{isAddTaskModalVisible && (
				<Modal>
					<ModalBox onClose={() => setIsAddTaskModalVisible(false)}>
						<Header as="h2" title={t(editingTask ? 'editTask' : 'addTask')} />
						<AddTaskForm
							initialTask={editingTask}
							onSubmit={editingTask ? handleEditTask : handleAddTask}
						/>
					</ModalBox>
				</Modal>
			)}
		</>
	);
};

export default TodoList;
