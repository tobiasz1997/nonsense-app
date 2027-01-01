import FormErrorMessage from '@components/ui/FormErrorMessage';
import FormLabel from '@components/ui/FormLabel';
import cx from 'classnames';
import {
	forwardRef,
	ForwardRefRenderFunction,
	InputHTMLAttributes,
	ReactNode
} from 'react';

export type InputProps = {
	label?: string;
	error?: string;
	dimension?: sizeType;
	endAdornment?: ReactNode;
};

const FormInput: ForwardRefRenderFunction<
	HTMLInputElement,
	InputProps & InputHTMLAttributes<HTMLInputElement>
> = ({ endAdornment, ...props }, ref) => {
	const sizes: Record<sizeType, string> = {
		small: 'h-9',
		default: 'h-12'
	};

	const labelPosition: Record<sizeType, string> = {
		small: 'top-0 left-3',
		default: 'top-1 left-3'
	};
	const dimension = props.dimension ?? 'default';
	const isFileInput = props.type === 'file';

	return (
		<div>
			<label
				className={cx(
					'flex bg-white items-center overflow-hidden rounded border focus-within:ring-4',
					props.error
						? 'border-red text-red focus-within:ring-red/10'
						: 'border-green-dark text-green-dark focus-within:ring-yellow',
					props.disabled ? 'opacity-50' : '',
					isFileInput
						? {
								'min-h-9': dimension === 'small',
								'min-h-12': dimension === 'default'
							}
						: sizes[dimension]
				)}
			>
				<span className="relative w-full">
					{props.label && (
						<span
							className={cx(
								isFileInput ? 'block px-3 pt-1' : 'absolute',
								!isFileInput && labelPosition[dimension]
							)}
						>
							<FormLabel required={props.required}>{props.label}</FormLabel>
						</span>
					)}
					<input
						{...props}
						ref={ref}
						className={cx(
							'w-full border-none focus:outline-none focus:ring-0 disabled:opacity-50',
							props.label ? 'px-3 pb-2 pt-4' : 'p-3',
							props.disabled ? 'cursor-not-allowed' : 'cursor-pointer',
							props.className
						)}
					/>
					{endAdornment}
				</span>
			</label>
			{props.error && <FormErrorMessage>{props.error}</FormErrorMessage>}
		</div>
	);
};

type sizeType = 'default' | 'small';

export default forwardRef(FormInput);
