import type { Meta, StoryObj } from '@storybook/nextjs';
import { Button } from '@components/ui/Buttons';
import Header from '@components/ui/Header';

const meta = {
	title: 'Components/UI/Header',
	component: Header,
	tags: ['autodocs'],
	parameters: { layout: 'padded' },
	args: { title: 'Task list', as: 'h1' },
	argTypes: {
		title: { control: 'text' },
		className: { control: 'text' },
		as: { control: 'select', options: ['h1', 'h2', 'h3'] },
		children: { control: false }
	}
} satisfies Meta<typeof Header>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const HeadingLevels: Story = {
	render: ({ title, className }) => (
		<div className="space-y-4">
			<Header title={title} className={className} />
			<Header as="h2" title={title} className={className} />
			<Header as="h3" title={title} className={className} />
		</div>
	)
};

export const WithButton: Story = {
	args: {
		children: <Button className="max-w-max">Add task</Button>
	}
};

export const WithActions: Story = {
	args: {
		as: 'h2',
		children: (
			<div className="flex flex-wrap gap-2">
				<Button className="max-w-max">Add task</Button>
				<Button className="max-w-max" variant="secondary">
					Filter
				</Button>
			</div>
		)
	}
};

export const WithCustomContent: Story = {
	args: {
		as: 'h3',
		children: (
			<span className="rounded-full bg-pistachio px-3 py-1 text-sm font-bold text-green-dark">
				3 tasks remaining
			</span>
		)
	}
};
