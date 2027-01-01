import type { FinanceCategory } from '@interfaces/finance';
import type { ComponentType, SVGProps } from 'react';
import { Button } from '@components/ui/Buttons';
import FormInput from '@components/ui/FormInput';
import FormInputColor from '@components/ui/FormInputColor';
import Header from '@components/ui/Header';
import Modal from '@components/ui/Modal';
import ModalBox from '@components/ui/ModalBox';
import {
	TagIcon,
	HomeIcon,
	TruckIcon,
	ShoppingCartIcon,
	BriefcaseIcon,
	HeartIcon,
	BanknotesIcon,
	TicketIcon,
	ChartBarIcon,
	GlobeAltIcon,
	GiftIcon,
	BuildingLibraryIcon,
	ArrowPathIcon,
	MusicalNoteIcon,
	BookOpenIcon,
	TrophyIcon
} from '@heroicons/react/24/outline';
import { useTranslations } from 'next-intl';
import { useForm, useWatch } from 'react-hook-form';
import {
	BicycleIcon,
	MountainIcon,
	SkiingIcon,
	RunningIcon
} from './CategoryIcons';
import { categoryColor } from './settingsHelpers';

type Props = {
	item: FinanceCategory;
	siblings: FinanceCategory[];
	onSave: (item: FinanceCategory) => void;
	onClose: () => void;
};
export const categoryIcons = new Map<
	string,
	ComponentType<SVGProps<SVGSVGElement>>
>([
	['tag', TagIcon],
	['home', HomeIcon],
	['car', TruckIcon],
	['shopping', ShoppingCartIcon],
	['work', BriefcaseIcon],
	['health', HeartIcon],
	['money', BanknotesIcon],
	['ticket', TicketIcon],
	['chart', ChartBarIcon],
	['travel', GlobeAltIcon],
	['gift', GiftIcon],
	['bank', BuildingLibraryIcon],
	['subscription', ArrowPathIcon],
	['bicycle', BicycleIcon],
	['mountain', MountainIcon],
	['skiing', SkiingIcon],
	['running', RunningIcon],
	['music', MusicalNoteIcon],
	['books', BookOpenIcon],
	['sport', TrophyIcon]
]);

export const CategoryEditor = ({ item, siblings, onSave, onClose }: Props) => {
	const t = useTranslations('finances.config');
	const {
		register,
		handleSubmit,
		setValue,
		control,
		formState: { errors }
	} = useForm({
		defaultValues: {
			name: item.name,
			color: categoryColor(item.color),
			icon: item.icon
		}
	});
	const [color, icon] = useWatch({ control, name: ['color', 'icon'] });
	const title = item.name
		? 'editTitle'
		: item.parentId
			? 'addChild'
			: 'addCategory';
	return (
		<Modal>
			<ModalBox onClose={onClose}>
				<form
					className="max-h-[80dvh] space-y-4 overflow-auto p-1 text-green-dark dark:text-white"
					onSubmit={handleSubmit((values) =>
						onSave({ ...item, ...values, name: values.name.trim() })
					)}
				>
					<Header as="h3" title={t(title)} className="pr-10" />
					<FormInput
						label={t('name')}
						error={errors.name?.message}
						{...register('name', {
							validate: (value) =>
								!value.trim()
									? t('required')
									: siblings.some(
												(other) =>
													other.id !== item.id &&
													other.name.trim().toLowerCase() ===
														value.trim().toLowerCase()
										  )
										? t('duplicate')
										: true
						})}
					/>
					<div className="flex items-center gap-3">
						<span>{t('color')}</span>
						<FormInputColor
							aria-label={t('color')}
							value={color ?? '#183a1d'}
							onChange={(event) => setValue('color', event.target.value)}
						/>
						<Button
							className="max-w-max"
							type="button"
							size="small"
							variant="secondary"
							onClick={() => setValue('color', null)}
						>
							{t('clearColor')}
						</Button>
					</div>
					<fieldset>
						<legend className="mb-2">{t('icon')}</legend>
						<div className="grid grid-cols-6 gap-2">
							{Array.from(categoryIcons, ([key, Icon]) => (
								<Button
									key={key}
									type="button"
									variant={icon === key ? 'tertiary' : 'quaternary'}
									size="fit"
									className="h-10"
									aria-label={t(`icons.${key}`)}
									aria-pressed={icon === key}
									icon={<Icon stroke={color ?? 'currentColor'} />}
									onClick={() => setValue('icon', icon === key ? null : key)}
								/>
							))}
						</div>
					</fieldset>
					<Button type="submit">{t('save')}</Button>
				</form>
			</ModalBox>
		</Modal>
	);
};
