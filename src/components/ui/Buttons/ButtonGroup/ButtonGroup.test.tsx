import { ButtonGroup } from '@components/ui/Buttons';
import { ChartBarIcon } from '@heroicons/react/24/outline';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const links = [
	{
		value: 'overview',
		label: 'Overview',
		icon: ChartBarIcon,
		href: '/finances'
	},
	{ value: 'history', label: 'History', href: '/finances/history' }
] as const;
const ranges = [
	{ value: '3M', label: '3 months' },
	{ value: '6M', label: '6 months' },
	{ value: 'ALL', label: 'All', disabled: true }
] as const;

describe('ButtonGroup', () => {
	it('wraps links at their natural width and expands them on request', () => {
		const props = {
			'aria-label': 'Finances',
			items: links,
			value: 'history'
		} as const;
		const { rerender } = render(<ButtonGroup {...props} />);
		const items = screen.getAllByRole('link');
		expect(items[0].parentElement).toHaveClass('flex-wrap', 'w-fit');
		for (const item of items) {
			expect(item).not.toHaveClass('grow');
		}
		rerender(<ButtonGroup {...props} fullWidth />);
		expect(items[0].parentElement).toHaveClass('flex-wrap', 'w-full');
		for (const item of items) {
			expect(item).toHaveClass('grow');
		}
	});

	it('renders navigation with a single current link and optional icons', () => {
		render(<ButtonGroup aria-label="Finances" items={links} value="history" />);
		expect(
			screen.getByRole('navigation', { name: 'Finances' })
		).toBeInTheDocument();
		const overview = screen.getByRole('link', { name: 'Overview' });
		expect(overview).toHaveAttribute('href', '/finances');
		expect(overview).not.toHaveAttribute('aria-current');
		expect(overview).toHaveClass('h-12');
		expect(screen.getByRole('link', { current: 'page' })).toHaveAccessibleName(
			'History'
		);
		expect(screen.queryByRole('button')).not.toBeInTheDocument();
	});
	it('supports keyboard selection and reflects the controlled value', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		const props = {
			'aria-label': 'Range',
			items: ranges,
			onChange,
			size: 'small'
		} as const;
		const { rerender } = render(<ButtonGroup {...props} value="3M" />);
		expect(screen.getByRole('group', { name: 'Range' })).toBeInTheDocument();
		const first = screen.getByRole('button', {
			name: '3 months',
			pressed: true
		});
		expect(first).toHaveClass('h-9');
		await user.tab();
		await user.tab();
		await user.keyboard('{Enter}');
		expect(onChange).toHaveBeenCalledWith('6M');
		expect(first).toHaveAttribute('aria-pressed', 'true');
		rerender(<ButtonGroup {...props} value="6M" fullWidth />);
		expect(first.parentElement).toHaveClass('flex-wrap', 'w-full');
		expect(first).toHaveClass('grow');
		expect(screen.getByRole('button', { pressed: true })).toHaveAccessibleName(
			'6 months'
		);
	});
	it('ignores disabled options and never submits the surrounding form', async () => {
		const user = userEvent.setup();
		const onChange = vi.fn();
		const submit = vi.fn();
		render(
			<form onSubmit={submit}>
				<ButtonGroup
					aria-label="Range"
					items={ranges}
					value="3M"
					onChange={onChange}
				/>
			</form>
		);
		await user.click(screen.getByRole('button', { name: 'All' }));
		expect(onChange).not.toHaveBeenCalled();
		await user.click(screen.getByRole('button', { name: '6 months' }));
		expect(onChange).toHaveBeenCalledTimes(1);
		expect(submit).not.toHaveBeenCalled();
	});
});
