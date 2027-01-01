import type { PropsWithChildren } from 'react';
import { useReturnFocus } from '@hooks/useReturnFocus';
import {
	createContext,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState
} from 'react';
import type { ConfirmationOptions } from './ConfirmationModal';
import ConfirmationModal from './ConfirmationModal';

type Confirm = (options: ConfirmationOptions) => Promise<boolean>;

const ConfirmationContext = createContext<Confirm | null>(null);

export const ConfirmationProvider = ({ children }: PropsWithChildren) => {
	const [request, setRequest] = useState<ConfirmationOptions | null>(null);
	const pending = useRef<((confirmed: boolean) => void) | null>(null);
	useReturnFocus(Boolean(request));

	const confirm = useCallback<Confirm>((options) => {
		if (pending.current) {
			return Promise.resolve(false);
		}
		return new Promise<boolean>((resolve) => {
			pending.current = resolve;
			setRequest(options);
		});
	}, []);

	useEffect(
		() => () => {
			pending.current?.(false);
			pending.current = null;
		},
		[]
	);

	const settle = (confirmed: boolean) => {
		const resolve = pending.current;
		pending.current = null;
		setRequest(null);
		resolve?.(confirmed);
	};

	return (
		<ConfirmationContext.Provider value={confirm}>
			{children}
			{request && (
				<ConfirmationModal
					{...request}
					onConfirm={() => settle(true)}
					onCancel={() => settle(false)}
				/>
			)}
		</ConfirmationContext.Provider>
	);
};

export const useConfirmation = () => {
	const confirm = useContext(ConfirmationContext);
	if (!confirm) {
		throw new Error('Missing ConfirmationProvider');
	}
	return confirm;
};
