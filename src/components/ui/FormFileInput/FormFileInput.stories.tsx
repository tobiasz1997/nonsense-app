import type { Meta, StoryObj } from '@storybook/nextjs';
import FormFileInput from '@components/ui/FormFileInput';

const meta = {
	title: 'Components/Form/File Input',
	component: FormFileInput,
	parameters: { layout: 'centered' },
	tags: ['autodocs'],
	argTypes: {
		label: { control: 'text' },
		accept: { control: 'text' },
		multiple: { control: 'boolean' },
		dimension: { control: 'radio', options: ['default', 'small'] },
		error: { control: 'text' },
		disabled: { control: 'boolean' }
	}
} satisfies Meta<typeof FormFileInput>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: {
		label: 'File',
		dimension: 'default',
		multiple: false,
		disabled: false
	}
};
