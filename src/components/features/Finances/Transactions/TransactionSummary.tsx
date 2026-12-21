import type { FinanceTransaction } from '@interfaces/finance';
import { useFormatter, useTranslations } from 'next-intl';
import { cashChange } from '../financeSelectors';

type Props = {
	entries: Pick<FinanceTransaction, 'type' | 'amount' | 'status'>[];
	hidden: boolean;
};

export const TransactionSummary = ({ entries, hidden }: Props) => {
	const t = useTranslations('finances.transactions');
	const format = useFormatter();
	const totals = {
		income: 0,
		businessExpense: 0,
		expense: 0,
		investment: 0,
		change: 0,
		forecast: 0
	};
	for (const entry of entries) {
		const change = cashChange(entry);
		totals.forecast += change;
		if (entry.status === 'planned') {
			continue;
		}
		totals.change += change;
		if (
			entry.type === 'income' ||
			entry.type === 'businessExpense' ||
			entry.type === 'expense' ||
			entry.type === 'investment'
		) {
			totals[entry.type] += entry.amount;
		}
	}
	return (
		<dl className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
			{Object.entries(totals).map(([key, amount]) => (
				<div key={key} className="rounded-lg bg-white/75 p-3 dark:bg-zinc-700">
					<dt className="text-sm">{t(`totals.${key}`)}</dt>
					<dd className="wrap-anywhere text-lg font-bold tabular-nums">
						{hidden
							? '••••'
							: format.number(amount / 100, {
									style: 'currency',
									currency: 'PLN'
								})}
					</dd>
				</div>
			))}
		</dl>
	);
};
