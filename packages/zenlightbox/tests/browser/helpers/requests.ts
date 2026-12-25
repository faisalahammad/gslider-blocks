/** Writes down what a browser context asks for. */
import type { Page } from '@playwright/test';

export interface Recorded {
	readonly url: string;
	/** What the browser says it is for, such as `image` or `fetch`. */
	readonly type: string;
	/** Whether a frame inside the page asked. */
	readonly isInFrame: boolean;
	/** The header `Referer` as it was sent. */
	referrer(): Promise< string | undefined >;
}

/** Call it before the page loads. The list grows as the page asks. */
export function recordRequests( page: Page ) {
	const requests: Recorded[] = [];
	const sockets: string[] = [];
	page.context().on( 'request', ( request ) => {
		requests.push( {
			url: request.url(),
			type: request.resourceType(),
			isInFrame: request.frame().parentFrame() !== null,
			referrer: async () => ( await request.allHeaders() ).referer,
		} );
	} );
	page.on( 'websocket', ( socket ) => void sockets.push( socket.url() ) );
	return { requests, sockets };
}
