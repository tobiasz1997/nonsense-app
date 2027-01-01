import type { RootState } from '@store/store';
import {
	MAX_TASKS_BYTES,
	parseTasksData
} from '@components/features/Todo/taskData';
import { createListenerMiddleware } from '@reduxjs/toolkit';
import {
	addTasks,
	beginTaskSave,
	loadTasks,
	prepareTaskOverwrite,
	setTaskOverwriteVersion,
	taskLoadFailed,
	taskSaveFailed,
	taskSaveSucceeded
} from '@store/slices/tasks.slice';
import { localStorageSet } from '@utils/localStorage';
import { TASKS_KEY } from '../../const/storageKeys.const';
import { createAzureStorage, StorageError } from '../../storage/azureStorage';

const taskListenerMiddleware = createListenerMiddleware();
const listen = taskListenerMiddleware.startListening.withTypes<RootState>();

listen({
	actionCreator: loadTasks,
	effect: async (_, api) => {
		const { scope, generation, sync } = api.getState().tasksSlice;
		if (
			scope === undefined ||
			sync !== 'loading' ||
			api.getOriginalState().tasksSlice.sync === 'loading'
		) {
			return;
		}
		try {
			const stored =
				scope === null ? null : await createAzureStorage('tasks', scope).get();
			const raw =
				scope === null ? window.localStorage.getItem(TASKS_KEY) : stored?.data;
			const data =
				raw == null
					? { items: [], tags: [] }
					: parseTasksData(JSON.parse(raw), scope === null);
			api.dispatch(addTasks({ data, etag: stored?.etag ?? null, generation }));
		} catch {
			api.dispatch(taskLoadFailed(generation));
		}
	}
});

listen({
	predicate: (_, current, previous) => {
		const tasks = current.tasksSlice;
		return (
			tasks.loaded &&
			tasks.dirty &&
			tasks.sync === 'ready' &&
			(tasks.revision !== previous.tasksSlice.revision ||
				previous.tasksSlice.sync !== 'ready')
		);
	},
	effect: async (_, api) => {
		api.cancelActiveListeners();
		const { generation, scope } = api.getState().tasksSlice;
		if (scope === undefined) {
			return;
		}
		if (scope !== null) {
			try {
				await api.delay(2000);
			} catch {
				return;
			}
		}
		const {
			items,
			tags,
			etag,
			revision,
			sync,
			generation: currentGeneration
		} = api.getState().tasksSlice;
		if (currentGeneration !== generation || sync !== 'ready') {
			return;
		}
		api.dispatch(beginTaskSave());
		try {
			const data = parseTasksData({ items, tags });
			let version = etag;
			if (scope === null) {
				localStorageSet(TASKS_KEY, data);
			} else {
				const body = JSON.stringify(data);
				if (new TextEncoder().encode(body).length > MAX_TASKS_BYTES) {
					throw new Error('Tasks data too large');
				}
				version = await createAzureStorage('tasks', scope).save(body, etag);
			}
			api.dispatch(taskSaveSucceeded({ generation, revision, etag: version }));
		} catch (error) {
			api.dispatch(
				taskSaveFailed({
					generation,
					conflict: error instanceof StorageError && error.status === 412
				})
			);
		}
	}
});

listen({
	actionCreator: prepareTaskOverwrite,
	effect: async (_, api) => {
		const { scope, generation, sync } = api.getState().tasksSlice;
		if (
			!scope ||
			sync !== 'saving' ||
			api.getOriginalState().tasksSlice.sync !== 'conflict'
		) {
			return;
		}
		try {
			const stored = await createAzureStorage('tasks', scope).get();
			api.dispatch(
				setTaskOverwriteVersion({ generation, etag: stored?.etag ?? null })
			);
		} catch {
			api.dispatch(taskSaveFailed({ generation, conflict: true }));
		}
	}
});

export const taskMiddleware = taskListenerMiddleware.middleware;
