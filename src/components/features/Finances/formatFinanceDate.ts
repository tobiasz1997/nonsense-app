const dateFormatter = new Intl.DateTimeFormat('pl-PL', {
	day: '2-digit',
	month: '2-digit',
	year: 'numeric',
	timeZone: 'Europe/Warsaw'
});

export const formatFinanceMonth = (period: string) => {
	const [year, month] = period.split('-');
	return `${month}.${year}`;
};

export const formatFinanceDate = (date: Date) => dateFormatter.format(date);
