import FormInput from '@components/ui/FormInput';
import { FolderIcon } from '@heroicons/react/24/outline';
import cx from 'classnames';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';

type Props = Omit<
	ComponentPropsWithoutRef<typeof FormInput>,
	'type' | 'value' | 'defaultValue'
>;

const FormFileInput = forwardRef<HTMLInputElement, Props>(
	({ className, endAdornment, ...props }, ref) => (
		<FormInput
			{...props}
			ref={ref}
			type="file"
			className={cx(
				'block h-7 truncate py-0! pr-10! text-xs file:mr-2 file:cursor-pointer file:rounded file:border-0 file:bg-pistachio file:px-2 file:py-0.5 file:font-bold file:text-green-dark disabled:file:cursor-not-allowed',
				className
			)}
			endAdornment={
				endAdornment ?? (
					<FolderIcon
						aria-hidden="true"
						className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2"
					/>
				)
			}
		/>
	)
);

FormFileInput.displayName = 'FormFileInput';
export default FormFileInput;
