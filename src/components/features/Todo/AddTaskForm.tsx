import type { TaskTag, TaskType } from '@interfaces/taskType';
import { MAX_TASK_TAGS } from '@components/features/Todo/taskData';
import { Button, GenerateColorButton } from '@components/ui/Buttons';
import { useConfirmation } from '@components/ui/ConfirmationModal';
import FormInput from '@components/ui/FormInput';
import FormInputColor from '@components/ui/FormInputColor';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { TaskFormType } from '@interfaces/taskFormType';
import { addTaskTag, deleteTaskTag } from '@store/slices/tasks.slice';
import { useAppDispatch, useAppSelector } from '@store/store';
import { validateRequired } from '@utils/validators';
import cx from 'classnames';
import { useTranslations } from 'next-intl';
import { FC, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { v4 as uuid } from 'uuid';

type Props = {
	onSubmit: (payload: TaskFormType) => void;
	initialTask?: TaskType;
};

const AddTaskForm: FC<Props> = (props) => {
	const t = useTranslations();
	const [addingTag, setAddingTag] = useState(false);
	const [tagName, setTagName] = useState('');
	const [tagColor, setTagColor] = useState('#90c661');
	const [tagError, setTagError] = useState('');
	const tags = useAppSelector((state) => state.tasksSlice.tags);
	const dispatch = useAppDispatch();
	const confirm = useConfirmation();
	const {
		register,
		handleSubmit,
		control,
		setValue,
		getValues,
		formState: { errors }
	} = useForm<TaskFormType>({
		defaultValues: {
			task: props.initialTask?.task ?? '',
			tagIds: props.initialTask?.tagIds ?? []
		}
	});
	const selectedTagIds = useWatch({ control, name: 'tagIds' });
	const tagLimitReached = selectedTagIds.length >= MAX_TASK_TAGS;

	const handleAddTag = () => {
		const name = tagName.trim();
		if (!name || name.length > 60) {
			setTagError(t('tasks.invalidTagName'));
			return;
		}
		if (tags.some((tag) => tag.name.toLowerCase() === name.toLowerCase())) {
			setTagError(t('tasks.duplicateTag'));
			return;
		}
		const id = uuid();
		dispatch(addTaskTag({ id, name, color: tagColor }));
		const current = getValues('tagIds');
		if (current.length < MAX_TASK_TAGS) {
			setValue('tagIds', [...current, id]);
		}
		setTagName('');
		setTagError('');
		setAddingTag(false);
	};

	const handleDeleteTag = async (tag: TaskTag) => {
		if (
			await confirm({
				title: t('tasks.deleteTag', { name: tag.name }),
				content: t('tasks.deleteTagHint'),
				variant: 'delete'
			})
		) {
			dispatch(deleteTaskTag(tag.id));
			setValue(
				'tagIds',
				getValues('tagIds').filter((id) => id !== tag.id)
			);
		}
	};

	const handleToggleTag = (id: string) => {
		const current = getValues('tagIds');
		if (current.includes(id)) {
			setValue(
				'tagIds',
				current.filter((tagId) => tagId !== id)
			);
		} else if (current.length < MAX_TASK_TAGS) {
			setValue('tagIds', [...current, id]);
		}
	};

	return (
		<form className="mt-5" noValidate onSubmit={handleSubmit(props.onSubmit)}>
			<FormInput
				autoFocus
				{...register('task', validateRequired<TaskFormType, 'task'>())}
				placeholder={t('tasks.taskPlaceholder')}
				error={errors.task?.message && t(`validation.${errors.task?.message}`)}
			/>
			<fieldset className="mt-4 space-y-3">
				<legend className="sr-only">{t('tasks.tags')}</legend>
				<div className="flex flex-wrap items-center gap-2">
					{tags.map((tag) => (
						<div
							key={tag.id}
							className={cx(
								'inline-flex max-w-full items-center rounded-full border border-transparent text-sm font-bold text-green-dark dark:text-white',
								selectedTagIds.includes(tag.id) && 'ring-2 ring-green'
							)}
							style={{ backgroundColor: `${tag.color}55` }}
						>
							<button
								type="button"
								aria-pressed={selectedTagIds.includes(tag.id)}
								disabled={tagLimitReached && !selectedTagIds.includes(tag.id)}
								className="min-w-0 cursor-pointer rounded-full px-3 py-1 wrap-anywhere focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange disabled:cursor-not-allowed disabled:opacity-50"
								onClick={() => handleToggleTag(tag.id)}
							>
								{tag.name}
							</button>
							<button
								type="button"
								aria-label={t('tasks.deleteTag', { name: tag.name })}
								className="mr-1 shrink-0 cursor-pointer rounded-full p-1 hover:bg-black/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange"
								onClick={() => handleDeleteTag(tag)}
							>
								<XMarkIcon className="size-4" aria-hidden="true" />
							</button>
						</div>
					))}
					<Button
						type="button"
						size="small"
						variant="secondary"
						className="max-w-max"
						onClick={() => setAddingTag((value) => !value)}
						aria-expanded={addingTag}
					>
						{t('tasks.addTag')}
					</Button>
				</div>
				{tagLimitReached && (
					<output className="block text-sm text-green-dark dark:text-white">
						{t('tasks.tagLimit', { count: MAX_TASK_TAGS })}
					</output>
				)}
				{addingTag && (
					<div className="space-y-2">
						<FormInput
							label={t('tasks.tagName')}
							value={tagName}
							maxLength={60}
							onChange={(event) => {
								setTagName(event.target.value);
								setTagError('');
							}}
							error={tagError || undefined}
						/>
						<div className="grid grid-cols-3 items-center gap-2">
							<FormInputColor
								fullWidth
								aria-label={t('tasks.tagColor')}
								value={tagColor}
								onChange={(event) => setTagColor(event.target.value)}
							/>
							<GenerateColorButton
								onGenerate={setTagColor}
								className="text-sm whitespace-normal! sm:text-base"
							/>
							<Button
								type="button"
								className="text-sm whitespace-normal! sm:text-base"
								onClick={handleAddTag}
							>
								{t('tasks.saveTag')}
							</Button>
						</div>
					</div>
				)}
			</fieldset>
			<div className="mt-5">
				<Button>{t(props.initialTask ? 'common.save' : 'common.add')}</Button>
			</div>
		</form>
	);
};

export default AddTaskForm;
