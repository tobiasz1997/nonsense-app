import type { TasksData, TaskTag, TaskType } from '@interfaces/taskType';

export const MAX_TASKS_BYTES = 1_000_000;
export const MAX_TASK_TAGS = 5;

export const parseTasksData = (value: unknown, legacy = false): TasksData => {
	const source =
		legacy && Array.isArray(value) ? { items: value, tags: [] } : value;
	if (
		!isRecord(source) ||
		!Array.isArray(source.items) ||
		!Array.isArray(source.tags)
	) {
		throw new Error('Invalid tasks data');
	}

	const tags: TaskTag[] = [];
	const tagIds = new Set<string>();
	const names = new Set<string>();
	for (const tag of source.tags) {
		if (
			!isRecord(tag) ||
			!isId(tag.id) ||
			tagIds.has(tag.id) ||
			typeof tag.name !== 'string' ||
			!tag.name.trim() ||
			tag.name.length > 60 ||
			names.has(tag.name.trim().toLowerCase()) ||
			typeof tag.color !== 'string' ||
			!/^#[0-9a-f]{6}$/i.test(tag.color)
		) {
			throw new Error('Invalid task tag');
		}
		tagIds.add(tag.id);
		names.add(tag.name.trim().toLowerCase());
		tags.push({ id: tag.id, name: tag.name.trim(), color: tag.color });
	}
	const items: TaskType[] = [];
	const taskIds = new Set<string>();
	for (const item of source.items) {
		if (
			!isRecord(item) ||
			!isId(item.id) ||
			taskIds.has(item.id) ||
			typeof item.task !== 'string' ||
			typeof item.done !== 'boolean' ||
			typeof item.createdAt !== 'string' ||
			!Number.isFinite(Date.parse(item.createdAt))
		) {
			throw new Error('Invalid task');
		}
		let assignedTagIds = item.tagIds;
		if (assignedTagIds === undefined) {
			const oldTagId = legacy && item.tagId === undefined ? null : item.tagId;
			assignedTagIds = oldTagId === null ? [] : [oldTagId];
		}
		if (!areTaskTagIdsValid(assignedTagIds, tagIds)) {
			throw new Error('Invalid task tag reference');
		}
		taskIds.add(item.id);
		items.push({
			id: item.id,
			task: item.task,
			done: item.done,
			createdAt: new Date(item.createdAt).toISOString(),
			tagIds: assignedTagIds
		});
	}
	return { items, tags };
};

export const areTaskTagIdsValid = (
	value: unknown,
	availableTagIds: ReadonlySet<string>
): value is string[] =>
	Array.isArray(value) &&
	value.length <= MAX_TASK_TAGS &&
	new Set(value).size === value.length &&
	value.every((id) => typeof id === 'string' && availableTagIds.has(id));

const isRecord = (value: unknown): value is Record<string, unknown> =>
	typeof value === 'object' && value !== null && !Array.isArray(value);

const isId = (value: unknown): value is string =>
	typeof value === 'string' && value.length > 0 && value.length <= 100;
