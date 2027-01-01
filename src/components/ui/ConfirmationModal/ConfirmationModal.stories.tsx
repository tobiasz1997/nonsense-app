import type { Meta, StoryObj } from '@storybook/nextjs';
import type { ComponentProps } from 'react';
import { Button } from '@components/ui/Buttons';
import ConfirmationModal from '@components/ui/ConfirmationModal';
import { useState } from 'react';
import { fn } from 'storybook/test';

const meta = {
	title: 'Components/UI/Confirmation Modal',
	component: ConfirmationModal,
	tags: ['autodocs'],
	parameters: { layout: 'centered' },
	args: {
		title: 'Confirm action',
		content: 'Do you want to continue?',
		variant: 'primary',
		onConfirm: fn(),
		onCancel: fn()
	},
	argTypes: {
		title: { control: 'text' },
		content: { control: 'text' },
		variant: { control: 'radio', options: ['primary', 'delete'] }
	}
} satisfies Meta<typeof ConfirmationModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
	render: (args) => <ConfirmationPreview {...args} />
};

const ConfirmationPreview = (
	args: ComponentProps<typeof ConfirmationModal>
) => {
	const [open, setOpen] = useState(true);
	return (
		<>
			<Button onClick={() => setOpen(true)}>Open modal</Button>
			{open && (
				<ConfirmationModal
					{...args}
					onConfirm={() => {
						args.onConfirm();
						setOpen(false);
					}}
					onCancel={() => {
						args.onCancel();
						setOpen(false);
					}}
				/>
			)}
		</>
	);
};
