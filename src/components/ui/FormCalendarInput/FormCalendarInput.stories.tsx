import type { Meta, StoryObj } from '@storybook/nextjs';
import FormCalendarInput from '@components/ui/FormCalendarInput';

const meta = {
	title: 'Components/Form/Calendar Input',
	component: FormCalendarInput,
	parameters: { layout: 'centered' },
	tags: ['autodocs'],
	argTypes: {
		type: { control: 'radio', options: ['date', 'month'] },
		dimension: { control: 'radio', options: ['default', 'small'] },
		label: { control: 'text' },
		error: { control: 'text' },
		disabled: { control: 'boolean' }
	}
} satisfies Meta<typeof FormCalendarInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: {
		type: 'date',
		label: 'Calendar',
		dimension: 'default'
	}
};
