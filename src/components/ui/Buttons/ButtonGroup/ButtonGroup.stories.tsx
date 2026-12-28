import type { Meta, StoryObj } from '@storybook/nextjs';
import { ButtonGroup } from '@components/ui/Buttons';
import { ChartBarIcon, ListBulletIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

const ranges = [
	{ value: '3M', label: '3M' },
	{ value: '6M', label: '6M' },
	{ value: '12M', label: '12M' },
	{ value: 'ALL', label: 'All' }
] as const;
const meta = {
	title: 'Components/UI/Buttons/ButtonGroup',
	component: ButtonGroup,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
	args: { fullWidth: false, bordered: false },
	argTypes: {
		fullWidth: { control: 'boolean' },
		bordered: { control: 'boolean' },
		size: { control: 'select', options: ['default', 'small'] },
		items: { control: false },
		onChange: { control: false }
	}
} satisfies Meta<typeof ButtonGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Links = {
	args: {
		'aria-label': 'Finance navigation',
		size: 'default',
		value: 'overview',
		items: [
			{
				value: 'overview',
				label: 'Overview',
				href: '#overview',
				icon: ChartBarIcon
			},
			{
				value: 'history',
				label: 'History',
				href: '#history',
				icon: ListBulletIcon
			}
		]
	}
} satisfies Story;

export const Buttons: Story = {
	args: {
		'aria-label': 'Chart range',
		size: 'small',
		value: '3M',
		items: ranges,
		onChange: () => {}
	},
	render: ({ size, fullWidth, bordered }) => (
		<RangeSelector size={size} fullWidth={fullWidth} bordered={bordered} />
	)
};

export const FullWidth: Story = {
	...Buttons,
	args: { ...Buttons.args, fullWidth: true }
};

export const WrappedLinks: Story = {
	args: {
		...Links.args,
		fullWidth: true,
		items: [
			...Links.args.items,
			{ value: 'recurring', label: 'Recurring', href: '#recurring' },
			{ value: 'settings', label: 'Settings', href: '#settings' }
		]
	},
	decorators: [
		(Story) => (
			<div className="max-w-72">
				<Story />
			</div>
		)
	]
};

const RangeSelector = ({
	size,
	fullWidth,
	bordered
}: {
	size?: 'small' | 'default';
	fullWidth?: boolean;
	bordered?: boolean;
}) => {
	const [range, setRange] = useState<(typeof ranges)[number]['value']>('3M');
	return (
		<ButtonGroup
			aria-label="Chart range"
			size={size}
			fullWidth={fullWidth}
			bordered={bordered}
			items={ranges}
			value={range}
			onChange={setRange}
		/>
	);
};
