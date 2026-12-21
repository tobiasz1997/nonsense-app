import type {
	EconomicIndicator,
	EconomicMode,
	EconomicPoint
} from '@api/gus.api';
import EconomicHistoryChart from '@components/features/EconomicIndicators/EconomicHistoryChart';
import Header from '@components/ui/Header';
import Modal from '@components/ui/Modal';
import ModalBox from '@components/ui/ModalBox';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

type Props = {
	indicator: EconomicIndicator;
	mode: EconomicMode;
	history: EconomicPoint[];
	onClose: () => void;
};

const EconomicHistoryModal = ({ indicator, mode, history, onClose }: Props) => {
	const t = useTranslations('economicIndicators');
	const returnFocusRef = useRef<HTMLElement | null>(null);
	const contentRef = useRef<HTMLDivElement | null>(null);
	const modeLabel = mode === 'year' ? t('year') : t(`${indicator}Previous`);

	useEffect(() => {
		const activeElement = document.activeElement;
		returnFocusRef.current =
			activeElement instanceof HTMLElement ? activeElement : null;
		const handleKeyDown = (event: KeyboardEvent) => {
			if (event.key !== 'Tab') {
				return;
			}
			const dialog = contentRef.current?.closest('[role="dialog"]');
			const buttons = dialog?.querySelectorAll<HTMLElement>(
				'button:not(:disabled), a[href]'
			);
			const first = buttons?.[0];
			const last = buttons?.[buttons.length - 1];
			if (
				event.shiftKey &&
				(event.target === first || event.target === contentRef.current)
			) {
				event.preventDefault();
				last?.focus();
			} else if (!event.shiftKey && event.target === last) {
				event.preventDefault();
				first?.focus();
			}
		};
		document.addEventListener('keydown', handleKeyDown);
		return () => {
			document.removeEventListener('keydown', handleKeyDown);
			returnFocusRef.current?.focus();
		};
	}, []);

	return (
		<Modal>
			<ModalBox onClose={onClose}>
				<div
					tabIndex={-1}
					className="max-h-[75dvh] overflow-y-auto outline-none"
					ref={(node) => {
						contentRef.current = node;
						const dialog = node?.closest('[role="dialog"]');
						dialog?.setAttribute(
							'aria-label',
							t('historyTitle', { name: t(indicator) })
						);
						node?.focus();
					}}
				>
					<Header
						as="h2"
						title={t('historyTitle', { name: t(indicator) })}
						className="pr-8"
					/>
					<p className="my-3 text-sm text-green-dark dark:text-pistachio">
						{t('historyPeriod')} · {modeLabel}
					</p>
					<EconomicHistoryChart
						indicator={indicator}
						mode={mode}
						history={history}
					/>
					<p className="mt-4 text-xs text-green-dark dark:text-pistachio">
						{t('revisions')}
					</p>
				</div>
			</ModalBox>
		</Modal>
	);
};

export default EconomicHistoryModal;
