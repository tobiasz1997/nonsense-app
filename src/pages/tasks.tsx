import type { AppPage } from '@interfaces/appPage';
import { useTaskScope } from '@components/features/Todo/TasksSession';
import TodoList from '@components/features/Todo/TodoList';
import { Button } from '@components/ui/Buttons';
import { useConfirmation } from '@components/ui/ConfirmationModal';
import Header from '@components/ui/Header';
import Loader from '@components/ui/Loader';
import { StorageSyncStatus } from '@components/ui/StorageSyncStatus/StorageSyncStatus';
import {
	loadTasks,
	prepareTaskOverwrite,
	retryTaskSave
} from '@store/slices/tasks.slice';
import { useAppDispatch, useAppSelector } from '@store/store';
import { useTranslations } from 'next-intl';

const TasksPage: AppPage = () => {
	const t = useTranslations('tasks');
	const scope = useTaskScope();
	const dispatch = useAppDispatch();
	const confirm = useConfirmation();
	const tasks = useAppSelector((state) => state.tasksSlice);
	const matchesScope = scope !== undefined && tasks.scope === scope;
	const loading =
		!matchesScope || tasks.sync === 'idle' || tasks.sync === 'loading';

	const getStatus = () => {
		if (loading) {
			return 'loading';
		}
		switch (tasks.sync) {
			case 'idle':
				return 'loading';
			case 'ready':
				return tasks.dirty ? 'unsaved' : 'saved';
			case 'loadError':
				return 'error';
			default:
				return tasks.sync;
		}
	};

	const handleConflict = async (overwrite: boolean) => {
		if (
			await confirm({
				title: t(overwrite ? 'sync.overwriteTitle' : 'sync.reloadTitle'),
				content: t(overwrite ? 'sync.overwriteHint' : 'sync.reloadHint'),
				variant: 'delete'
			})
		) {
			dispatch(overwrite ? prepareTaskOverwrite() : loadTasks());
		}
	};

	const status = getStatus();
	const showStatus = scope != null || (matchesScope && status === 'error');
	const message =
		tasks.sync === 'loadError' && matchesScope
			? t('sync.loadError')
			: t(`sync.${status}`);

	return (
		<div className="na-p-page space-y-5">
			<Header title={t('listTitle')}>
				{showStatus && (
					<StorageSyncStatus state={status} message={message}>
						{matchesScope && tasks.sync === 'loadError' && (
							<Button size="small" onClick={() => dispatch(loadTasks())}>
								{t('sync.retry')}
							</Button>
						)}
						{matchesScope && tasks.sync === 'error' && (
							<Button size="small" onClick={() => dispatch(retryTaskSave())}>
								{t('sync.retry')}
							</Button>
						)}
						{matchesScope && tasks.sync === 'conflict' && (
							<>
								<Button size="small" onClick={() => handleConflict(false)}>
									{t('sync.reload')}
								</Button>
								<Button size="small" onClick={() => handleConflict(true)}>
									{t('sync.overwrite')}
								</Button>
							</>
						)}
					</StorageSyncStatus>
				)}
			</Header>

			{/*TODO: fix/replace api*/}
			{/*<section className="mx-auto max-w-(--breakpoint-md)">*/}
			{/*	<TasksIdea />*/}
			{/*</section>*/}

			{loading && <Loader />}
			{matchesScope && tasks.loaded && !loading && (
				<TodoList key={tasks.generation} />
			)}
		</div>
	);
};

TasksPage.layoutType = 'full';
export default TasksPage;
