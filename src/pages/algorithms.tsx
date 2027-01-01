import BinarySearch from '@components/features/Algorithms/BinarySearch';
import Fibonacci from '@components/features/Algorithms/Fibonacci';
import InsertionSort from '@components/features/Algorithms/InsertionSort';
import SelectionSort from '@components/features/Algorithms/SelectionSort';
import { ButtonGroup } from '@components/ui/Buttons';
import Header from '@components/ui/Header';
import { AppPage } from '@interfaces/appPage';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const algorithms = [
	{ value: 'fibonacci', component: Fibonacci },
	{ value: 'binarySearch', component: BinarySearch },
	{ value: 'insertionSort', component: InsertionSort },
	{ value: 'selectionSort', component: SelectionSort }
] as const;

const AlgorithmsPage: AppPage = () => {
	const t = useTranslations();
	const [selected, setSelected] =
		useState<(typeof algorithms)[number]['value']>('fibonacci');
	const Algorithm = algorithms.find(
		({ value }) => value === selected
	)?.component;

	return (
		<div className="na-p-page space-y-5">
			<Header title={t('nav.algorithms')} />
			<ButtonGroup
				fullWidth
				aria-label={t('nav.algorithms')}
				value={selected}
				onChange={setSelected}
				items={algorithms.map(({ value }) => ({
					value,
					label: t(`algorithms.${value}`)
				}))}
			/>
			{Algorithm && <Algorithm />}
		</div>
	);
};

AlgorithmsPage.layoutType = 'full';
export default AlgorithmsPage;
