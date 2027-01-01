import CustomBox from '@components/ui/CustomBox';
import { useAppSelector } from '@store/store';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

const GameStatsPanel: FC = () => {
	const t = useTranslations('blackjack');

	const gamesStats = useAppSelector((state) => state.blackjackSlice.gameStats);

	return (
		gamesStats.length > 0 && (
			<CustomBox
				className="dark:text-pistachio text-center font-bold text-green-dark rounded! p-3! space-y-3 max-h-80 overflow-y-auto"
				header={<h5 className="text-xl">{t('gameStats')}</h5>}
			>
				{gamesStats.map((data, index) => (
					<div className="flex gap-1 text-sm lg:text-base" key={index}>
						<p className="w-1/3 text-left truncate">
							{t(`winner.${data.winner}`)}
						</p>
						<p className="w-1/3">
							{data.croupierPoints} - {data.playerPoints}
						</p>
						<p className="w-1/3 text-right">
							{data.coinsBalance > 0 && '+'}
							{data.coinsBalance}
						</p>
					</div>
				))}
			</CustomBox>
		)
	);
};

export default GameStatsPanel;
