import GameResultPanel from '@components/features/Blackjack/GameResultPanel';
import GameStatsPanel from '@components/features/Blackjack/GameStatsPanel';
import PlayerStatsPanel from '@components/features/Blackjack/PlayerStatsPanel';
import { Button } from '@components/ui/Buttons';
import Modal from '@components/ui/Modal';
import ModalBox from '@components/ui/ModalBox';
import { useTranslations } from 'next-intl';
import { FC, useState } from 'react';

const GameStatsMobileView: FC = () => {
	const t = useTranslations('blackjack');

	const [isModalVisible, setIsModalVisible] = useState(false);

	return (
		<>
			<Button
				size="small"
				variant="secondary"
				onClick={() => setIsModalVisible(true)}
			>
				{t('stats')}
			</Button>

			{isModalVisible && (
				<Modal>
					<ModalBox onClose={() => setIsModalVisible(false)}>
						<div className="gap-3 flex-col flex mt-6">
							<GameResultPanel />
							<PlayerStatsPanel />
							<GameStatsPanel />
						</div>
					</ModalBox>
				</Modal>
			)}
		</>
	);
};

export default GameStatsMobileView;
