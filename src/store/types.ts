export interface State {
	deviceType: string;
}

export type Action =
	| { type: 'UPDATE_INITIAL_STATE'; value: Partial< State > }
	| { type: 'UPDATE_DEVICE_TYPE'; value: string };
