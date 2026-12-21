import type { EconomicIndicator, EconomicMode } from '@api/gus.api';
import { useGetEconomicHistory } from '@api/gus.api';
import EconomicHistoryModal from '@components/features/EconomicIndicators/EconomicHistoryModal';
import { useEconomicFormatter } from '@components/features/EconomicIndicators/useEconomicFormatter';
import { Button } from '@components/ui/Buttons';
import CustomBox from '@components/ui/CustomBox';
import Header from '@components/ui/Header';
import Loader from '@components/ui/Loader';
import { ArrowsRightLeftIcon, ChartBarIcon } from '@heroicons/react/24/outline';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

type Props = { indicator: EconomicIndicator };

const EconomicIndicatorCard = ({ indicator }: Props) => {
	const t = useTranslations('economicIndicators');
	const [mode, setMode] = useState<EconomicMode>('previous');
	const [isHistoryOpen, setIsHistoryOpen] = useState(false);
	const { data, error } = useGetEconomicHistory(indicator);
	const { formatPeriod, formatPercent } = useEconomicFormatter(indicator);
	const history = data?.points.filter((point) => point[mode] !== null) ?? [];
	const latest = history.at(-1);
	const value = latest?.[mode];
	const modeLabel = mode === 'year' ? t('year') : t(`${indicator}Previous`);
	const nextModeLabel =
		mode === 'previous' ? t('year') : t(`${indicator}Previous`);

	return (
		<CustomBox
			className="flex min-h-48 flex-col gap-3 rounded-2xl! text-green-dark dark:text-pistachio"
			header={
				<Header as="h3" title={t(indicator)}>
					<Button
						type="button"
						size="small"
						icon={<ChartBarIcon />}
						aria-label={t('openHistory', { name: t(indicator) })}
						aria-haspopup="dialog"
						disabled={!history.length}
						onClick={() => setIsHistoryOpen(true)}
					/>
					<Button
						type="button"
						size="small"
						icon={<ArrowsRightLeftIcon />}
						aria-label={t('switchMode', { mode: nextModeLabel })}
						onClick={() =>
							setMode((current) =>
								current === 'previous' ? 'year' : 'previous'
							)
						}
					/>
				</Header>
			}
		>
			{latest && value !== null && value !== undefined ? (
				<>
					<p className="text-2xl font-bold tabular-nums" aria-live="polite">
						{formatPercent(value)}{' '}
						<span className="text-base">{modeLabel}</span>
					</p>
					<p className="text-sm">
						{t('period')}{' '}
						<time dateTime={latest.date}>{formatPeriod(latest.date)}</time>
					</p>
					<p className="text-xs">
						{t(
							indicator === 'gdp' && mode === 'previous'
								? 'seasonallyAdjusted'
								: 'notSeasonallyAdjusted'
						)}
					</p>
					{error && (
						<p role="alert" className="text-sm">
							{t('refreshError')}
						</p>
					)}
				</>
			) : (
				<div className="flex flex-1 items-center justify-center text-center">
					{error ? (
						<p role="alert">{t('error')}</p>
					) : data ? (
						<p>{t('empty')}</p>
					) : (
						<output className="flex items-center justify-center">
							<span className="sr-only">{t('loading')}</span>
							<Loader />
						</output>
					)}
				</div>
			)}
			{isHistoryOpen && (
				<EconomicHistoryModal
					indicator={indicator}
					mode={mode}
					history={history}
					onClose={() => setIsHistoryOpen(false)}
				/>
			)}
		</CustomBox>
	);
};

export default EconomicIndicatorCard;
