import FormInput from '@components/ui/FormInput';
import { CalendarDaysIcon } from '@heroicons/react/24/outline';
import cx from 'classnames';
import { forwardRef, type ComponentPropsWithoutRef } from 'react';

type Props = Omit<
	ComponentPropsWithoutRef<typeof FormInput>,
	'type' | 'endAdornment'
> & {
	type?: 'date' | 'month';
};

const FormCalendarInput = forwardRef<HTMLInputElement, Props>(
	({ type = 'date', className, ...props }, ref) => (
		<FormInput
			{...props}
			ref={ref}
			type={type}
			className={cx(
				'[@supports_selector(::-webkit-calendar-picker-indicator)]:pr-10! [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-3 [&::-webkit-calendar-picker-indicator]:top-1/2 [&::-webkit-calendar-picker-indicator]:size-5 [&::-webkit-calendar-picker-indicator]:-translate-y-1/2 [&::-webkit-calendar-picker-indicator]:p-0 [&::-webkit-calendar-picker-indicator]:opacity-0',
				className
			)}
			endAdornment={
				<CalendarDaysIcon
					aria-hidden="true"
					className="pointer-events-none absolute top-1/2 right-3 hidden size-5 -translate-y-1/2 [@supports_selector(::-webkit-calendar-picker-indicator)]:block"
				/>
			}
		/>
	)
);

FormCalendarInput.displayName = 'FormCalendarInput';
export default FormCalendarInput;
