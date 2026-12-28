import type { ReactNode } from 'react';
import { Button } from '@components/ui/Buttons';
import Header from '@components/ui/Header';
import Modal from '@components/ui/Modal';
import ModalBox from '@components/ui/ModalBox';
import { useTranslations } from 'next-intl';
import { useId } from 'react';

export type ConfirmationOptions = {
	title: string;
	content: ReactNode;
	variant?: 'primary' | 'delete';
};

type Props = ConfirmationOptions & {
	onConfirm: () => void;
	onCancel: () => void;
};

const ConfirmationModal = ({
	title,
	content,
	variant = 'primary',
	onConfirm,
	onCancel
}: Props) => {
	const t = useTranslations('common');
	const titleId = useId();

	return (
		<Modal>
			<ModalBox onClose={onCancel} ariaLabelledBy={titleId}>
				<div className="space-y-3 text-green-dark dark:text-white">
					<div id={titleId}>
						<Header as="h3" title={title} className="pr-10" />
					</div>
					<div>{content}</div>
					<div className="flex items-center gap-2">
						<Button type="button" variant={variant} onClick={onConfirm}>
							{t('confirm')}
						</Button>
						<Button
							type="button"
							variant="secondary"
							autoFocus
							onClick={onCancel}
						>
							{t('cancel')}
						</Button>
					</div>
				</div>
			</ModalBox>
		</Modal>
	);
};

export default ConfirmationModal;
