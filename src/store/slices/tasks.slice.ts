import type { TasksData, TaskTag, TaskType } from '@interfaces/taskType';
import type { todoListSortByOptions } from '@interfaces/todoListSortByOptions';
import { areTaskTagIdsValid } from '@components/features/Todo/taskData';
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type TaskScope = string | null | undefined;
export type TaskSync =
	| 'idle'
	| 'loading'
	| 'ready'
	| 'saving'
	| 'error'
	| 'conflict'
	| 'loadError';

type TasksState = TasksData & {
	scope: TaskScope;
	generation: number;
	revision: number;
	sync: TaskSync;
	loaded: boolean;
	dirty: boolean;
	etag: string | null;
};

const initialState: TasksState = {
	items: [],
	tags: [],
	scope: undefined,
	generation: 0,
	revision: 0,
	sync: 'idle',
	loaded: false,
	dirty: false,
	etag: null
};

const markChanged = (state: TasksState) => {
	state.dirty = true;
	state.revision++;
};

const todosSlice = createSlice({
	name: 'tasks',
	initialState: initialState,
	reducers: {
		addTask(state, action: PayloadAction<Omit<TaskType, 'done'>>) {
			if (
				!state.loaded ||
				!areTaskTagIdsValid(
					action.payload.tagIds,
					new Set(state.tags.map((tag) => tag.id))
				)
			) {
				return;
			}
			state.items.push({ ...action.payload, done: false });
			markChanged(state);
		},
		addTasks(
			state,
			action: PayloadAction<{
				data: TasksData;
				etag: string | null;
				generation: number;
			}>
		) {
			if (state.generation !== action.payload.generation) {
				return;
			}
			state.items = action.payload.data.items;
			state.tags = action.payload.data.tags;
			state.etag = action.payload.etag;
			state.loaded = true;
			state.dirty = false;
			state.sync = 'ready';
		},
		setTaskStatus(state, action: PayloadAction<string>) {
			const task = state.items.find((x) => x.id === action.payload);
			if (state.loaded && task) {
				task.done = !task.done;
				markChanged(state);
			}
		},
		deleteTask(state, action: PayloadAction<string>) {
			if (state.loaded && state.items.some((x) => x.id === action.payload)) {
				state.items = state.items.filter((x) => x.id !== action.payload);
				markChanged(state);
			}
		},
		editTask(
			state,
			action: PayloadAction<Pick<TaskType, 'id' | 'task' | 'tagIds'>>
		) {
			const task = state.items.find((item) => item.id === action.payload.id);
			if (
				state.loaded &&
				task &&
				areTaskTagIdsValid(
					action.payload.tagIds,
					new Set(state.tags.map((tag) => tag.id))
				)
			) {
				task.task = action.payload.task;
				task.tagIds = action.payload.tagIds;
				markChanged(state);
			}
		},
		reorderTasks(state, action: PayloadAction<TaskType[]>) {
			if (!state.loaded) {
				return;
			}
			const byId = new Map(state.items.map((item) => [item.id, item]));
			const reordered = action.payload.map((item) => byId.get(item.id));
			const ids = new Set(action.payload.map((item) => item.id));
			if (ids.size !== reordered.length || reordered.some((item) => !item)) {
				return;
			}
			const ordered = reordered.filter(
				(item): item is TaskType => item !== undefined
			);
			let index = 0;
			const items = state.items.map((item) =>
				ids.has(item.id) ? ordered[index++] : item
			);
			if (
				items.some((item, position) => item.id !== state.items[position].id)
			) {
				state.items = items;
				markChanged(state);
			}
		},
		sortTasks(state, action: PayloadAction<todoListSortByOptions>) {
			if (!state.loaded) {
				return;
			}
			switch (action.payload) {
				case 'completed': {
					state.items.sort((a, b) => Number(b.done) - Number(a.done));
					break;
				}
				case 'notCompleted': {
					state.items.sort((a, b) => Number(a.done) - Number(b.done));
					break;
				}
				case 'createdDate': {
					state.items.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
					break;
				}
			}
			markChanged(state);
		},
		addTaskTag(state, action: PayloadAction<TaskTag>) {
			if (
				state.loaded &&
				!state.tags.some(
					(tag) => tag.name.toLowerCase() === action.payload.name.toLowerCase()
				)
			) {
				state.tags.push(action.payload);
				markChanged(state);
			}
		},
		deleteTaskTag(state, action: PayloadAction<string>) {
			if (
				!state.loaded ||
				!state.tags.some((tag) => tag.id === action.payload)
			) {
				return;
			}
			state.tags = state.tags.filter((tag) => tag.id !== action.payload);
			for (const task of state.items) {
				if (task.tagIds.includes(action.payload)) {
					task.tagIds = task.tagIds.filter((id) => id !== action.payload);
				}
			}
			markChanged(state);
		},
		setTaskScope(state, action: PayloadAction<TaskScope>) {
			if (state.scope !== action.payload) {
				return {
					...initialState,
					scope: action.payload,
					generation: state.generation + 1
				};
			}
		},
		loadTasks(state) {
			if (
				state.scope !== undefined &&
				['idle', 'loadError', 'conflict'].includes(state.sync)
			) {
				state.sync = 'loading';
			}
		},
		taskLoadFailed(state, action: PayloadAction<number>) {
			if (state.generation === action.payload) {
				state.sync = state.loaded ? 'conflict' : 'loadError';
			}
		},
		beginTaskSave(state) {
			state.sync = 'saving';
		},
		taskSaveSucceeded(
			state,
			action: PayloadAction<{
				generation: number;
				revision: number;
				etag: string | null;
			}>
		) {
			if (state.generation === action.payload.generation) {
				state.etag = action.payload.etag;
				state.dirty = state.revision !== action.payload.revision;
				state.sync = 'ready';
			}
		},
		taskSaveFailed(
			state,
			action: PayloadAction<{ generation: number; conflict: boolean }>
		) {
			if (state.generation === action.payload.generation) {
				state.sync = action.payload.conflict ? 'conflict' : 'error';
			}
		},
		retryTaskSave(state) {
			if (state.sync === 'error') {
				state.sync = 'ready';
			}
		},
		prepareTaskOverwrite(state) {
			if (state.sync === 'conflict') {
				state.sync = 'saving';
			}
		},
		setTaskOverwriteVersion(
			state,
			action: PayloadAction<{ generation: number; etag: string | null }>
		) {
			if (state.generation === action.payload.generation) {
				state.etag = action.payload.etag;
				state.sync = 'ready';
				state.dirty = true;
			}
		}
	}
});

export const {
	addTask,
	addTasks,
	setTaskStatus,
	deleteTask,
	editTask,
	reorderTasks,
	sortTasks,
	addTaskTag,
	deleteTaskTag,
	setTaskScope,
	loadTasks,
	taskLoadFailed,
	beginTaskSave,
	taskSaveSucceeded,
	taskSaveFailed,
	retryTaskSave,
	prepareTaskOverwrite,
	setTaskOverwriteVersion
} = todosSlice.actions;

export default todosSlice.reducer;
