/** What a page has left in the browser. */
import type { Page } from '@playwright/test';

/** The number of entries of each storage. Needs a page without a policy. */
export async function readStorageCounts( page: Page ) {
	// All cookies, also those of an answer from another origin.
	const cookies = ( await page.context().cookies() ).length;
	const counts = await page.evaluate( async () => ( {
		local: localStorage.length,
		session: sessionStorage.length,
		databases: ( await indexedDB.databases() ).length,
		caches: ( await caches.keys() ).length,
	} ) );
	return { cookies, ...counts };
}

/** Where the page is, and how many entries its history has. */
export const readPlace = ( page: Page ) =>
	page.evaluate( () => ( {
		entries: window.history.length,
		address: window.location.href,
	} ) );
