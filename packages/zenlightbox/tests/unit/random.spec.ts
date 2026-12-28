// @vitest-environment-options { "url": "https://example.com/shop/page.html?a=1#b" }
/**
 * Random input for what stands between a text of an author and the page. Each
 * test is one rule that has to hold for every value. The lists of hosts, origins
 * and keys are written out here: a wrong list of the library must not agree with
 * itself.
 *
 * ZENLIGHTBOX_RANDOM_RUNS   Values per rule, 1 to 1,000,000. 200 by default.
 * ZENLIGHTBOX_RANDOM_SEED   Repeats a run. Each run has a new seed without it.
 */
import * as fc from 'fast-check';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { setText } from '../../src/core/dom.js';
import { EVENT_NAMES } from '../../src/core/events.js';
import { normalizeItems } from '../../src/core/items.js';
import { DEFAULT_LABELS, readLabels } from '../../src/core/labels.js';
import { CORE_OPTIONS, readOptions } from '../../src/core/options.js';
import { safeSrcset, safeUrl, type UrlPurpose } from '../../src/core/url.js';
import {
	buildPlayerUrl,
	parseVideoUrl,
	type ParsedVideo,
} from '../../src/embed/parse.js';
import type { ItemType, VideoItem, ZenLightboxItem } from '../../src/index.js';
import { allModules } from '../../src/modules/index.js';
import {
	clampOffset,
	itemMaxRatio,
	panBounds,
	zoomAround,
} from '../../src/zoom/math.js';

/** A whole number from the environment, or the default. */
function readNumber( name: string, min: number, max: number, other: number ) {
	const text = process.env[ name ] ?? '';
	const value = /^-?\d{1,10}$/.test( text ) ? Number( text ) : NaN;
	return value >= min && value <= max ? value : other;
}
const RUNS = readNumber( 'ZENLIGHTBOX_RANDOM_RUNS', 1, 1_000_000, 200 );
const SEED = readNumber(
	'ZENLIGHTBOX_RANDOM_SEED',
	-( 2 ** 31 ),
	2 ** 31 - 1,
	Math.floor( Math.random() * 2 ** 31 )
);
/** For one rule, in ms. */
const TIME_LIMIT = 10_000 + RUNS * 10;

/** One rule: a run that is cut short fails, and a failure says how to repeat it. */
function rule< T >(
	name: string,
	values: fc.Arbitrary< T >,
	check: ( value: T ) => void,
	runs = RUNS
) {
	it(
		name,
		async () => {
			try {
				await fc.assert(
					fc.property( values, ( value ) => {
						// What it returns says nothing: only what it throws.
						check( value );
					} ),
					{
						seed: SEED,
						numRuns: runs,
						plugins: [
							fc.interruptAfterTimeLimit( TIME_LIMIT, {
								failOnInterrupt: true,
							} ),
						],
					}
				);
			} catch ( error ) {
				throw new Error(
					`Repeat it with: ZENLIGHTBOX_RANDOM_SEED=${ SEED } ZENLIGHTBOX_RANDOM_RUNS=${ RUNS } npx vitest run tests/unit/random.spec.ts\n${
						( error as Error ).message
					}`,
					{ cause: error }
				);
			}
		},
		TIME_LIMIT + 10_000
	);
}

/** Each outcome has to come up often, or a rule would prove nothing. */
function givesBoth< T >(
	name: string,
	values: fc.Arbitrary< T >,
	isAccepted: ( value: T ) => boolean
) {
	it( `the input for ${ name } is both accepted and refused`, async () => {
		const found = await fc.sample( values, { seed: SEED, numRuns: 1000 } );
		const accepted = found.filter( isAccepted ).length;
		expect( accepted ).toBeGreaterThan( 20 );
		expect( accepted ).toBeLessThan( 980 );
	} );
}

const { warn } = console;
const prototypes = [ Object.prototype, Array.prototype ];
const prototypeKeys = prototypes.map( Reflect.ownKeys );
beforeEach( () => {
	// Thousands of refused options. What is said is tested elsewhere.
	console.warn = () => {};
} );
afterEach( () => {
	console.warn = warn;
} );
const expectNoPollution = () =>
	expect( prototypes.map( Reflect.ownKeys ) ).toEqual( prototypeKeys );

const anything = fc.anything( {
	withBigInt: true,
	withBoxedValues: true,
	withDate: true,
	withMap: true,
	withNullPrototype: true,
	withObjectString: true,
	withSet: true,
} );
const text = fc.string( { unit: 'binary' } );

/* Addresses. */

const PURPOSES = [ 'image', 'thumb', 'poster', 'video', 'track' ] as const;
const use = fc.record( {
	purpose: fc.constantFrom< UrlPurpose >( ...PURPOSES ),
	allowLocal: fc.boolean(),
} );

/** White space and characters that a browser takes out of an address. */
const junk = fc.string( {
	unit: fc.constantFrom( ...'\t\n\r\f\v \0\u0001\u001f\u00a0\u200b\ufeff' ),
	maxLength: 3,
} );
const mixed = ( ...words: string[] ) =>
	fc.mixedCase( fc.constantFrom( ...words ) );

/** A scheme in mixed case, with white space before, in and after it. */
const schemed = fc
	.tuple(
		junk,
		mixed(
			'http',
			'https',
			'javascript',
			'vbscript',
			'data',
			'blob',
			'file',
			'ftp',
			'about'
		),
		fc.nat( 9 ),
		junk,
		junk,
		fc.constantFrom( '', ':', ':/', '://', ':\\\\' ),
		fc.oneof( text, fc.webUrl(), fc.domain() )
	)
	.map(
		( [ before, scheme, at, inside, after, mark, rest ] ) =>
			before +
			scheme.slice( 0, at ) +
			inside +
			scheme.slice( at ) +
			after +
			mark +
			rest
	);

const local = fc.oneof(
	fc
		.tuple(
			mixed( 'data:' ),
			mixed(
				'image/png',
				'image/jpeg',
				'image/gif',
				'image/webp',
				'image/avif',
				'image/svg+xml',
				'image/svg+xml',
				'image/pngx',
				'text/html',
				''
			),
			fc.constantFrom( ',', ',', ',', ';base64,', ';', '', ' ,', '?,' ),
			text
		)
		.map( ( parts ) => parts.join( '' ) ),
	fc.webUrl().map( ( url ) => `blob:${ url }` )
);

const withUser = fc
	.tuple( fc.webUrl(), fc.string( { maxLength: 5 } ), fc.boolean() )
	.map( ( [ url, name, isPassword ] ) =>
		url.replace( '://', `://${ isPassword ? ':' : '' }${ name }@` )
	);

/** An address of the web without a user name. */
const webAddress = fc
	.tuple(
		fc.webUrl( {
			authoritySettings: { withPort: true, withIPv4: true },
			withFragments: true,
			withQueryParameters: true,
		} ),
		fc.oneof(
			fc.constant( '' ),
			// Up to the longest one.
			fc
				.integer( { min: 0, max: 2048 } )
				.map( ( length ) => `/${ 'a'.repeat( length ) }` ),
			fc.string( { unit: 'grapheme' } ).map( ( end ) => `/${ end }` )
		)
	)
	.map( ( parts ) => parts.join( '' ) )
	.filter(
		( url ) =>
			url === url.trim() &&
			url.length <= 2048 &&
			// Not every port is one.
			URL.canParse( url ) &&
			new URL( url ).href.length <= 2048
	);

/** Short enough as it comes in, and often too long as the browser writes it. */
const growing = fc
	.integer( { min: 1, max: 2030 } )
	.map( ( length ) => `/${ '\u20ac'.repeat( length ) }` );

const address = fc.oneof(
	anything,
	text,
	growing,
	schemed,
	local,
	withUser,
	webAddress
);

function expectAddress(
	url: string,
	purpose: UrlPurpose,
	allowLocal: boolean
) {
	const { href, protocol, username, password } = new URL( url );
	expect( href ).toBe( url );
	expect( url.length ).toBeLessThanOrEqual( 2048 );
	expect( username + password ).toBe( '' );
	const allowed = [ 'http:', 'https:' ];
	if ( allowLocal && purpose !== 'track' ) {
		allowed.push( 'blob:' );
		if ( purpose !== 'video' ) {
			allowed.push( 'data:' );
		}
	}
	expect( allowed ).toContain( protocol );
	if ( protocol === 'data:' ) {
		expect( url ).toMatch( /^data:image\/(png|jpeg|gif|webp|avif)[;,]/i );
	}
}

describe( 'safeUrl', () => {
	rule(
		'never returns a protocol outside the list of its purpose',
		address,
		( value ) => {
			for ( const purpose of PURPOSES ) {
				for ( const allowLocal of [ false, true ] ) {
					const url = safeUrl( value, purpose, { allowLocal } );
					if ( url !== null ) {
						expectAddress( url, purpose, allowLocal );
					}
				}
			}
		}
	);

	rule(
		'returns an address of the web as the browser reads it',
		fc.tuple( webAddress, use ),
		( [ value, { purpose, allowLocal } ] ) =>
			expect( safeUrl( value, purpose, { allowLocal } ) ).toBe(
				new URL( value ).href
			)
	);

	givesBoth(
		'safeUrl',
		address,
		( value ) => safeUrl( value, 'image', { allowLocal: true } ) !== null
	);
} );

/* Lists of addresses. */

const gap = fc.string( {
	unit: fc.constantFrom( ...'\t\n\f\r ' ),
	minLength: 1,
	maxLength: 2,
} );
const goodCandidate = fc.record( {
	address: fc.oneof(
		fc.stringMatching( /^[a-z0-9]{1,8}(,[a-z0-9]{1,4})?\.jpg$/ ),
		// A comma at its end would belong to the list.
		fc.webUrl().filter( ( url ) => ! url.endsWith( ',' ) )
	),
	descriptor: fc.oneof(
		fc.constant( '' ),
		fc.integer( { min: 1, max: 99999 } ).map( ( width ) => `${ width }w` ),
		fc
			.integer( { min: 1, max: 999 } )
			.map( ( tenths ) => `${ tenths / 10 }x` )
	),
	isGood: fc.constant( true ),
} );
const badCandidate = fc.oneof(
	fc.record( {
		address: fc.constantFrom(
			'javascript:x',
			'https://name@example.com/a.jpg',
			'https://example.com:99999/a.jpg',
			'data:image/svg+xml,x',
			'file:///a.jpg',
			// The comma comes to the end when the white space is gone.
			'a.jpg,\u00a0'
		),
		descriptor: fc.constantFrom( '', '2x', '300w' ),
		isGood: fc.constant( false ),
	} ),
	fc.record( {
		address: fc.constant( 'a.jpg' ),
		descriptor: fc.constantFrom(
			'0w',
			'100000w',
			'1.5w',
			'-1x',
			'0x',
			'0.09x',
			'1x 2x',
			'100h',
			'x',
			'1e3x'
		),
		isGood: fc.constant( false ),
	} )
);
const candidates = fc
	.tuple(
		fc.array( goodCandidate, { maxLength: 40, size: 'max' } ),
		fc.option( fc.tuple( badCandidate, fc.nat( 40 ) ), { freq: 2 } ),
		gap,
		gap
	)
	.map( ( [ list, bad, before, after ] ) => {
		const all: { address: string; descriptor: string; isGood: boolean }[] =
			[ ...list ];
		if ( bad ) {
			all.splice( bad[ 1 ], 0, bad[ 0 ] );
		}
		return {
			list: all,
			written: all
				.map( ( { address: url, descriptor } ) =>
					descriptor ? url + before + descriptor : url
				)
				.join( `,${ after }` ),
		};
	} );

function expectSrcset( list: string, allowLocal: boolean ) {
	// No address in it has white space.
	const parts = list.split( ', ' );
	expect( parts.length ).toBeLessThanOrEqual( 32 );
	for ( const part of parts ) {
		const [ url, descriptor = '1x', ...rest ] = part.split( ' ' );
		expect( rest ).toEqual( [] );
		expect( safeUrl( url, 'image', { allowLocal } ) ).toBe( url );
		expectAddress( url!, 'image', allowLocal );
		expect( descriptor ).toMatch( /^([1-9]\d{0,4}w|\d+(\.\d+)?x)$/ );
		expect( parseFloat( descriptor ) ).toBeGreaterThanOrEqual( 0.1 );
	}
}

const anyList = fc.oneof(
	anything,
	text,
	fc
		.array(
			fc.oneof(
				schemed,
				local,
				withUser,
				gap,
				fc.constantFrom( ',', '1x', '20w', 'a.jpg', '(', ')' )
			),
			{ maxLength: 9 }
		)
		.map( ( parts ) => parts.join( ' ' ) )
);

describe( 'safeSrcset', () => {
	rule(
		'keeps a list of good candidates and refuses one with a bad part',
		candidates,
		( { list, written } ) => {
			const isGood =
				list.length > 0 &&
				list.length <= 32 &&
				list.every( ( part ) => part.isGood );
			const expected = list.map( ( { address: url, descriptor } ) =>
				`${ safeUrl( url, 'image' ) } ${ descriptor }`.trim()
			);
			expect( safeSrcset( written ) ).toBe(
				isGood ? expected.join( ', ' ) : null
			);
		}
	);

	rule(
		'never returns an address that safeUrl refuses',
		fc.tuple(
			fc.oneof(
				anyList,
				candidates.map( ( { written } ) => written )
			),
			fc.boolean()
		),
		( [ value, allowLocal ] ) => {
			const list = safeSrcset( value, { allowLocal } );
			if ( list !== null ) {
				expectSrcset( list, allowLocal );
			}
		}
	);

	givesBoth(
		'safeSrcset',
		candidates,
		( { written } ) => safeSrcset( written ) !== null
	);
} );

/* Videos. */

const YOUTUBE_HOSTS = [
	'youtube.com',
	'www.youtube.com',
	'm.youtube.com',
	'music.youtube.com',
	'youtube-nocookie.com',
	'www.youtube-nocookie.com',
];
const VIMEO_HOSTS = [ 'vimeo.com', 'www.vimeo.com', 'player.vimeo.com' ];
const HOSTS = [ ...YOUTUBE_HOSTS, 'youtu.be', ...VIMEO_HOSTS ];
const ID_SHAPES = { youtube: /^[A-Za-z0-9_-]{11}$/, vimeo: /^[0-9]{1,12}$/ };
const HASH_SHAPE = /^[0-9a-f]{6,16}$/;

const youtubeId = fc
	.stringMatching( ID_SHAPES.youtube )
	// The player reads these two as something else.
	.filter( ( id ) => id !== 'videoseries' && id !== 'live_stream' );
const vimeoId = fc.stringMatching( ID_SHAPES.vimeo );
/** Any text, or one that may be too short or too long by a little. */
const wrongId = fc.oneof(
	text,
	fc.stringMatching( /^[0-9]{11,14}$/ ),
	fc.stringMatching( /^[\w-]{10,12}$/ ),
	fc.constantFrom( 'videoseries', 'live_stream' )
);
const vimeoHash = fc.stringMatching( HASH_SHAPE );
const scheme = mixed( 'https://', 'http://' );

const goodYoutube = fc
	.tuple(
		scheme,
		youtubeId,
		fc.oneof(
			{
				weight: 3,
				arbitrary: fc
					.tuple(
						fc.constantFrom( ...YOUTUBE_HOSTS ),
						fc.constantFrom(
							'/watch?v=',
							'/watch?t=9&v=',
							'/embed/',
							'/shorts/',
							'/live/',
							'/v/'
						)
					)
					.map( ( parts ) => parts.join( '' ) ),
			},
			fc.constant( 'youtu.be/' )
		)
	)
	.map( ( [ start, id, place ] ) => ( {
		url: `${ start }${ place }${ id }`,
		video: { provider: 'youtube', id } as ParsedVideo,
	} ) );
const goodVimeo = fc
	.tuple(
		scheme,
		fc.constantFrom( ...VIMEO_HOSTS ),
		fc.constantFrom(
			'/',
			'/video/',
			'/manage/videos/',
			'/channels/staffpicks/',
			'/ondemand/film/',
			'/groups/shorts/videos/',
			'/showcase/12/video/',
			'/album/12/video/'
		),
		vimeoId,
		fc.option( fc.tuple( fc.constantFrom( '/', '?h=' ), vimeoHash ) )
	)
	.map( ( [ start, host, path, id, hash ] ) => ( {
		url: start + host + path + id + ( hash ? hash.join( '' ) : '' ),
		video: {
			provider: 'vimeo',
			id,
			...( hash && { hash: hash[ 1 ] } ),
		} as ParsedVideo,
	} ) );
const goodVideo = fc.oneof( goodYoutube, goodVimeo );

/** An allowed host with something before or after it. */
const nearlyVideo = fc
	.tuple(
		goodVideo,
		fc.oneof(
			fc.tuple(
				fc.oneof(
					{
						weight: 2,
						arbitrary: fc.stringMatching( /^[a-z0-9-]{1,6}\.?$/ ),
					},
					fc.constantFrom( 'name@', ':word@', ':@' ),
					// The host is a part of the address of another one.
					fc
						.tuple(
							fc.domain(),
							fc.constantFrom( '/', '?', '#', '\\' )
						)
						.map( ( parts ) => parts.join( '' ) )
				),
				fc.constant( '' )
			),
			fc.tuple(
				fc.constant( '' ),
				fc.oneof(
					fc.constantFrom( '.', '.example', 'x', ':80', ':443' ),
					fc
						.integer( { min: 1, max: 65535 } )
						.map( ( port ) => `:${ port }` )
				)
			)
		)
	)
	.map( ( [ { url }, [ before, after ] ] ) =>
		url.replace( /(?<=^\w+:\/\/)[^/]+/, `${ before }$&${ after }` )
	);
const videoAddress = fc.oneof(
	address,
	goodVideo.map( ( { url } ) => url ),
	{ weight: 3, arbitrary: nearlyVideo },
	fc
		.tuple(
			scheme,
			fc.constantFrom( ...HOSTS ),
			fc.constantFrom( '/', '/embed/', '/watch?v=', '/video/', '//' ),
			wrongId
		)
		.map( ( parts ) => parts.join( '' ) )
);

function expectVideo( video: ParsedVideo ) {
	const { provider, id, hash } = video as ParsedVideo & { hash?: string };
	expect( [ 'youtube', 'vimeo' ] ).toContain( provider );
	expect( id ).toMatch( ID_SHAPES[ provider ] );
	expect( [ 'videoseries', 'live_stream' ] ).not.toContain( id );
	const keys = [ 'provider', 'id' ];
	if ( hash !== undefined ) {
		expect( provider ).toBe( 'vimeo' );
		expect( hash ).toMatch( HASH_SHAPE );
		keys.push( 'hash' );
	}
	expect( Reflect.ownKeys( video ) ).toEqual( keys );
}

function expectPlayer( player: string, { provider, id }: ParsedVideo ) {
	const url = new URL( player );
	expect( [
		'https://www.youtube-nocookie.com',
		'https://player.vimeo.com',
	] ).toContain( url.origin );
	expect( url.username + url.password + url.hash ).toBe( '' );
	expect( ID_SHAPES ).toHaveProperty( provider );
	expect( id ).toMatch( ID_SHAPES[ provider ] );
	const isYouTube = provider === 'youtube';
	expect( url.pathname ).toBe(
		`/${ isYouTube ? 'embed' : 'video' }/${ id }`
	);
	const keys = [ ...url.searchParams.keys() ];
	expect( new Set( keys ).size ).toBe( keys.length );
	for ( const key of keys ) {
		expect(
			isYouTube
				? [ 'autoplay', 'playsinline', 'rel', 'start' ]
				: [ 'autoplay', 'dnt', 'h' ]
		).toContain( key );
	}
	const start = url.searchParams.get( 'start' );
	if ( start !== null ) {
		expect( start ).toMatch( /^\d{1,5}$/ );
		expect( Number( start ) ).toBeLessThanOrEqual( 86400 );
	}
	const hash = url.searchParams.get( 'h' );
	if ( hash !== null ) {
		expect( hash ).toMatch( HASH_SHAPE );
	}
}

const start = fc.oneof(
	anything,
	fc.integer( { min: -2, max: 86402 } ),
	fc.constantFrom( -1, 0, 1.5, 86400, 86401 ),
	fc.double( { min: 0, max: 86402 } )
) as fc.Arbitrary< number >;

describe( 'parseVideoUrl', () => {
	rule( 'reads only the allowed hosts', videoAddress, ( value ) => {
		const video = parseVideoUrl( value );
		if ( ! video ) {
			return;
		}
		expectVideo( video );
		const { protocol, username, password, port, hostname } = new URL(
			value as string
		);
		expect( [ 'http:', 'https:' ] ).toContain( protocol );
		expect( username + password + port ).toBe( '' );
		expect( HOSTS ).toContain( hostname );
	} );

	rule(
		'finds the ID in every shape of an address',
		goodVideo,
		( { url, video } ) => expect( parseVideoUrl( url ) ).toEqual( video )
	);

	givesBoth(
		'parseVideoUrl',
		videoAddress,
		( value ) => parseVideoUrl( value ) !== null
	);
} );

/** An object made by hand: parts of a video, each good or any text. */
const anyVideo = fc.record(
	{
		provider: fc.oneof( fc.constantFrom( 'youtube', 'vimeo' ), text ),
		id: fc.oneof( youtubeId, vimeoId, wrongId ),
		hash: fc.oneof( vimeoHash, text ),
	},
	{ requiredKeys: [] }
) as fc.Arbitrary< ParsedVideo >;

describe( 'buildPlayerUrl', () => {
	rule(
		'always gives one of the two origins for a parsed video',
		fc.tuple(
			fc.oneof(
				goodVideo.map( ( { url } ) => url ),
				videoAddress
			),
			start
		),
		( [ value, from ] ) => {
			const video = parseVideoUrl( value );
			if ( video ) {
				expectPlayer( buildPlayerUrl( video, { start: from } ), video );
			}
		}
	);

	rule(
		'gives nothing or a player for an object made by hand',
		fc.tuple( anyVideo, start ),
		( [ video, from ] ) => {
			const player = buildPlayerUrl( video, { start: from } );
			if ( player !== '' ) {
				expectPlayer( player, video );
			}
		}
	);

	givesBoth(
		'buildPlayerUrl',
		anyVideo,
		( video ) => buildPlayerUrl( video ) !== ''
	);
} );

/* Objects of options. */

/**
 * The keys of the core and of each module, and the labels. One that is added
 * later has to be added here: a test compares the lists.
 */
const OPTION_KEYS = [
	'items',
	'engine',
	'loop',
	'slideDuration',
	'modules',
	'preload',
	'loadTimeout',
	'referrerPolicy',
	'allowLocalSources',
	'labels',
	'lang',
	'dir',
	'className',
	'toolbar',
	'icons',
	'shortcuts',
	'closeOnBackdrop',
	'closeOnSwipeDown',
	'scrollLock',
	'returnFocus',
	'focusFallback',
	'on',
];
const MODULE_KEYS: Readonly< Record< string, readonly string[] > > = {
	counter: [ 'counter' ],
	caption: [ 'caption' ],
	fullscreen: [ 'fullscreen' ],
	thumbnails: [ 'thumbnails', 'thumbnailsOpen' ],
	zoom: [
		'zoom',
		'zoomStep',
		'zoomMax',
		'zoomClick',
		'zoomWheel',
		'zoomDoubleTap',
	],
	slideshow: [ 'slideshow', 'slideshowInterval', 'slideshowAutoStart' ],
	idle: [ 'idle', 'idleDelay' ],
	video: [ 'video' ],
	embed: [ 'embed' ],
};
const LABEL_KEYS = [
	'dialog',
	'close',
	'previous',
	'next',
	'loading',
	'error',
	'retry',
	'toolbar',
	'playVideo',
	'playVideoNamed',
	'embedPlayer',
	'embedNotice',
	'counter',
	'imagePosition',
	'videoPosition',
	'itemPosition',
	'positionWithText',
	'caption',
	'thumbnails',
	'zoomIn',
	'zoomOut',
	'zoomReset',
	'zoomLevel',
	'panUp',
	'panDown',
	'panLeft',
	'panRight',
	'playSlideshow',
	'pauseSlideshow',
	'slideshowStarted',
	'slideshowPaused',
	'showThumbnails',
	'hideThumbnails',
	'enterFullscreen',
	'exitFullscreen',
];

const HOSTILE_KEYS = [ '__proto__', 'constructor', 'prototype', 'toString' ];

/** Values that a key may take, or nearly. */
const likely = fc.oneof(
	fc.boolean(),
	fc.integer( { min: -1, max: 10 } ),
	fc.integer( { min: -1, max: 2002 } ),
	fc.integer( { min: 0, max: 130000 } ),
	fc.double(),
	fc.constantFrom< unknown >(
		'auto',
		'ltr',
		'rtl',
		'contain',
		'root',
		'opener',
		'current',
		'no-referrer',
		'Close',
		null,
		undefined,
		''
	),
	fc.string( { maxLength: 600, size: 'max' } ),
	fc.constant( [] ),
	fc.func( anything )
);
const value = fc.oneof( { weight: 3, arbitrary: likely }, anything );

/** An object with these keys and others. A few of its getters throw. */
const objectWith = ( keys: string[], values: fc.Arbitrary< unknown > ) =>
	fc
		.array(
			fc.tuple(
				fc.oneof(
					{ weight: 6, arbitrary: fc.constantFrom( ...keys ) },
					fc.constantFrom( ...HOSTILE_KEYS ),
					fc.string()
				),
				values,
				fc.nat( 9 )
			),
			{ maxLength: 12 }
		)
		.map( ( entries ) => {
			const object = {};
			for ( const [ key, given, kind ] of entries ) {
				Object.defineProperty( object, key, {
					configurable: true,
					enumerable: true,
					...( kind
						? { value: given }
						: {
								get() {
									throw given;
								},
						  } ),
				} );
			}
			return object;
		} );

/** What JSON.parse() makes of keys such as `__proto__`, also further inside. */
const { parsed } = fc.letrec< { parsed: unknown; written: string } >(
	( tie ) => ( {
		written: fc.oneof(
			{ maxDepth: 3, withCrossShrink: true },
			fc
				.jsonValue( { maxDepth: 1 } )
				.map( ( leaf ) => JSON.stringify( leaf ) ),
			fc
				.array(
					fc.tuple(
						fc.constantFrom(
							...HOSTILE_KEYS,
							...OPTION_KEYS,
							...LABEL_KEYS,
							'polluted'
						),
						tie( 'written' )
					),
					{ maxLength: 5 }
				)
				.map(
					( entries ) =>
						`{${ entries
							.map(
								( [ key, json ] ) =>
									`${ JSON.stringify( key ) }:${ json }`
							)
							.join( ',' ) }}`
				)
		),
		parsed: tie( 'written' ).map( ( json ) => JSON.parse( json ) ),
	} )
);

const labelObject = objectWith( LABEL_KEYS, value );
const optionObject = objectWith(
	[ ...OPTION_KEYS, ...Object.values( MODULE_KEYS ).flat() ],
	fc.oneof(
		{ weight: 5, arbitrary: value },
		labelObject,
		objectWith( [ ...EVENT_NAMES ], value ),
		parsed
	)
);

function expectLabels( labels: object, values: Record< string, string > ) {
	expect( Object.isFrozen( labels ) ).toBe( true );
	expect( Reflect.ownKeys( labels ).sort() ).toEqual(
		[ ...LABEL_KEYS ].sort()
	);
	for ( const label of Object.values( labels ) ) {
		const said = typeof label === 'function' ? label( values ) : label;
		expect( typeof said ).toBe( 'string' );
		expect( said.length ).toBeGreaterThan( 0 );
		// A function may put one caption into its answer.
		expect( said.length ).toBeLessThanOrEqual(
			typeof label === 'function' ? 5300 : 300
		);
	}
}

/** Types and ranges come from the tables of the library, unlike the names. */
const TABLE: Readonly< Record< string, object > > = Object.assign(
	{},
	CORE_OPTIONS,
	...allModules.map( ( { options } ) => options )
);

/** Whether a value has the type and is in the range of an entry of the table. */
function fits( key: string, given: unknown ) {
	const spec = TABLE[ key ] as {
		type: string;
		min?: number;
		max?: number;
		whole?: boolean;
		values?: readonly unknown[];
	};
	const { type, min = -Infinity, max = Infinity } = spec;
	switch ( type ) {
		case 'number':
			return (
				Number.isFinite( given ) &&
				( given as number ) >= min &&
				( given as number ) <= max &&
				( ! spec.whole || Number.isInteger( given ) )
			);
		case 'string':
			return typeof given === 'string' && given.length <= max;
		case 'enum':
			return spec.values!.includes( given );
		case 'element':
			return given === null || given instanceof HTMLElement;
		case 'array':
			return Array.isArray( given );
		case 'object':
			return typeof given === 'object' && given !== null;
		default:
			return typeof given === type;
	}
}

describe( 'readOptions', () => {
	it( 'has the keys that are written out in this file', () => {
		expect( Object.keys( CORE_OPTIONS ).sort() ).toEqual(
			[ ...OPTION_KEYS ].sort()
		);
		expect(
			Object.fromEntries(
				allModules.map( ( { name, options } ) => [
					name,
					Object.keys( options ),
				] )
			)
		).toEqual( MODULE_KEYS );
		expect( Object.keys( DEFAULT_LABELS ).sort() ).toEqual(
			[ ...LABEL_KEYS ].sort()
		);
	} );

	rule(
		'never writes a key outside the known list or a value outside its range',
		fc.tuple(
			fc.oneof( anything, parsed, {
				weight: 3,
				arbitrary: optionObject,
			} ),
			fc.subarray( [ ...allModules ] )
		),
		( [ input, modules ] ) => {
			const options = readOptions( input, modules );
			expect( Object.isFrozen( options ) ).toBe( true );
			expect( Object.getPrototypeOf( options ) ).toBeNull();
			const known = [
				...OPTION_KEYS,
				...modules.flatMap( ( { name } ) => MODULE_KEYS[ name ]! ),
			];
			// `engine` is the only one without a default.
			expect( [ ...Object.keys( options ), 'engine' ] ).toEqual(
				expect.arrayContaining( known )
			);
			for ( const [ key, given ] of Object.entries( options ) ) {
				expect( known ).toContain( key );
				expect( fits( key, given ), key ).toBe( true );
			}
			expectLabels( options.labels, {} );
			for ( const [ name, handler ] of options.on ) {
				expect( EVENT_NAMES ).toContain( name );
				expect( typeof handler ).toBe( 'function' );
			}
			expectNoPollution();
		}
	);

	const defaults = Object.entries( readOptions( {}, allModules ) ).filter(
		( [ , given ] ) => typeof given !== 'object'
	);
	givesBoth( 'readOptions', optionObject, ( input ) => {
		const options: object = readOptions( input, allModules );
		return defaults.some(
			( [ key, given ] ) => Reflect.get( options, key ) !== given
		);
	} );
} );

describe( 'readLabels', () => {
	rule(
		'always gives a text for each key and for no other',
		fc.tuple(
			fc.oneof( anything, parsed, { weight: 3, arbitrary: labelObject } ),
			fc.dictionary( fc.string(), fc.string() )
		),
		( [ input, values ] ) => {
			expectLabels( readLabels( input ), values );
			expectNoPollution();
		}
	);

	givesBoth( 'readLabels', labelObject, ( input ) =>
		Object.entries( readLabels( input ) ).some(
			( [ name, label ] ) => label !== Reflect.get( DEFAULT_LABELS, name )
		)
	);
} );

/* Lists of items. */

const ITEM_KEYS = [
	'type',
	'src',
	'srcset',
	'sizes',
	'alt',
	'caption',
	'thumb',
	'width',
	'height',
	'opener',
	'videoId',
	'videoHash',
	'start',
	'poster',
	'sources',
	'tracks',
	'element',
];
const TYPES: ItemType[] = [ 'image', 'video', 'youtube', 'vimeo', 'element' ];

/** A new one for each value: an element can only be in one place. */
const element = fc
	.constantFrom( 'div', 'p', 'a' )
	.map( ( tag ) => document.createElement( tag ) );
const sources = fc.array(
	fc.oneof(
		anything,
		fc.record(
			{
				src: address,
				type: fc.oneof( fc.constant( 'video/mp4' ), text ),
				[ 'other' ]: anything,
			},
			{ requiredKeys: [] }
		)
	),
	{ maxLength: 10 }
);
const tracks = fc.array(
	fc.oneof(
		anything,
		fc.record(
			{
				src: fc.oneof(
					address,
					fc.constantFrom(
						'a.vtt',
						'//example.org/a.vtt',
						// Of the page itself, and still not for a track.
						'blob:https://example.com/0f0e'
					)
				),
				kind: fc.constantFrom( 'captions', 'chapters', 'metadata' ),
				srclang: fc.oneof( fc.constant( 'en' ), text ),
				label: fc.string( { maxLength: 400, size: 'max' } ),
				default: fc.boolean(),
				[ 'other' ]: anything,
			},
			{ requiredKeys: [] }
		)
	),
	{ maxLength: 18 }
);

const goodItem = fc.record(
	{
		type: fc.constantFrom( ...TYPES ),
		src: fc.oneof(
			address,
			goodVideo.map( ( { url } ) => url )
		),
		srcset: fc.oneof(
			anyList,
			candidates.map( ( { written } ) => written )
		),
		sizes: fc.string(),
		alt: fc.string( { unit: 'grapheme', maxLength: 1100, size: 'max' } ),
		caption: fc.oneof( text, element ),
		thumb: address,
		width: fc.double(),
		height: fc.integer( { min: -1, max: 100001 } ),
		videoId: fc.oneof( youtubeId, vimeoId, text ),
		videoHash: fc.oneof( vimeoHash, text ),
		start,
		poster: address,
		opener: element,
		element,
		sources,
		tracks,
		[ 'other' ]: anything,
	},
	{ requiredKeys: [] }
);
const videoItem = fc.record( {
	type: fc.constant( 'video' ),
	src: fc.constantFrom( 'a.mp4', 'file:///a.mp4' ),
	sources,
	tracks,
} );
const item = fc.oneof(
	anything,
	parsed,
	objectWith( ITEM_KEYS, value ),
	{ weight: 3, arbitrary: goodItem },
	videoItem
);

/** The files and the text tracks of a video item. */
function expectFiles( copy: ZenLightboxItem, allowLocal: boolean ) {
	const { sources: files = [], tracks: texts = [] } = copy as VideoItem;
	if ( copy.type !== 'video' ) {
		expect( [ ...files, ...texts ] ).toEqual( [] );
	}
	expect( files.length ).toBeLessThanOrEqual( 8 );
	expect( texts.length ).toBeLessThanOrEqual( 16 );
	for ( const file of files ) {
		expect( Object.isFrozen( file ) ).toBe( true );
		expect( [ 'src', 'type' ] ).toEqual(
			expect.arrayContaining( Reflect.ownKeys( file ) )
		);
		expect( safeUrl( file.src, 'video', { allowLocal } ) ).toBe( file.src );
	}
	for ( const track of texts ) {
		expect( Object.isFrozen( track ) ).toBe( true );
		expect( [ 'src', 'kind', 'srclang', 'label', 'default' ] ).toEqual(
			expect.arrayContaining( Reflect.ownKeys( track ) )
		);
		expect( safeUrl( track.src, 'track' ) ).toBe( track.src );
		expect( new URL( track.src ).origin ).toBe( window.location.origin );
	}
}

function expectItem(
	{ item: copy, error }: ReturnType< typeof normalizeItems >[ number ],
	allowLocal: boolean
) {
	expect( Object.isFrozen( copy ) ).toBe( true );
	expect( Object.getPrototypeOf( copy ) ).toBeNull();
	for ( const key of Reflect.ownKeys( copy ) ) {
		expect( ITEM_KEYS ).toContain( key );
	}
	const fields = copy as unknown as Record< string, string | undefined >;
	expect( TYPES ).toContain( fields.type );
	expect( error === 'invalid' ).toBe( fields.src === '' );
	const isFile = fields.type === 'image' || fields.type === 'video';
	const purposes: Record< string, UrlPurpose > = {
		src: fields.type === 'video' ? 'video' : 'image',
		thumb: 'thumb',
		poster: 'poster',
	};
	for ( const [ key, purpose ] of Object.entries( purposes ) ) {
		const url = fields[ key ];
		if ( url ) {
			// The address of a player is never a local one.
			const isLocal = allowLocal && ( key !== 'src' || isFile );
			expect( safeUrl( url, purpose, { allowLocal: isLocal } ) ).toBe(
				url
			);
		}
	}
	if ( fields.srcset !== undefined ) {
		expectSrcset( fields.srcset, allowLocal );
	}
	expect( ( fields.alt ?? '' ).length ).toBeLessThanOrEqual( 1000 );
	if ( ! ( copy.caption instanceof HTMLElement ) ) {
		expect( ( copy.caption ?? '' ).length ).toBeLessThanOrEqual( 5000 );
	}
	expectFiles( copy, allowLocal );
	for ( const size of [ copy.width, copy.height ] ) {
		if ( size !== undefined ) {
			expect( Number.isInteger( size ) ).toBe( true );
			expect( size ).toBeGreaterThanOrEqual( 1 );
			expect( size ).toBeLessThanOrEqual( 100000 );
		}
	}
}

describe( 'normalizeItems', () => {
	rule(
		'gives one frozen item with known fields and good addresses per entry',
		fc.tuple(
			fc.oneof( anything, { weight: 9, arbitrary: fc.array( item ) } ),
			fc.boolean()
		),
		( [ input, allowLocal ] ) => {
			const entries = normalizeItems( input, { allowLocal } );
			expect( entries ).toHaveLength(
				Array.isArray( input ) ? input.length : 0
			);
			entries.forEach( ( entry ) => expectItem( entry, allowLocal ) );
			expectNoPollution();
		}
	);

	rule(
		'takes 2,000 entries at most',
		fc.tuple( item, fc.integer( { min: 1900, max: 2100 } ) ),
		( [ entry, length ] ) =>
			expect(
				normalizeItems( Array( length ).fill( entry ) )
			).toHaveLength( Math.min( length, 2000 ) ),
		// Each one reads the whole list.
		Math.ceil( RUNS / 20 )
	);

	givesBoth(
		'normalizeItems',
		item,
		( input ) => ! normalizeItems( [ input ] )[ 0 ]!.error
	);
	for ( const field of [ 'sources', 'tracks' ] as const ) {
		givesBoth(
			field,
			videoItem,
			( input ) => field in normalizeItems( [ input ] )[ 0 ]!.item
		);
	}
} );

/* Texts. */

const markup = fc.oneof(
	text,
	fc
		.array(
			fc.oneof(
				fc.constantFrom( '<b>', '</b>', '<img src=x>', '<!--', '&lt;' ),
				text
			)
		)
		.map( ( parts ) => parts.join( '' ) )
);

describe( 'setText', () => {
	rule( 'never makes an element', markup, ( given ) => {
		const target = document.createElement( 'p' );
		setText( target, given );
		expect( target.childElementCount ).toBe( 0 );
		expect( target.textContent ).toBe( given );
	} );

	// Accepted is what a parser of HTML would make an element of.
	givesBoth(
		'setText',
		markup,
		( given ) =>
			new DOMParser().parseFromString( given, 'text/html' ).body
				.childElementCount > 0
	);
} );

/* The arithmetic of the zoom. */

const isGood = ( ...numbers: number[] ) =>
	numbers.every( ( number ) => Number.isFinite( number ) && number > 0 );

/** Mostly a number of a real page. The others are any number there is. */
const numberLike = ( min: number, max: number ) =>
	fc.oneof(
		{ weight: 30, arbitrary: fc.double( { min, max, noNaN: true } ) },
		fc.double(),
		fc.constantFrom( 0, -0, -1, NaN, Infinity, -Infinity ),
		fc.constantFrom( Number.MAX_VALUE, Number.MIN_VALUE )
	);
const pixels = numberLike( 1, 4000 );
const offset = numberLike( -3000, 3000 );
const size = fc.record( { width: pixels, height: pixels } );
const zoomInput = fc.record( {
	state: fc.record( { ratio: numberLike( 1, 8 ), x: offset, y: offset } ),
	ratio: numberLike( 0.5, 10 ),
	point: fc.record( { x: offset, y: offset } ),
	maxRatio: numberLike( 1, 8 ),
	box: fc.record( { fitted: size, stage: size } ),
} );
type ZoomInput = typeof zoomInput extends fc.Arbitrary< infer T > ? T : never;

/** Whether there is anything to work out: every number can be one of a page. */
const isUsable = ( { state, ratio, point, maxRatio, box }: ZoomInput ) =>
	isGood(
		state.ratio,
		ratio,
		maxRatio,
		box.fitted.width,
		box.fitted.height,
		box.stage.width,
		box.stage.height
	) && [ state.x, state.y, point.x, point.y ].every( Number.isFinite );

function expectInside(
	{ ratio, x, y }: ZoomInput[ 'state' ],
	box: ZoomInput[ 'box' ]
) {
	expect( [ ratio, x, y ] ).not.toContain( NaN );
	const bounds = panBounds( ratio, box );
	expect( [ bounds.x, bounds.y ] ).not.toContain( NaN );
	expect( Math.abs( x ) ).toBeLessThanOrEqual( bounds.x );
	expect( Math.abs( y ) ).toBeLessThanOrEqual( bounds.y );
}

describe( 'zoom', () => {
	rule(
		'itemMaxRatio is from 1 to 8',
		fc.tuple( numberLike( 1, 8 ), pixels, pixels, numberLike( 0.5, 4 ) ),
		( numbers ) => {
			const limit = itemMaxRatio( ...numbers );
			expect( limit ).toBeGreaterThanOrEqual( 1 );
			expect( limit ).toBeLessThanOrEqual( 8 );
			if ( isGood( ...numbers ) ) {
				expect( limit ).toBeLessThanOrEqual(
					Math.max( 1, numbers[ 0 ] )
				);
			}
		}
	);

	rule(
		'clampOffset keeps the image inside its bounds',
		zoomInput,
		( { state, box } ) => expectInside( clampOffset( state, box ), box )
	);

	rule(
		'zoomAround stays between 1 and the limit and inside the bounds',
		zoomInput,
		( input ) => {
			const { state, ratio, point, maxRatio, box } = input;
			const result = zoomAround( state, ratio, point, maxRatio, box );
			if ( result === state ) {
				// A wrong number changes nothing. It never comes from a good one.
				expect( isUsable( input ) ).toBe( false );
				expect( Object.values( result ) ).not.toContain( NaN );
				return;
			}
			expect( result.ratio ).toBeGreaterThanOrEqual( 1 );
			expect( result.ratio ).toBeLessThanOrEqual(
				isGood( maxRatio ) ? Math.max( 1, maxRatio ) : 1
			);
			expectInside( result, box );
		}
	);

	givesBoth( 'the zoom', zoomInput, isUsable );
	givesBoth(
		'itemMaxRatio',
		fc.tuple( numberLike( 1, 8 ), pixels, pixels, numberLike( 0.5, 4 ) ),
		( numbers ) => itemMaxRatio( ...numbers ) > 1
	);
} );
