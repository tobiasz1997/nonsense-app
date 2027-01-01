import FormInput from '@components/ui/FormInput';
import cx from 'classnames';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';

export type FormInputColorProps = Omit<
	ComponentPropsWithoutRef<typeof FormInput>,
	'type' | 'label' | 'endAdornment'
>;

const FormInputColor = forwardRef<HTMLInputElement, FormInputColorProps>(
	({ className, dimension, ...props }, ref) => (
		<FormInput
			{...props}
			ref={ref}
			type="color"
			dimension={dimension}
			className={cx(
				'block w-16! p-1! [&::-moz-color-swatch]:rounded [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:rounded [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0',
				dimension === 'small' ? 'h-7' : 'h-10',
				className
			)}
		/>
	)
);

FormInputColor.displayName = 'FormInputColor';
export default FormInputColor;
