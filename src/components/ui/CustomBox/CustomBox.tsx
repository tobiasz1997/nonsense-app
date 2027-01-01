import type { ReactNode } from 'react';
import cx from 'classnames';

type Props = {
	header?: ReactNode;
	className?: string;
	children?: ReactNode;
};

const CustomBox = ({ header, className = 'space-y-5', children }: Props) => {
	const Container = header == null ? 'div' : 'section';
	return (
		<Container
			className={cx(
				className,
				'rounded-xl bg-pistachio p-5 shadow-xl dark:bg-zinc-500'
			)}
		>
			{header}
			{children}
		</Container>
	);
};
export default CustomBox;
