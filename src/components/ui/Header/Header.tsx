import type { ReactNode } from 'react';
import cx from 'classnames';

type HeaderProps = {
	title: ReactNode;
	as?: 'h1' | 'h2' | 'h3';
	className?: string;
	children?: ReactNode;
};

const sizes = {
	h1: 'text-2xl sm:text-4xl',
	h2: 'text-xl sm:text-3xl',
	h3: 'text-lg sm:text-2xl'
};

const Header = ({
	title,
	as: Heading = 'h1',
	className,
	children
}: HeaderProps) => {
	const heading = (
		<Heading
			className={cx(
				'font-bold wrap-anywhere text-orange',
				children != null && 'min-w-0 flex-1',
				sizes[Heading],
				className
			)}
		>
			{title}
		</Heading>
	);

	if (children == null) {
		return heading;
	}

	return (
		<div className="flex items-start gap-3">
			{heading}
			<div className="flex shrink-0 items-start gap-2">{children}</div>
		</div>
	);
};

export default Header;
