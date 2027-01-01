import CustomBox from '@components/ui/CustomBox';
import Header from '@components/ui/Header';
import { render, screen } from '@testing-library/react';

describe('Custom Box', () => {
	const title = 'Test Title';
	const content = 'Test Content';
	it('should render without crashing', () => {
		const { container } = render(
			<CustomBox header={<Header as="h2" title={title} />} />
		);
		expect(container).toMatchSnapshot();
	});

	it('renders the supplied heading and actions above the content', () => {
		render(
			<CustomBox
				header={
					<Header as="h3" title={title}>
						<button type="button">Action</button>
					</Header>
				}
			>
				{content}
			</CustomBox>
		);
		expect(
			screen.getByRole('heading', { name: title, level: 3 })
		).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument();
		expect(screen.getByText(content)).toBeInTheDocument();
	});

	it('renders content without a heading and accepts layout classes', () => {
		render(<CustomBox className="min-h-48">{content}</CustomBox>);
		expect(screen.queryByRole('heading')).not.toBeInTheDocument();
		expect(screen.getByText(content)).toHaveClass('min-h-48', 'bg-pistachio');
	});
});
