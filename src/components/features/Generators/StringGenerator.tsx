import StringOptions from '@components/features/Generators/Filters/StringOptions';
import { Button, CopyButton } from '@components/ui/Buttons';
import CustomBox from '@components/ui/CustomBox';
import ExpansionPanel from '@components/ui/ExpansionPanel';
import Header from '@components/ui/Header';
import TypewriterText from '@components/ui/TypewriterText';
import { useAppSelector } from '@store/store';
import { generateString } from '@utils/generators/stringGenerate';
import cx from 'classnames';
import { useTranslations } from 'next-intl';
import React, { FC, useEffect, useState } from 'react';

const StringGenerator: FC = () => {
	const t = useTranslations();
	const [value, setValue] = useState<string>('');
	const stringOptions = useAppSelector((state) => state.stringSlice);

	useEffect(() => {
		handleGenerateString();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, []);

	const handleGenerateString = () => {
		const result = generateString(stringOptions.length, stringOptions.space);
		setValue(result?.result ?? '');
	};

	return (
		<CustomBox header={<Header as="h2" title={t('generators.stringTitle')} />}>
			<div className="grid gap-5 sm:grid-cols-2">
				<p
					className={cx('na-generate-result line-clamp-20', {
						'text-xl sm:text-3xl': value.length < 500,
						'text-lg sm:text-xl': value.length >= 500 && value.length < 1_000,
						'text-base sm:text-lg':
							value.length >= 1_000 && value.length < 5_000,
						'text-sm sm:text-base':
							value.length >= 5_000 && value.length < 10_000,
						'text-xs sm:text-sm': value.length >= 10_000
					})}
				>
					<TypewriterText text={value} />
				</p>
				<div className="flex gap-3">
					<div>
						<CopyButton copyValue={value} />
					</div>
					<div className="flex-auto">
						<Button onClick={handleGenerateString}>
							{t('common.generate')}
						</Button>
					</div>
				</div>
			</div>
			<ExpansionPanel label={t('common.filters')}>
				<StringOptions />
			</ExpansionPanel>
		</CustomBox>
	);
};

export default StringGenerator;
