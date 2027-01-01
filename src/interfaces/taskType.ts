export interface TaskType {
	id: string;
	task: string;
	done: boolean;
	createdAt: string;
	tagIds: string[];
}

export type TaskTag = { id: string; name: string; color: string };

export type TasksData = { items: TaskType[]; tags: TaskTag[] };
