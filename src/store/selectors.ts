import type { State } from './types';

export function getState( state: State ) {
	return state;
}

export function getDeviceType( state: State ) {
	return state.deviceType;
}
