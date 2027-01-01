export type Period = string;
export type Money = number;
export type CategoryType =
	| 'income'
	| 'businessExpense'
	| 'expense'
	| 'investment';
export type TransactionType =
	| CategoryType
	| 'investmentWithdrawal'
	| 'adjustment';

export type FinanceData = {
	version: 1;
	settings: FinanceSettings;
	openingBalance: OpeningBalance;
	categories: FinanceCategory[];
	transactions: FinanceTransaction[];
	recurringTransactions: RecurringTransaction[];
};

export type FinanceSettings = {
	defaultTransactionType: Exclude<TransactionType, 'adjustment'>;
	chartRange: '3M' | '6M' | '12M' | 'YTD' | 'ALL';
	cashReserve?: Money;
	foreignCash?: Money;
	showFreeCash?: boolean;
	showCashReserve?: boolean;
	showForeignCash?: boolean;
};

export type CategoryRef = {
	categoryId: string;
	subcategoryId: string | null;
};

export type FinanceCategory = {
	id: string;
	parentId: string | null;
	type: CategoryType;
	name: string;
	icon: string | null;
	color: string | null;
	order: number;
	archived: boolean;
};

export type OpeningInvestment = CategoryRef & { id: string; amount: Money };
export type OpeningBalance = {
	startPeriod: Period;
	cash: Money;
	investments: OpeningInvestment[];
};

export type Entry = CategoryRef & {
	amount: Money;
	comment: string | null;
} & (
		| { type: CategoryType }
		| { type: 'investmentWithdrawal'; withdrawnCapital: Money }
	);

export type FinanceTransaction = {
	id: string;
	period: Period;
	createdAt: string;
	updatedAt: string;
} & (
	| (Entry & {
			status: 'planned' | 'completed';
			recurringTransactionId: string | null;
	  })
	| {
			type: 'adjustment';
			amount: Money;
			comment: string | null;
			status: 'completed';
			recurringTransactionId: null;
	  }
);

export type RecurringTransaction = Entry & {
	id: string;
	startPeriod: Period;
	endPeriod: Period | null;
	intervalMonths: number;
	excludedPeriods: Period[];
	active: boolean;
	createdAt?: string;
	pausedFrom?: Period | null;
	plannedFrom?: Period;
	ended?: boolean;
};
