/**
 * What a whole session asks for, leaves behind and tells about the page. It
 * runs without the policy of the page, which would stop a request unseen.
 */
import type { Page } from '@playwright/test';
import type {} from '../../src/global.js';
import type { ZenLightboxOptions } from '../../src/index.js';
import { expect, expectFailures, test } from './helpers/base.js';
import { answerPlayers, BROKEN, PLAYERS } from './helpers/players.js';
import { recordRequests } from './helpers/requests.js';
import type { Recorded } from './helpers/requests.js';
import { readPlace, readStorageCounts } from './helpers/storage.js';
import { STATES, walkEveryState } from './helpers/walk.js';

const PAGE = '/demo/csp.html';
const FILES = '/tests/fixtures/';
const VIDEO_HOSTS = 'both video hosts';

/** Every address of the items and of the links on the page. */
const ADDRESSES = [
	'grid-1.png',
	'grid-1-small.png',
	'grid-1.png?link',
	'grid-2.png',
	'grid-2-small.png',
	'grid-2.png?link',
	'grid-3-small.png',
	'missing.png',
	'clip.webm',
	'captions.vtt',
	'wide.png',
].map( ( name ) => FILES + name );

/** Loads the page without its policy, or with another referrer policy. */
async function load( page: Page, address = PAGE, referrerPolicy?: string ) {
	await page.route( `**${ PAGE }*`, async ( route ) => {
		const response = await route.fetch();
		const headers = response.headers();
		delete headers[ 'content-security-policy' ];
		if ( referrerPolicy ) {
			headers[ 'referrer-policy' ] = referrerPolicy;
		}
		await route.fulfill( { response, headers } );
	} );
	return page.goto( address );
}

/** Path and query of an address of the demo server, else the whole address. */
const shorten = ( url: string, baseURL: string ) => {
	const own = new URL( baseURL ).origin;
	return url.startsWith( `${ own }/` ) ? url.slice( own.length ) : url;
};
const count = ( list: readonly Recorded[], type: string ) =>
	list.filter( ( request ) => request.type === type ).length;

test.describe( 'requests', () => {
	test( 'the page has no policy here, and a fetch is counted', async ( {
		page,
	} ) => {
		const { requests } = recordRequests( page );
		const response = await load( page );
		expect(
			await response!.headerValue( 'content-security-policy' )
		).toBeNull();
		expect( count( requests, 'fetch' ) ).toBe( 0 );
		await page.evaluate(
			( address ) => fetch( address ).then( ( answer ) => answer.text() ),
			`${ FILES }LICENCES.md`
		);
		expect( count( requests, 'fetch' ) ).toBe( 1 );
	} );

	test( 'nothing is asked for before the first click', async ( { page } ) => {
		const { requests } = recordRequests( page );
		await load( page );
		const before = requests.length;
		expect( before ).toBeGreaterThan( 0 );
		// Long enough for a timer or an idle callback of a library.
		await page.waitForTimeout( 1000 );
		expect( requests.slice( before ).map( ( { url } ) => url ) ).toEqual(
			[]
		);
	} );

	test( 'a whole walk loads the media of the items only', async ( {
		page,
		baseURL,
		browserName,
	} ) => {
		test.setTimeout( 180000 );
		const outside = await answerPlayers( page, baseURL! );
		const { requests, sockets } = recordRequests( page );
		await load( page );
		const before = requests.length;

		await walkEveryState(
			page,
			Object.keys( STATES ).filter( ( name ) => name !== VIDEO_HOSTS )
		);
		// No play button was pressed yet, though its items were shown.
		expect( outside.map( ( request ) => request.url() ) ).toEqual( [] );
		await walkEveryState( page, [ VIDEO_HOSTS ] );

		// WebKit calls a video file "other", and the controls that it draws on a
		// video load their icons from `blob:`. A plain <video> does the same.
		const isWebKit = browserName === 'webkit';
		const asked = requests
			.slice( before )
			.map( ( request ) => {
				const address = shorten( request.url, baseURL! );
				const isClip =
					isWebKit &&
					request.type === 'other' &&
					address === `${ FILES }clip.webm`;
				return {
					...request,
					address,
					type: isClip ? 'media' : request.type,
				};
			} )
			.filter(
				( { address, type } ) =>
					! (
						isWebKit &&
						type === 'image' &&
						address.startsWith( 'blob:' )
					)
			);
		const origins: readonly string[] = Object.values( PLAYERS );
		const unexpected = asked.filter(
			( { address, type, isInFrame } ) =>
				! (
					( ! isInFrame &&
						[ 'image', 'media', 'texttrack' ].includes( type ) &&
						ADDRESSES.includes( address ) ) ||
					( isInFrame &&
						type === 'document' &&
						origins.includes( new URL( address, baseURL ).origin ) )
				)
		);
		expect(
			unexpected.map(
				( { address, type, isInFrame } ) =>
					`${ type } ${ address }${ isInFrame ? ' in a frame' : '' }`
			)
		).toEqual( [] );
		for ( const type of [
			'fetch',
			'xhr',
			'websocket',
			'eventsource',
			'ping',
			'font',
			'script',
			'stylesheet',
			'manifest',
			'other',
		] ) {
			expect( count( asked, type ), type ).toBe( 0 );
		}
		expect( sockets ).toEqual( [] );

		// A recorder that hears nothing would pass all of the above.
		const wanted = [
			`${ FILES }grid-1.png`,
			`${ FILES }grid-2.png`,
			BROKEN,
			`${ FILES }clip.webm`,
			// WebKit asks for it when somebody turns the captions on.
			...( isWebKit ? [] : [ `${ FILES }captions.vtt` ] ),
		];
		expect( asked.map( ( { address } ) => address ) ).toEqual(
			expect.arrayContaining( wanted )
		);
		expect( [
			...new Set(
				outside.map( ( request ) => new URL( request.url() ).origin )
			),
		] ).toEqual( origins );
	} );

	test( 'an address without an extension is asked for once', async ( {
		page,
	} ) => {
		const addresses = [ '/media/one', '/media/two?size=large' ];
		await page.route( '**/media/**', ( route ) =>
			route.fulfill( { path: 'tests/fixtures/grid-1-small.png' } )
		);
		const { requests } = recordRequests( page );
		await load( page );
		const before = requests.length;
		await page.evaluate( ( list ) => {
			const lightbox = window.ZenLightbox.createLightbox( {
				items: list.map( ( src ) => ( { src } ) ),
			} );
			lightbox.open();
		}, addresses );
		const loaded = page.locator( 'dialog .zenlightbox-slide.is-loaded' );
		await expect( loaded ).toHaveCount( 2 );
		expect(
			requests
				.slice( before )
				.map(
					( { type, url } ) =>
						`${ type } ${ new URL( url ).pathname }`
				)
				.sort()
		).toEqual( [ 'image /media/one', 'image /media/two' ] );
	} );
} );

test.describe( 'storage', () => {
	const NOTHING = {
		cookies: 0,
		local: 0,
		session: 0,
		databases: 0,
		caches: 0,
	};

	test( 'an entry in each of them is counted', async ( { page } ) => {
		await load( page );
		expect( await readStorageCounts( page ) ).toEqual( NOTHING );
		await page.evaluate( async () => {
			document.cookie = 'a=1';
			localStorage.setItem( 'a', '1' );
			sessionStorage.setItem( 'a', '1' );
			await new Promise( ( done, fail ) => {
				const request = indexedDB.open( 'a' );
				request.onsuccess = done;
				request.onerror = fail;
			} );
			await caches.open( 'a' );
		} );
		expect( await readStorageCounts( page ) ).toEqual( {
			cookies: 1,
			local: 1,
			session: 1,
			databases: 1,
			caches: 1,
		} );
	} );

	test( 'a whole walk leaves nothing and stays on the page', async ( {
		page,
		baseURL,
	} ) => {
		test.setTimeout( 180000 );
		await answerPlayers( page, baseURL! );
		await load( page );
		const place = await readPlace( page );
		expect( await readStorageCounts( page ) ).toEqual( NOTHING );
		await walkEveryState( page );
		// It ends without destroy(), which this key calls.
		await page.keyboard.press( 'F9' );
		await expect( page.locator( '#demo-log li' ).last() ).toHaveText(
			'destroy'
		);
		expect( await readStorageCounts( page ) ).toEqual( NOTHING );
		expect( await readPlace( page ) ).toEqual( place );
	} );
} );

test.describe( 'the referrer', () => {
	/**
	 * Another origin. The test answers for it with the fixtures: Chrome does not
	 * let a page of 127.0.0.1 ask localhost.
	 */
	const SECOND = 'http://media.test';
	const answerSecond = async ( page: Page ) => {
		expectFailures( SECOND );
		await page.route( `${ SECOND }/**`, ( route, request ) =>
			route.fulfill( {
				path: `tests/fixtures/${ new URL( request.url() ).pathname
					.split( '/' )
					.at( -1 )! }`,
			} )
		);
	};
	const ADDRESS = `${ PAGE }?private=1`;

	/** Opens the first item. An option of a module that is missing is ignored. */
	const open = ( page: Page, options: Record< string, unknown > ) =>
		page.evaluate(
			( given ) =>
				window.ZenLightbox.createLightbox(
					given as ZenLightboxOptions
				).open(),
			options
		);
	const has = ( page: Page, module: string ) =>
		page.evaluate(
			( name ) => Object.hasOwn( window.ZenLightbox.modules, name ),
			module
		);
	/** The `Referer` of the first request for an address, once it was sent. */
	async function referrerOf( requests: readonly Recorded[], url: string ) {
		const find = () => requests.find( ( request ) => request.url === url );
		await expect.poll( () => !! find(), { message: url } ).toBe( true );
		return find()!.referrer();
	}

	for ( const header of [ undefined, 'unsafe-url' ] ) {
		for ( const referrerPolicy of [ undefined, 'no-referrer' ] as const ) {
			test( `page policy ${ header }, option ${ referrerPolicy }`, async ( {
				page,
				baseURL,
				browserName,
			} ) => {
				const own = `${ new URL( baseURL! ).origin }/`;
				const file = `${ SECOND }${ FILES }grid-1-small.png`;
				await answerPlayers( page, baseURL! );
				await answerSecond( page );
				const { requests } = recordRequests( page );
				await load( page, ADDRESS, header );

				const items = [
					{ src: `${ file }?image`, thumb: `${ file }?thumb` },
					{
						type: 'youtube',
						videoId: 'aB3_-xYz901',
						poster: `${ file }?poster`,
					},
				];
				const wanted = [ 'image' ];
				if ( await has( page, 'thumbnails' ) ) {
					wanted.push( 'thumb' );
				}
				const hasPlayer = await has( page, 'embed' );
				if ( hasPlayer ) {
					wanted.push( 'poster' );
				}
				const options = {
					items,
					thumbnails: true,
					...( referrerPolicy && { referrerPolicy } ),
				};
				expect( await open( page, options ) ).toBe( true );
				for ( const name of wanted ) {
					expect(
						await referrerOf( requests, `${ file }?${ name }` ),
						name
					).toBe( referrerPolicy ? undefined : own );
				}

				// The header of the page counts for an image without the attribute.
				// Firefox gives another origin no more than its default does.
				await page.evaluate( ( src ) => {
					const image = document.createElement( 'img' );
					image.src = src;
					document.body.append( image );
				}, `${ file }?control` );
				expect(
					await referrerOf( requests, `${ file }?control` )
				).toBe(
					header && browserName !== 'firefox'
						? new URL( ADDRESS, baseURL ).href
						: own
				);

				if ( hasPlayer ) {
					await page.keyboard.press( 'ArrowRight' );
					await page
						.locator( '.is-current .zenlightbox-embed-play' )
						.click();
					const frame = page.locator( 'dialog iframe' );
					await expect( frame ).toHaveAttribute(
						'referrerpolicy',
						'strict-origin-when-cross-origin'
					);
					const { url } = await new Promise< Recorded >( ( done ) => {
						const look = () => {
							const found = requests.find(
								( { isInFrame } ) => isInFrame
							);
							return found
								? done( found )
								: setTimeout( look, 20 );
						};
						look();
					} );
					expect( await referrerOf( requests, url ) ).toBe( own );
				}
			} );
		}
	}

	for ( const header of [ undefined, 'unsafe-url' ] ) {
		test( `of a video file is up to the browser, page policy ${ header }`, async ( {
			page,
		} ) => {
			await answerSecond( page );
			const { requests } = recordRequests( page );
			await load( page, ADDRESS, header );
			const src = `${ SECOND }${ FILES }clip.webm`;
			const poster = `${ SECOND }${ FILES }wide.png`;
			await open( page, {
				items: [ { type: 'video', src, poster } ],
				referrerPolicy: 'no-referrer',
			} );
			await expect( page.locator( 'dialog video' ) ).toBeVisible();
			// The file is not asked for before that. The key plays the video.
			await page.keyboard.press( 'F7' );
			// Written down for site owners. HTML has no attribute to change it.
			for ( const url of [ src, poster ] ) {
				test.info().annotations.push( {
					type: `Referer of ${ new URL( url ).pathname }`,
					description: String( await referrerOf( requests, url ) ),
				} );
			}
			await expect(
				page.locator(
					'dialog :is(video, source, track)[referrerpolicy]'
				)
			).toHaveCount( 0 );
			await expect( page.locator( 'dialog video' ) ).toHaveCount( 1 );
		} );
	}
} );
