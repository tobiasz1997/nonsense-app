import type { FinanceState } from '@store/slices/finances.slice';
import CustomBox from '@components/ui/CustomBox';
import ExpansionPanel from '@components/ui/ExpansionPanel';
import Header from '@components/ui/Header';
import { useTranslations } from 'next-intl';
import { useSelector } from 'react-redux';
import { WalletPanel } from '../WalletPanel';
import { BalanceAdjustment } from './BalanceAdjustment';
import { CategorySettings } from './CategorySettings';
import { OpeningBalanceForm } from './OpeningBalanceForm';
import { Preferences } from './Preferences';

export const FinanceSettings = () => {
	const t = useTranslations('finances');
	const wallet = useSelector((state: FinanceState) => state.wallet);
	const owner = useSelector((state: FinanceState) => state.owner);
	const revision = useSelector((state: FinanceState) => state.walletRevision);
	const dirty = useSelector((state: FinanceState) => state.dirty);
	if (!owner || !wallet) {
		return null;
	}
	return (
		<div key={revision} className="space-y-4">
			<div className="flex flex-wrap items-center justify-between gap-3">
				<Header as="h2" title={t('sections.settings')} />
				{dirty && <output className="text-sm font-bold">{t('unsaved')}</output>}
			</div>
			<CustomBox className="space-y-3 shadow-lg! max-sm:p-3 dark:bg-zinc-800!">
				<ExpansionPanel label={t('config.categories')} defaultOpen>
					<CategorySettings wallet={wallet} />
				</ExpansionPanel>
				<ExpansionPanel label={t('config.opening')}>
					<OpeningBalanceForm wallet={wallet} />
				</ExpansionPanel>
				<ExpansionPanel label={t('config.adjustment')}>
					<BalanceAdjustment wallet={wallet} />
				</ExpansionPanel>
				<ExpansionPanel label={t('config.preferences')}>
					<Preferences settings={wallet.settings} />
				</ExpansionPanel>
				<ExpansionPanel label={t('config.management')}>
					<div className="mx-auto max-w-xl text-center">
						<WalletPanel showUnsaved={false} />
					</div>
				</ExpansionPanel>
			</CustomBox>
		</div>
	);
};
