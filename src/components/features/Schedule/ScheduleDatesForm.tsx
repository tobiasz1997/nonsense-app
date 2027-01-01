import { Button } from '@components/ui/Buttons';
import CustomBox from '@components/ui/CustomBox';
import FormCheckbox from '@components/ui/FormCheckbox';
import FormInput from '@components/ui/FormInput';
import Header from '@components/ui/Header';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { IScheduleDatesForm, IScheduleDay } from '@interfaces/scheduleType';
import { validateInputWithNumbers, validateRequired } from '@utils/validators';
import { useTranslations } from 'next-intl';
import { ChangeEvent, FC, useEffect, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';

type Props = {
	dates: Date[];
	onSubmit: (payload: IScheduleDatesForm) => void;
};

const ScheduleDatesForm: FC<Props> = (props) => {
	const t = useTranslations();

	const [isReplicate, setIsReplicate] = useState(false);

	const {
		register,
		handleSubmit,
		control,
		getValues,
		setValue,
		formState: { errors }
	} = useForm<IScheduleDatesForm>({
		reValidateMode: 'onChange',
		defaultValues: {
			plans: props.dates.map(
				(x) =>
					({
						day: x.getDate(),
						project: '',
						hours: '',
						comment: ''
					}) as IScheduleDay
			)
		}
	});

	const { fields, remove } = useFieldArray({
		control,
		name: 'plans'
	});

	useEffect(() => {
		setValue(
			'plans',
			props.dates.map(
				(x) =>
					({
						day: x.getDate(),
						project: '',
						hours: '',
						comment: ''
					}) as IScheduleDay
			)
		);
	}, [props.dates, setValue]);

	const handleProjectChange = (
		event: ChangeEvent<HTMLInputElement>,
		idx: number,
		prop: 'project' | 'hours' | 'comment'
	) => {
		if (isReplicate) {
			getValues().plans.forEach((_, i) => {
				if (i === idx) {
					return;
				}
				setValue(`plans.${i}.${prop}`, event.target.value);
			});
		}
	};

	return (
		<CustomBox header={<Header as="h2" title={t('schedule.formTitle')} />}>
			<div className="flex">
				<FormCheckbox
					label={t('schedule.replicate')}
					checked={isReplicate}
					onChange={() => setIsReplicate((prevState) => !prevState)}
				/>
			</div>
			<form noValidate onSubmit={handleSubmit(props.onSubmit)}>
				<table className="w-full rounded-xl border-2 border-orange">
					<thead className="hidden md:table-header-group">
						<tr className="w-full border-b border-orange text-left font-bold text-green-dark dark:text-pistachio">
							<th className="p-3">{t('schedule.index')}</th>
							<th className="p-3">{t('schedule.day')}</th>
							<th className="p-3">{t('schedule.project')}</th>
							<th className="p-3">{t('schedule.hours')}</th>
							<th className="p-3">{t('schedule.comment')}</th>
							<th className="p-3">{t('schedule.actions')}</th>
						</tr>
					</thead>
					<tbody>
						{fields.map((item, idx) => (
							<tr
								key={item.id}
								className="grid border-b border-orange sm:grid-cols-2 md:table-row"
							>
								<td className="p-1 md:p-3 text-lg text-zinc-800 dark:text-pistachio">
									{idx + 1}
								</td>
								<td className="p-1 md:p-3">
									<div className="text-xl font-bold text-zinc-800 dark:text-pistachio">
										{item.day}
									</div>
								</td>
								<td className="p-1 md:p-3">
									<FormInput
										{...register(`plans.${idx}.project`, {
											...validateRequired<
												IScheduleDatesForm,
												`plans.${number}.hours`
											>(),
											onChange: (x) => handleProjectChange(x, idx, 'project')
										})}
										error={
											errors.plans?.[idx]?.project?.message &&
											t(`validation.${errors.plans?.[idx]?.project?.message}`)
										}
										dimension="small"
										placeholder={t('schedule.project')}
									/>
								</td>
								<td className="p-1 md:p-3">
									<FormInput
										{...register(`plans.${idx}.hours`, {
											...validateInputWithNumbers<
												IScheduleDatesForm,
												`plans.${number}.hours`
											>(),
											onChange: (x) => handleProjectChange(x, idx, 'hours')
										})}
										error={
											errors.plans?.[idx]?.hours?.message &&
											t(`validation.${errors.plans?.[idx]?.hours?.message}`)
										}
										dimension="small"
										placeholder={t('schedule.hours')}
									/>
								</td>
								<td className="p-1 md:p-3">
									<FormInput
										{...register(`plans.${idx}.comment`, {
											onChange: (x) => handleProjectChange(x, idx, 'comment')
										})}
										dimension="small"
										placeholder={t('schedule.comment')}
									/>
								</td>
								<td className="p-1 md:p-3">
									<Button
										onClick={() => remove(idx)}
										className="max-w-max"
										size="small"
										variant="delete"
										icon={<XMarkIcon />}
									/>
								</td>
							</tr>
						))}
					</tbody>
				</table>

				<div className="mt-5">
					<Button type="submit">{t('schedule.generateReport')}</Button>
				</div>
			</form>
		</CustomBox>
	);
};

export default ScheduleDatesForm;
