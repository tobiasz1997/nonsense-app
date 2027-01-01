import type { Meta, StoryObj } from '@storybook/nextjs';
import FormInputColor from '@components/ui/FormInputColor';

const meta = {
	title: 'Components/Form/Color Input',
	component: FormInputColor,
	parameters: { layout: 'centered' },
	tags: ['autodocs'],
	argTypes: {
		defaultValue: { control: 'color' }
	}
} satisfies Meta<typeof FormInputColor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	args: {
		defaultValue: '#69db7c',
		'aria-label': 'Color'
	},
	render: (args) => <FormInputColor key={String(args.defaultValue)} {...args} />
};
