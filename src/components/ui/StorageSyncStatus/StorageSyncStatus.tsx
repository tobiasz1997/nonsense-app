import type { PropsWithChildren, ReactNode } from 'react';

type Props = PropsWithChildren<{
	state:
		| 'loading'
		| 'saving'
		| 'error'
		| 'conflict'
		| 'unsaved'
		| 'saved'
		| 'local';
	message: ReactNode;
}>;

const colors: Record<Props['state'], string> = {
	loading: 'bg-blue-500',
	saving: 'bg-blue-500',
	error: 'bg-red-500',
	conflict: 'bg-red-500',
	unsaved: 'bg-orange',
	saved: 'bg-emerald-500',
	local: 'bg-zinc-400'
};

export const StorageSyncStatus = ({ state, message, children }: Props) => (
	<div className="flex flex-wrap items-center justify-end gap-2 text-sm font-bold dark:text-white">
		<output className="flex items-center gap-2 text-right">
			<span
				aria-hidden="true"
				className={`size-2 shrink-0 rounded-full ${colors[state]}`}
			/>
			{message}
		</output>
		{children}
	</div>
);
