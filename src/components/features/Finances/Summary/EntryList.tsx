import type { FinanceData, FinanceTransaction } from '@interfaces/finance';
import CustomBox from '@components/ui/CustomBox';
import Header from '@components/ui/Header';
import { useTranslations } from 'next-intl';
import { cashChange } from '../financeSelectors';
import { formatFinanceMonth } from '../formatFinanceDate';
import { useSummaryFormat } from './useSummaryFormat';

type Props = {
	wallet: FinanceData;
	entries: FinanceTransaction[];
	title: string;
};

export const EntryList = ({ wallet, entries, title }: Props) => {
	const t = useTranslations('finances');
	const { money } = useSummaryFormat();
	const names = new Map(wallet.categories.map((c) => [c.id, c.name]));
	return (
		<CustomBox
			className="p-4! shadow-sm! dark:bg-zinc-800!"
			header={<Header as="h3" title={title} className="mb-2" />}
		>
			{!entries.length && <p>{t('summary.empty')}</p>}
			<ul className="divide-y divide-green-dark/20 dark:divide-white/20">
				{entries.map((e) => (
					<li
						key={e.id}
						className="flex flex-wrap items-center justify-between gap-2 py-2"
					>
						<div className="min-w-0 wrap-anywhere">
							<p className="text-sm">
								{formatFinanceMonth(e.period)} ·{' '}
								{t(`transactions.types.${e.type}`)}
							</p>
							{e.type !== 'adjustment' && (
								<>
									<p>
										{[names.get(e.categoryId), names.get(e.subcategoryId ?? '')]
											.filter(Boolean)
											.join(' / ')}
									</p>
									{e.comment && <p>{e.comment}</p>}
								</>
							)}
						</div>
						<strong className="tabular-nums">
							{money(cashChange(e), true)}
						</strong>
					</li>
				))}
			</ul>
		</CustomBox>
	);
};
