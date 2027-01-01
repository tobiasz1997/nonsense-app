import TodoList from '@components/features/Todo/TodoList';
import Header from '@components/ui/Header';
import { useLocalStorageHydration } from '@hooks/useLocalStorageHydration';
import { AppPage } from '@interfaces/appPage';
import { TaskType } from '@interfaces/taskType';
import { addTasks } from '@store/slices/tasks.slice';
import { useTranslations } from 'next-intl';
import { TASKS_KEY } from '../const/storageKeys.const';

const TasksPage: AppPage = () => {
	const t = useTranslations('tasks');
	useLocalStorageHydration<TaskType[]>(TASKS_KEY, addTasks);

	return (
		<div className="na-p-page space-y-5">
			<Header title={t('listTitle')} />

			{/*TODO: fix/replace api*/}
			{/*<section className="mx-auto max-w-(--breakpoint-md)">*/}
			{/*	<TasksIdea />*/}
			{/*</section>*/}

			<TodoList />
		</div>
	);
};

TasksPage.layoutType = 'full';
export default TasksPage;
