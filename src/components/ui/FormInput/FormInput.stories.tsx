import type { Meta, StoryObj } from '@storybook/nextjs';
import FormInput from '@components/ui/FormInput';
import { EnvelopeIcon } from '@heroicons/react/24/outline';

const meta = {
	title: 'Components/Form/Input',
	component: FormInput,
	parameters: {
		layout: 'centered'
	},
	tags: ['autodocs'],
	argTypes: {
		label: {
			control: 'text',
			description: 'Label',
			defaultValue: '',
			type: 'string'
		},
		error: {
			control: 'text',
			description: 'Error message',
			defaultValue: '',
			type: 'string'
		},
		placeholder: {
			control: 'text',
			description: 'Placeholder',
			defaultValue: '',
			type: 'string'
		},
		dimension: {
			control: 'radio',
			defaultValue: 'default',
			options: ['default', 'small']
		},
		disabled: {
			control: 'boolean',
			defaultValue: false,
			type: 'boolean'
		},
		type: {
			control: 'select',
			options: ['text', 'email', 'number', 'password']
		},
		endAdornment: {
			control: 'select',
			options: ['None', 'Email'],
			mapping: {
				None: undefined,
				Email: (
					<EnvelopeIcon
						aria-hidden="true"
						className="pointer-events-none absolute top-1/2 right-3 size-5 -translate-y-1/2"
					/>
				)
			}
		}
	}
} satisfies Meta<typeof FormInput>;

export default meta;
export type Story = StoryObj<typeof meta>;
export const Default: Story = {
	args: {
		label: 'Name',
		placeholder: 'Enter your name',
		type: 'text',
		dimension: 'default',
		endAdornment: 'None'
	},
	render: (args) => (
		<FormInput {...args} className={args.endAdornment ? 'pr-10!' : undefined} />
	)
};
