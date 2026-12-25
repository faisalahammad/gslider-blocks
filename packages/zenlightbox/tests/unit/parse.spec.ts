import { describe, expect, it, vi } from 'vitest';
import {
	buildPlayerUrl,
	EMBED_ORIGINS,
	parseVideoUrl,
	type ParsedVideo,
} from '../../src/embed/parse.js';
import * as library from '../../src/index.js';

const ID = 'aB3_-xYz901';
const HASH = '8272103f6e';
const youtube = { provider: 'youtube', id: ID } as const;
const vimeo = { provider: 'vimeo', id: '76979871' } as const;
const unlisted = { ...vimeo, hash: HASH } as const;

const YOUTUBE_HOSTS = [
	'youtube.com',
	'www.youtube.com',
	'm.youtube.com',
	'music.youtube.com',
	'youtube-nocookie.com',
	'www.youtube-nocookie.com',
];
const VIMEO_HOSTS = [ 'vimeo.com', 'www.vimeo.com', 'player.vimeo.com' ];

const VIMEO_PATHS = [
	'/76979871',
	'/video/76979871',
	'/channels/staffpicks/76979871',
	'/channels/123456/76979871',
	'/groups/shortfilms/videos/76979871',
	'/groups/123456/videos/76979871',
	'/ondemand/film/76979871',
	'/manage/videos/76979871',
	'/showcase/7654321/video/76979871',
	'/album/7654321/video/76979871',
];

const ACCEPTED: [ string, ParsedVideo ][] = [
	...YOUTUBE_HOSTS.flatMap( ( host ) =>
		[
			`/watch?v=${ ID }`,
			`/embed/${ ID }`,
			`/shorts/${ ID }`,
			`/live/${ ID }`,
			`/v/${ ID }`,
		].map( ( path ): [ string, ParsedVideo ] => [
			`https://${ host }${ path }`,
			youtube,
		] )
	),
	[ `https://youtu.be/${ ID }`, youtube ],
	...VIMEO_HOSTS.flatMap( ( host ) =>
		VIMEO_PATHS.flatMap( ( path ): [ string, ParsedVideo ][] => [
			[ `https://${ host }${ path }`, vimeo ],
			[ `https://${ host }${ path }/`, vimeo ],
			[ `https://${ host }${ path }/${ HASH }`, unlisted ],
			[ `https://${ host }${ path }?h=${ HASH }`, unlisted ],
		] )
	),

	// How an address can be written.
	[ `HTTPS://WWW.YouTube.COM/watch?v=${ ID }`, youtube ],
	[ `http://www.youtube.com/watch?v=${ ID }`, youtube ],
	[ 'http://VIMEO.com/76979871', vimeo ],
	[ ` \n https://youtu.be/${ ID }\t`, youtube ],
	[ `https://www.youtube.com:443/watch?v=${ ID }`, youtube ],
	[ `https:\\\\www.youtube.com\\embed\\${ ID }`, youtube ],
	[ `https://www.youtube.com//embed//${ ID }//`, youtube ],
	[ `https://www.youtube.com/watch/?v=${ ID }`, youtube ],
	[ `https://www.youtube.com/a/../embed/${ ID }`, youtube ],
	[ 'https://www.youtube.com/watch?v=%61B3_-xYz901', youtube ],

	// What else is in it is not looked at.
	[
		`https://www.youtube.com/watch?list=PL1&v=${ ID }&t=90s&utm_source=<b>#x`,
		youtube,
	],
	[ `https://www.youtube.com/watch?v=${ ID }&v=zzzzzzzzzzz`, youtube ],
	[ `https://www.youtube.com/embed/${ ID }?autoplay=0&start=5`, youtube ],
	[ `https://youtu.be/${ ID }/more?si=abc`, youtube ],
	[ 'https://player.vimeo.com/video/76979871?autoplay=0#t=5s', vimeo ],
	[ 'https://vimeo.com/76979871/settings', vimeo ],

	// IDs and hashes at their limits.
	[ 'https://vimeo.com/1', { provider: 'vimeo', id: '1' } ],
	[
		'https://vimeo.com/123456789012',
		{ provider: 'vimeo', id: '123456789012' },
	],
	[ 'https://vimeo.com/76979871/abcdef', { ...vimeo, hash: 'abcdef' } ],
	[
		'https://vimeo.com/76979871/0123456789abcdef',
		{ ...vimeo, hash: '0123456789abcdef' },
	],
	// Not the shape of a hash, so no hash.
	[ 'https://vimeo.com/76979871/abcde', vimeo ],
	[ 'https://vimeo.com/76979871/0123456789abcdef0', vimeo ],
	[ 'https://vimeo.com/76979871/ABCDEF', vimeo ],

	// "?h=" goes before the path, and an empty one is none.
	[ `https://vimeo.com/76979871/abcdef?h=${ HASH }`, unlisted ],
	[ `https://vimeo.com/76979871/${ HASH }?h=`, unlisted ],
	[ 'https://vimeo.com/76979871?h=', vimeo ],
];

const throwing = {
	toString() {
		throw new Error( 'No' );
	},
};

const REJECTED: unknown[] = [
	// Other hosts.
	`https://youtube.com.example.org/watch?v=${ ID }`,
	`https://notyoutube.com/watch?v=${ ID }`,
	`https://www.youtube.com./watch?v=${ ID }`,
	'https://vimeo.com./76979871',
	`https://www.y\u043eutube.com/watch?v=${ ID }`,
	`https://xn--yutube-wqf.com/watch?v=${ ID }`,
	'https://v\u0456meo.com/76979871',
	`https://www.youtu.be/${ ID }`,
	'https://m.vimeo.com/76979871',
	`https://m.youtube-nocookie.com/embed/${ ID }`,
	'https://evil.vimeo.com/76979871',
	'https://vimeo.com.example.org/76979871',
	'https://example-vimeo.com/76979871',
	`https://example.org/www.youtube.com/watch?v=${ ID }`,
	`https://example.org/?u=https://www.youtube.com/watch?v=${ ID }`,
	`https://example.org/#https://youtu.be/${ ID }`,
	`https://www.youtube.com@example.org/watch?v=${ ID }`,
	`https://example.org\\@www.youtube.com/watch?v=${ ID }`,
	`https://www.youtube.com%2eexample.org/watch?v=${ ID }`,
	`https://www.youtube.com%00.example.org/watch?v=${ ID }`,
	`https://com/watch?v=${ ID }`,
	`https://[::1]/watch?v=${ ID }`,

	// Credentials and ports.
	`https://user@www.youtube.com/watch?v=${ ID }`,
	`https://user:secret@www.youtube.com/watch?v=${ ID }`,
	`https://:secret@www.youtube.com/watch?v=${ ID }`,
	`https://www.youtube.com:8443/watch?v=${ ID }`,
	`http://www.youtube.com:443/watch?v=${ ID }`,
	'https://vimeo.com:80/76979871',

	// Other protocols, and no absolute address.
	`blob:https://www.youtube.com/${ ID }`,
	`javascript:https://www.youtube.com/watch?v=${ ID }`,
	`java\nscript://www.youtube.com/watch?v=${ ID }`,
	`data:text/html,https://youtu.be/${ ID }`,
	`ftp://www.youtube.com/watch?v=${ ID }`,
	`file://www.youtube.com/embed/${ ID }`,
	`//www.youtube.com/watch?v=${ ID }`,
	`/watch?v=${ ID }`,
	`www.youtube.com/watch?v=${ ID }`,
	ID,
	'76979871',

	// No shape of the list.
	'https://www.youtube.com/',
	'https://www.youtube.com/watch',
	`https://www.youtube.com/watch?V=${ ID }`,
	`https://www.youtube.com/watch#v=${ ID }`,
	`https://www.youtube.com/watch/${ ID }`,
	`https://www.youtube.com/Embed/${ ID }`,
	`https://www.youtube.com/${ ID }`,
	`https://www.youtube.com/embed`,
	`https://www.youtube.com/x/embed/${ ID }`,
	`https://www.youtube.com/embed%2F${ ID }`,
	'https://www.youtube.com/playlist?list=PL12345678901',
	// Words of the player that are as long as an ID.
	'https://www.youtube.com/embed/videoseries?list=PL12345678901',
	'https://www.youtube.com/embed/live_stream?channel=UC1234567890',
	`https://youtu.be/embed/${ ID }`,
	`https://youtu.be/watch?v=${ ID }`,
	`https://youtu.be/?v=${ ID }`,
	'https://youtu.be/',
	'https://vimeo.com/',
	'https://vimeo.com/staffpicks',
	'https://vimeo.com/user1234/76979871',
	'https://vimeo.com/channels/76979871',
	'https://vimeo.com/groups/film/76979871',
	'https://vimeo.com/showcase/7654321',
	'https://vimeo.com/album/7654321',
	'https://vimeo.com/showcase/film/video/76979871',
	'https://vimeo.com/event/76979871',
	'https://vimeo.com/76979871a',
	'https://vimeo.com/-76979871',

	// IDs of another shape.
	`https://www.youtube.com/watch?v=${ ID.slice( 1 ) }`,
	`https://www.youtube.com/watch?v=${ ID }x`,
	`https://youtu.be/${ ID.slice( 1 ) }`,
	`https://youtu.be/${ ID }x`,
	...[ '/', '?', '&', '#', '%', ' ', '\n', '\0', '"', '<', '.', '\u0430' ]
		.map( ( sign ) => encodeURIComponent( `aB3_-${ sign }Yz901` ) )
		.flatMap( ( id ) => [
			`https://www.youtube.com/watch?v=${ id }`,
			`https://www.youtube.com/embed/${ id }`,
			`https://youtu.be/${ id }`,
		] ),
	'https://www.youtube.com/embed/aB3_-/Yz901',
	'https://www.youtube.com/watch?v=aB3_-&Yz901',
	'https://www.youtube.com/embed/aB3_-%Yz901',
	`https://www.youtube.com/watch?v=${ ID }%0A`,
	`https://www.youtube.com/watch?v=&v=${ ID }`,
	'https://vimeo.com/1234567890123',
	'https://vimeo.com/\u0667\u0668',
	'https://vimeo.com/76979871%2Fabcdef',

	// A bad "?h=" is not passed over.
	...[
		'ABCDEF',
		'<b>',
		'abcde',
		'0123456789abcdef0',
		`${ HASH }%0A`,
		'%20',
	].flatMap( ( hash ) => [
		`https://vimeo.com/76979871?h=${ hash }`,
		`https://vimeo.com/76979871/${ HASH }?h=${ hash }`,
	] ),

	// No text, or a bad one.
	undefined,
	null,
	0,
	5n,
	true,
	Symbol( 'x' ),
	[],
	[ `https://youtu.be/${ ID }` ],
	{},
	Object( `https://youtu.be/${ ID }` ),
	new URL( `https://youtu.be/${ ID }` ),
	throwing,
	Object.create( null ),
	() => {},
	'',
	'   ',
	'https://',
	'https://[',
	'\ud800',
	`https://youtu.be/${ ID }?${ 'a'.repeat( 2048 ) }`,
	'https://vimeo.com/' + '1/'.repeat( 1e6 ),
];

describe( 'parseVideoUrl', () => {
	it( 'takes every host with every shape, and returns nothing else', () => {
		for ( const [ address, video ] of ACCEPTED ) {
			const found = parseVideoUrl( address );
			expect( found, address ).toEqual( video );
			expect( Object.keys( found! ), address ).toEqual(
				Object.keys( video )
			);
		}
	} );

	it( 'refuses everything else and never throws', () => {
		for ( const value of REJECTED ) {
			expect( parseVideoUrl( value ), describeValue( value ) ).toBeNull();
		}
	} );

	it( 'takes an address up to the longest length, without the space', () => {
		const start = `https://youtu.be/${ ID }?`;
		const longest = start.padEnd( 2048, 'a' );
		expect( parseVideoUrl( longest ) ).toEqual( youtube );
		expect( parseVideoUrl( `  ${ longest }  ` ) ).toEqual( youtube );
		expect( parseVideoUrl( `${ longest }a` ) ).toBeNull();
	} );

	it( 'gives null on a page that has broken the browser', () => {
		const broken = vi
			.spyOn( String.prototype, 'trim' )
			.mockImplementation( () => {
				throw new Error( 'No' );
			} );
		const found = parseVideoUrl( `https://youtu.be/${ ID }` );
		broken.mockRestore();
		expect( found ).toBeNull();
	} );

	it( 'is quick with the longest path', () => {
		const started = performance.now();
		for ( const part of [ '/', '1', '1/', 'channels/', 'groups/1/' ] ) {
			const path = part.repeat( 2048 ).slice( 0, 2000 );
			parseVideoUrl( `https://vimeo.com/${ path }` );
			parseVideoUrl( `https://www.youtube.com/${ path }` );
		}
		expect( performance.now() - started ).toBeLessThan( 2000 );
	} );

	it( 'is exported', () => {
		expect( library.parseVideoUrl ).toBe( parseVideoUrl );
	} );
} );

describe( 'buildPlayerUrl', () => {
	const origins: string[] = Object.values( EMBED_ORIGINS );
	const parameters = ( address: string ) =>
		Object.fromEntries( new URL( address ).searchParams );

	it( 'gives one of two origins and the fixed parameters', () => {
		for ( const [ address, video ] of ACCEPTED ) {
			const url = new URL( buildPlayerUrl( parseVideoUrl( address )! ) );
			expect( origins ).toContain( url.origin );
			expect( url.hash + url.username + url.password ).toBe( '' );
			if ( video.provider === 'youtube' ) {
				expect( url.origin ).toBe( EMBED_ORIGINS.youtube );
				expect( url.pathname ).toBe( `/embed/${ video.id }` );
				expect( [ ...url.searchParams ] ).toEqual( [
					[ 'autoplay', '1' ],
					[ 'playsinline', '1' ],
					[ 'rel', '0' ],
				] );
			} else {
				expect( url.origin ).toBe( EMBED_ORIGINS.vimeo );
				expect( url.pathname ).toBe( `/video/${ video.id }` );
				expect( [ ...url.searchParams ] ).toEqual( [
					[ 'autoplay', '1' ],
					[ 'dnt', '1' ],
					...( video.hash ? [ [ 'h', video.hash ] ] : [] ),
				] );
			}
		}
	} );

	it( 'takes a start in whole seconds, for YouTube only', () => {
		for ( const start of [ 0, 90, 86400 ] ) {
			expect(
				parameters( buildPlayerUrl( youtube, { start } ) )
			).toHaveProperty( 'start', String( start ) );
			expect(
				parameters( buildPlayerUrl( vimeo, { start } ) )
			).not.toHaveProperty( 'start' );
		}
		for ( const start of [
			-1,
			1.5,
			NaN,
			Infinity,
			86401,
			'90',
			null,
			undefined,
			5n,
			[ 5 ],
			throwing,
		] ) {
			expect(
				buildPlayerUrl( youtube, { start: start as number } )
			).toBe( buildPlayerUrl( youtube ) );
		}
	} );

	it( 'is empty for a video that was built by hand and is wrong', () => {
		for ( const video of [
			{ provider: 'youtube', id: 'x&autoplay=0' },
			{ provider: 'youtube', id: '../../../abc' },
			{ provider: 'youtube', id: `${ ID }\n` },
			{ provider: 'youtube', id: [ ID ] },
			{ provider: 'youtube', id: { toString: () => ID } },
			{ provider: 'youtube' },
			{ provider: 'vimeo', id: 76979871 },
			{ provider: 'vimeo', id: '1234567890123' },
			{ provider: 'vimeo', id: '1/../2' },
			{ ...vimeo, hash: 'x&dnt=0' },
			{ ...vimeo, hash: '' },
			{ ...vimeo, hash: null },
			{ provider: 'other', id: ID },
			{ provider: '__proto__', id: ID },
			{ provider: 'constructor', id: '1' },
			{ id: ID },
			{},
			null,
			undefined,
			'youtube',
			{
				get provider() {
					throw new Error( 'No' );
				},
			},
		] ) {
			expect( buildPlayerUrl( video as ParsedVideo ) ).toBe( '' );
		}
	} );

	it( 'takes nothing from Object.prototype', () => {
		const added = { hash: 'abcdef', start: 5 };
		for ( const [ name, value ] of Object.entries( added ) ) {
			Object.defineProperty( Object.prototype, name, {
				value,
				configurable: true,
			} );
		}
		const built = [
			buildPlayerUrl( vimeo ),
			buildPlayerUrl( youtube ),
			buildPlayerUrl( youtube, {} ),
		];
		for ( const name of Object.keys( added ) ) {
			Reflect.deleteProperty( Object.prototype, name );
		}
		expect( built.join() ).not.toMatch( /abcdef|start/ );
	} );
} );

/** A short name for a message. Some of the values cannot be made a text. */
function describeValue( value: unknown ) {
	return typeof value === 'string' ? value.slice( 0, 120 ) : typeof value;
}
