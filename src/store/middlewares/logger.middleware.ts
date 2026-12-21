/* eslint-disable no-console */
import { isAction, type Middleware } from 'redux';

export const loggerMiddleware: Middleware = (store) => (next) => (action) => {
	if (
		process.env.NODE_ENV !== 'development' ||
		!isAction(action) ||
		action.type.startsWith('finances/')
	) {
		return next(action);
	}

	console.group(action.type);
	console.info('dispatching', action);
	const result = next(action);
	console.log('next state', store.getState());
	console.groupEnd();
	return result;
};
