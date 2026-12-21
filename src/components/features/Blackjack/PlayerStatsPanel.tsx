import CustomBox from '@components/ui/CustomBox';
import { useAppSelector } from '@store/store';
import { useTranslations } from 'next-intl';
import { FC, useMemo } from 'react';

const PlayerStatsPanel: FC = () => {
	const t = useTranslations('blackjack');

	const playerCoins = useAppSelector(
		(state) => state.blackjackSlice.userData.coins
	);
	const gameStats = useAppSelector((state) => state.blackjackSlice.gameStats);

	const gameBalance: string = useMemo(() => {
		const playerWins = gameStats.filter((x) => x.winner === 'user').length;
		const draws = gameStats.filter((x) => x.winner === 'draw').length;
		const croupierWins = gameStats.length - playerWins - draws;

		return `${playerWins} - ${draws} - ${croupierWins}`;
	}, [gameStats]);

	const profit: number = useMemo(() => {
		return gameStats.reduce((a, b) => a + b.coinsBalance, 0);
	}, [gameStats]);

	return (
		<CustomBox
			className="dark:text-pistachio text-sm lg:text-base text-center font-bold text-green-dark rounded! p-3! space-y-3"
			header={<h5 className="text-xl">{t('playerStats')}</h5>}
		>
			<div className="flex justify-between">
				<p>{t('coins')}</p>
				<p>{playerCoins}</p>
			</div>
			<div className="flex justify-between">
				<p className="text-left">{t('gameBalance')}</p>
				<p>{gameBalance}</p>
			</div>
			<div className="flex justify-between">
				<p>{t('profit')}</p>
				<p>{profit}</p>
			</div>
		</CustomBox>
	);
};

export default PlayerStatsPanel;
