import type { ComponentType } from 'react';
import cx from 'classnames';
import Link from 'next/link';
import { focusStyles, iconSizes, sizes, variants } from '../buttonStyles';

type Item<Value extends string> = {
	value: Value;
	label: string;
	icon?: ComponentType<{ className?: string }>;
};

type Props<Value extends string> = {
	'aria-label': string;
	value: NoInfer<Value>;
	size?: Exclude<keyof typeof sizes, 'fit'>;
	fullWidth?: boolean;
	bordered?: boolean;
} & (
	| { items: readonly (Item<Value> & { href: string })[]; onChange?: never }
	| {
			items: readonly (Item<Value> & { href?: never; disabled?: boolean })[];
			onChange: (value: Value) => void;
	  }
);

const ButtonGroup = <const Value extends string>({
	'aria-label': label,
	items,
	value,
	size = 'default',
	fullWidth = false,
	bordered = false,
	onChange
}: Props<Value>) => {
	const group = (
		<div
			className={cx(
				'flex max-w-full flex-wrap overflow-hidden rounded bg-pistachio',
				fullWidth ? 'w-full' : 'w-fit',
				bordered && 'border border-green-dark'
			)}
		>
			{items.map((item) => {
				const active = item.value === value;
				const Icon = item.icon;
				const classes = cx(
					'relative inline-flex max-w-full shrink-0 cursor-pointer items-center justify-center gap-3 wrap-anywhere transition disabled:cursor-not-allowed disabled:opacity-50',
					'before:absolute before:inset-y-0 before:-left-px before:w-px',
					'after:absolute after:inset-x-0 after:-top-px after:h-px',
					'before:bg-green-dark after:bg-green-dark',
					focusStyles,
					'focus:ring-inset',
					fullWidth && 'grow',
					sizes[size],
					variants[active ? 'primary' : 'secondary']
				);
				const content = (
					<>
						{Icon && <Icon className={iconSizes[size]} aria-hidden="true" />}
						{item.label}
					</>
				);
				if (item.href !== undefined) {
					return (
						<Link
							key={item.value}
							href={item.href}
							aria-current={active ? 'page' : undefined}
							className={classes}
						>
							{content}
						</Link>
					);
				}
				return (
					<button
						key={item.value}
						type="button"
						aria-pressed={active}
						disabled={item.disabled}
						className={classes}
						onClick={() => onChange?.(item.value)}
					>
						{content}
					</button>
				);
			})}
		</div>
	);
	return onChange ? (
		<fieldset aria-label={label} className="min-w-0 max-w-full">
			{group}
		</fieldset>
	) : (
		<nav aria-label={label} className="min-w-0 max-w-full">
			{group}
		</nav>
	);
};

export default ButtonGroup;
