import type { SVGProps } from 'react';

type Props = SVGProps<SVGSVGElement>;

export const BicycleIcon = (props: Props) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={1.5}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		{...props}
	>
		<circle cx="5.5" cy="17.5" r="3.5" />
		<circle cx="18.5" cy="17.5" r="3.5" />
		<path d="M5.5 17.5 9 10h7l-4 7.5H5.5L9 10m3 7.5-3-7.5m9.5 7.5L15 5h3M7 10h4" />
	</svg>
);

export const MountainIcon = (props: Props) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={1.5}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		{...props}
	>
		<path d="m2 20 8-15 4.5 8.5L17 9l5 11H2Zm5-9.5 3 2 3-2" />
	</svg>
);

export const SkiingIcon = (props: Props) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={1.5}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		{...props}
	>
		<circle cx="15" cy="4.5" r="2" />
		<path d="m12 8 3 3 4 1m-7-4-4 5 5 3-3 3m2-11-4 1-3 3m0 1 4 8M3 16l15 6c1 .4 2 .3 3-.5" />
	</svg>
);

export const RunningIcon = (props: Props) => (
	<svg
		viewBox="0 0 24 24"
		fill="none"
		stroke="currentColor"
		strokeWidth={1.5}
		strokeLinecap="round"
		strokeLinejoin="round"
		aria-hidden="true"
		{...props}
	>
		<circle cx="15" cy="4.5" r="2" />
		<path d="m12 8-4 5 5 3-2 5m-3-8-3 5H2m10-10 4 4 4-2M12 8l-5 .5-2 3" />
	</svg>
);
