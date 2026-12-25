/**
 * The pages of the two video hosts, answered by the test: no run reaches them.
 */
import type { BrowserContext, Page, Request } from '@playwright/test';
import { expectFailures } from './base.js';

/** An address that has no file. */
export const BROKEN = '/tests/fixtures/missing.png';
export const PLAYERS = {
	youtube: 'https://www.youtube-nocookie.com',
	vimeo: 'https://player.vimeo.com',
} as const;

/**
 * Answers every request to another origin with an empty page, so that no run
 * reaches a video host. Returns those requests.
 */
export async function answerPlayers(
	target: Page | BrowserContext,
	baseURL: string
) {
	expectFailures( BROKEN, ...Object.values( PLAYERS ) );
	const own = new URL( baseURL ).origin;
	const requests: Request[] = [];
	await target.route(
		( { origin } ) => origin !== own,
		( route ) => {
			requests.push( route.request() );
			return route.fulfill( {
				contentType: 'text/html',
				body: '<!DOCTYPE html><title>Player</title><p>Player</p>',
			} );
		}
	);
	return requests;
}
