import type { CategoryType, FinanceCategory } from '@interfaces/finance';
import { v4 as uuid } from 'uuid';

const DEFAULT_CATEGORIES = {
	income: { b2b: [], otherIncome: [], interest: [] },
	businessExpense: { zus: [], vat: [], pit: [], accounting: [], equipment: [] },
	expense: {
		home: ['rent', 'utilities', 'internet'],
		car: ['fuel', 'service', 'insurance'],
		food: [],
		hobbies: ['equipment', 'travel'],
		subscriptions: [],
		other: []
	},
	investment: {
		bonds: ['tos', 'coi', 'edo'],
		etf: [],
		stocks: [],
		gold: [],
		other: []
	}
} satisfies Record<CategoryType, Record<string, string[]>>;

export const createFinanceCategories = (
	translate: (key: string) => string
): FinanceCategory[] => {
	const categories: FinanceCategory[] = [];
	for (const type of Object.keys(DEFAULT_CATEGORIES) as CategoryType[]) {
		Object.entries(DEFAULT_CATEGORIES[type]).forEach(
			([key, children], order) => {
				const parent = {
					id: uuid(),
					type,
					name: translate(key),
					order,
					archived: false,
					color: null,
					icon: null,
					parentId: null
				};
				categories.push(parent);
				children.forEach((child, index) =>
					categories.push({
						...parent,
						id: uuid(),
						parentId: parent.id,
						name: translate(child),
						order: index
					})
				);
			}
		);
	}
	return categories;
};
