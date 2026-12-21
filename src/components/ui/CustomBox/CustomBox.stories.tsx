import type { Meta, StoryObj } from '@storybook/nextjs';
import { Button } from '@components/ui/Buttons';
import CustomBox from '@components/ui/CustomBox';
import Header from '@components/ui/Header';
import { CalculatorIcon, ChartBarIcon } from '@heroicons/react/24/outline';

const meta = {
	title: 'Components/UI/Custom Box',
	component: CustomBox,
	decorators: [
		(Story) => (
			<div className="max-w-md">
				<Story />
			</div>
		)
	],
	parameters: { layout: 'padded' },
	argTypes: {
		header: { control: false },
		children: { control: false },
		className: { control: 'text' }
	},
	args: { children: <p>Box content</p> },
	tags: ['autodocs']
} satisfies Meta<typeof CustomBox>;

export default meta;
export type Story = StoryObj<typeof meta>;
export const Default: Story = {
	args: { header: <Header as="h2" title="Custom Title" /> }
};
export const WithoutHeader: Story = {};
export const WithActions: Story = {
	args: {
		header: (
			<Header as="h2" title="Tasks">
				<Button size="small">Add task</Button>
			</Header>
		)
	}
};
export const CurrencyCard: Story = {
	args: {
		className:
			'max-w-xs space-y-3 rounded-2xl! text-green-dark dark:text-pistachio',
		header: (
			<Header as="h3" title="Dolar amerykański · USD">
				<Button
					size="small"
					icon={<ChartBarIcon />}
					aria-label="Show history"
				/>
				<Button
					size="small"
					icon={<CalculatorIcon />}
					aria-label="Open calculator"
				/>
			</Header>
		),
		children: (
			<p className="text-2xl font-bold tabular-nums">1 USD = 4,1200 PLN</p>
		)
	}
};
