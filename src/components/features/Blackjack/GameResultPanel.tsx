import CustomBox from '@components/ui/CustomBox';
import { winnerType } from '@interfaces/blackjackType';
import { lastGameWinner } from '@store/slices/blackjack.slice';
import { useAppSelector } from '@store/store';
import { useTranslations } from 'next-intl';
import { FC } from 'react';

const GameResultPanel: FC = () => {
	const t = useTranslations('blackjack');
	const lastWinner = useAppSelector((state) =>
		lastGameWinner(state.blackjackSlice)
	);

	const winnerTypeTitleKey: Record<winnerType, string> = {
		user: 'victory',
		croupier: 'defeat',
		draw: 'draw'
	};

	const winnerTypeDescriptionKey: Record<winnerType, string> = {
		user: 'wonCoins',
		croupier: 'lostCoins',
		draw: 'drawDescription'
	};

	return (
		lastWinner && (
			<CustomBox
				className="dark:text-pistachio text-center font-bold text-green-dark rounded! p-3! space-y-3"
				header={
					<h5 className="text-xl">
						{t('result.' + winnerTypeTitleKey[lastWinner.winner])}
					</h5>
				}
			>
				<p className="text-sm lg:text-base">
					{t('result.' + winnerTypeDescriptionKey[lastWinner.winner], {
						count: Math.abs(lastWinner.coinsBalance)
					})}
				</p>
			</CustomBox>
		)
	);
};

export default GameResultPanel;
