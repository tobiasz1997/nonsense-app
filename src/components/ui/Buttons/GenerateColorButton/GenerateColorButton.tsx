import type { ComponentProps } from 'react';
import Button from '@components/ui/Buttons/Button';
import { useTranslations } from 'next-intl';

type Props = Omit<ComponentProps<typeof Button>, 'onClick' | 'type'> & {
	onGenerate: (color: string) => void;
};

const GenerateColorButton = ({ onGenerate, children, ...props }: Props) => {
	const t = useTranslations('common');
	const handleGenerate = () => {
		const color = Math.floor(Math.random() * 0x1000000)
			.toString(16)
			.padStart(6, '0');
		onGenerate(`#${color}`);
	};
	return (
		<Button
			type="button"
			aria-label={t('generateColor')}
			{...props}
			onClick={handleGenerate}
		>
			{children ?? t('generate')}
		</Button>
	);
};

export default GenerateColorButton;
