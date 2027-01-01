import ArrayGenerator from '@components/features/Generators/ArrayGenerator';
import NipGenerator from '@components/features/Generators/NipGenerator';
import PeselGenerator from '@components/features/Generators/PeselGenerator';
import RegonGenerator from '@components/features/Generators/RegonGenerator';
import StringGenerator from '@components/features/Generators/StringGenerator';
import { ButtonGroup } from '@components/ui/Buttons';
import Header from '@components/ui/Header';
import { AppPage } from '@interfaces/appPage';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

const generators = [
	{ value: 'pesel', component: PeselGenerator },
	{ value: 'nip', component: NipGenerator },
	{ value: 'regon', component: RegonGenerator },
	{ value: 'array', component: ArrayGenerator },
	{ value: 'string', component: StringGenerator }
] as const;

const GeneratorsPage: AppPage = () => {
	const t = useTranslations();
	const [selected, setSelected] =
		useState<(typeof generators)[number]['value']>('pesel');
	const Generator = generators.find(
		({ value }) => value === selected
	)?.component;

	return (
		<div className="na-p-page space-y-5">
			<Header title={t('nav.generators')} />
			<ButtonGroup
				fullWidth
				aria-label={t('nav.generators')}
				value={selected}
				onChange={setSelected}
				items={generators.map(({ value }) => ({
					value,
					label: t(`generators.${value}Title`)
				}))}
			/>
			{Generator && <Generator />}
		</div>
	);
};
GeneratorsPage.layoutType = 'full';
export default GeneratorsPage;
