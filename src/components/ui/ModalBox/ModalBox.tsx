/* eslint-disable jsx-a11y/prefer-tag-over-role */
import { Button } from '@components/ui/Buttons';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { useKeyPress } from '@hooks/useKeyPress';
import { FC, PropsWithChildren, useRef } from 'react';

type Props = {
	onClose: () => void;
	ariaLabelledBy?: string;
};

const ModalBox: FC<Props & PropsWithChildren> = (props) => {
	const dialogRef = useRef<HTMLDivElement>(null);
	useKeyPress('Escape', () => {
		const dialogs = document.querySelectorAll(
			'[role="dialog"][aria-modal="true"]'
		);
		if (dialogs[dialogs.length - 1] === dialogRef.current) {
			props.onClose();
		}
	});

	return (
		<div
			ref={dialogRef}
			role="dialog"
			aria-modal="true"
			aria-labelledby={props.ariaLabelledBy}
			className="m-3 w-full max-w-(--breakpoint-sm)"
		>
			<div className="relative rounded-xl bg-pistachio dark:bg-gray-500 p-5 dark:border dark:border-gray-700">
				<div className="absolute top-3 right-3">
					<Button
						className="p-1"
						size="fit"
						icon={<XMarkIcon />}
						onClick={props.onClose}
					/>
				</div>
				{props.children}
			</div>
		</div>
	);
};

export default ModalBox;
