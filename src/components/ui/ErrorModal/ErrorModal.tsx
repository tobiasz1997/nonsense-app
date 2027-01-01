import { Button } from '@components/ui/Buttons';
import Header from '@components/ui/Header';
import Modal from '@components/ui/Modal';
import ModalBox from '@components/ui/ModalBox';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

type Props = {
	onClose: () => void;
	onAction: () => void;
	label?: string;
};

const ErrorModal: FC<Props> = (props) => {
	const t = useTranslations('common');

	return (
		<Modal>
			<ModalBox onClose={props.onClose}>
				<Header as="h2" title={t('errorTitle')} />
				<p className="text-green-dark dark:text-yellow mt-3 mb-5">
					{t('unexpectedError')}
				</p>
				<div className="flex justify-center">
					<Button className="max-w-max" onClick={props.onAction}>
						{props.label ?? t('ok')}
					</Button>
				</div>
			</ModalBox>
		</Modal>
	);
};

export default ErrorModal;
