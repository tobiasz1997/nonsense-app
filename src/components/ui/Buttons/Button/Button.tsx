import Spinner from '@components/ui/Spinner';
import cx from 'classnames';
import delay from 'delay';
import React, {
	ButtonHTMLAttributes,
	cloneElement,
	FC,
	MouseEventHandler,
	ReactElement,
	useState
} from 'react';
import { focusStyles, iconSizes, sizes, variants } from '../buttonStyles';

type Props = {
	size?: keyof typeof sizes;
	variant?: keyof typeof variants;
	icon?: ReactElement;
	submitting?: boolean;
};
const Button: FC<ButtonHTMLAttributes<HTMLButtonElement> & Props> = ({
	size,
	variant,
	icon,
	submitting,
	...props
}) => {
	const [isPending, setIsPending] = useState(false);

	const getIsPromise = (res: any) => res && typeof res.then === 'function';

	const _onClick: MouseEventHandler<HTMLButtonElement> = (evt) => {
		const res = props.onClick && props.onClick(evt);

		if (getIsPromise(res)) {
			setIsPending(true);
			Promise.allSettled([delay(250), res]).finally(() => {
				setIsPending(false);
				return res;
			});
			return res;
		}
	};

	return (
		<button
			{...props}
			onClick={_onClick}
			className={cx(
				'relative cursor-pointer flex w-full items-center justify-center whitespace-nowrap transition',
				focusStyles,
				'disabled:opacity-50',
				props.className,
				sizes[size ?? 'default'],
				'rounded',
				variants[variant ?? 'primary']
			)}
			type={props.type}
			disabled={props.disabled || isPending || submitting}
			aria-busy={isPending || submitting || undefined}
		>
			{
				<>
					<Spinner
						className={cx(
							'absolute h-2 w-6 fill-current',
							isPending || submitting ? 'visible' : 'invisible'
						)}
					/>
					<span
						className={cx('flex h-full w-full items-center justify-center', {
							'opacity-0': isPending || submitting
						})}
					>
						{icon ? (
							<>
								<span className="flex shrink-0 items-center justify-center fill-current">
									{cloneElement(
										icon as React.ReactElement<{ className?: string }>,
										{
											className: cx(iconSizes[size ?? 'default'])
										},
										null
									)}
								</span>
								<span
									className={cx('flex w-full justify-center', {
										'pl-3': icon && props.children
									})}
								>
									{props.children}
								</span>
							</>
						) : (
							<span>{props.children}</span>
						)}
					</span>
				</>
			}
		</button>
	);
};

export default Button;
