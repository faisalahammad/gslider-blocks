// @vitest-environment-options { "url": "https://example.com/shop/page.html" }
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { bindGallery } from '../../src/index.js';
import type { BindOptions, GalleryBinding } from '../../src/index.js';
import { allModules } from '../../src/modules/index.js';
import { dialogs, useDialog } from './helpers/dialog.js';
import { createFakeEngine } from './helpers/fakeEngine.js';
import { watchLeaks } from './helpers/leaks.js';
import { createProbe } from './helpers/probeModule.js';

useDialog();

const logged = vi.spyOn( console, 'error' );
const warned = vi.spyOn( console, 'warn' );
let bindings: GalleryBinding[] = [];

beforeEach( () => {
	logged.mockReset();
	warned.mockReset();
} );
afterEach( () => {
	bindings.forEach( ( binding ) => binding.destroy() );
	bindings = [];
	document.body.replaceChildren();
} );

/** Puts markup in a container and binds it. */
function bind(
	markup: string,
	options: BindOptions = {},
	attribute: string | null = ''
) {
	const root = document.createElement( 'div' );
	if ( attribute !== null ) {
		root.setAttribute( 'data-zenlightbox', attribute );
	}
	root.innerHTML = markup;
	document.body.append( root );
	const binding = bindGallery( root, {
		engine: createFakeEngine().factory,
		...options,
	} );
	bindings.push( binding );
	const { lightbox } = binding;
	return {
		root,
		binding,
		lightbox,
		/** Clicks what a selector finds. Returns whether it was prevented. */
		click( selector: string, init: MouseEventInit = {} ) {
			const event = new MouseEvent( 'click', {
				bubbles: true,
				cancelable: true,
				...init,
			} );
			// jsdom would follow the link.
			const stay = ( { type }: Event ) => {
				seen = type === 'click' && event.defaultPrevented;
				event.preventDefault();
			};
			let seen = false;
			window.addEventListener( 'click', stay, { once: true } );
			root.querySelector( selector )!.dispatchEvent( event );
			window.removeEventListener( 'click', stay );
			return seen || ( event.defaultPrevented && lightbox.isOpen );
		},
		files: () =>
			lightbox.items.map( ( item ) =>
				( 'src' in item ? item.src! : '' ).replace( /.*\//, '' )
			),
	};
}

const LINKS =
	'<a id="a" href="a.jpg"><b></b></a><a id="b" href="b.jpg"></a><a id="c" href="c.jpg"></a>';

describe( 'a click on a link', () => {
	it( 'opens the gallery at its item', () => {
		const { click, lightbox, files, root } = bind( LINKS );
		const events: unknown[] = [];
		lightbox.on( 'beforeopen', ( { detail } ) => {
			events.push( detail.opener, detail.originalEvent?.type );
		} );
		expect( click( '#b' ) ).toBe( true );
		expect( [ lightbox.isOpen, lightbox.index ] ).toEqual( [ true, 1 ] );
		expect( files() ).toEqual( [ 'a.jpg', 'b.jpg', 'c.jpg' ] );
		const link = root.querySelector( '#b' );
		expect( events ).toEqual( [ link, 'click' ] );
		expect( lightbox.items[ 1 ]!.opener ).toBe( link );
		lightbox.close();
		// Inside the link.
		expect( click( '#a b' ) ).toBe( true );
		expect( lightbox.index ).toBe( 0 );
	} );

	it( 'has no event when a script opens', () => {
		const { lightbox, click } = bind( LINKS );
		click( '#a' );
		lightbox.close();
		let event: unknown;
		lightbox.on(
			'beforeopen',
			( { detail } ) => void ( event = detail.originalEvent )
		);
		lightbox.open( 0, { originalEvent: new Event( 'x' ) } as never );
		expect( event ).toBeNull();
	} );

	it( 'is left alone with a key, another button or when it was used', () => {
		const { click, lightbox, root } = bind( LINKS );
		for ( const init of [
			{ ctrlKey: true },
			{ metaKey: true },
			{ shiftKey: true },
			{ altKey: true },
			{ button: 1 },
		] ) {
			expect( click( '#a', init ) ).toBe( false );
		}
		root.querySelector( '#a' )!.addEventListener( 'click', ( event ) =>
			event.preventDefault()
		);
		click( '#a' );
		expect( lightbox.isOpen ).toBe( false );
	} );

	it( 'is left alone when nothing opens', () => {
		const { click, lightbox } = bind( LINKS );
		const off = lightbox.on( 'beforeopen', ( event ) =>
			event.preventDefault()
		);
		expect( click( '#a' ) ).toBe( false );
		off();
		expect( click( '#a' ) ).toBe( true );
		const noEngine = bind( LINKS, { engine: undefined } );
		expect( noEngine.click( '#a' ) ).toBe( false );
	} );

	it( 'knows a link that came later, and none that is outside', () => {
		const { click, root, files } = bind( LINKS );
		root.insertAdjacentHTML( 'beforeend', '<a id="d" href="d.jpg"></a>' );
		document.body.insertAdjacentHTML( 'beforeend', '<a href="x.jpg"></a>' );
		expect( click( '#d' ) ).toBe( true );
		expect( files() ).toEqual( [ 'a.jpg', 'b.jpg', 'c.jpg', 'd.jpg' ] );
	} );
} );

describe( 'the group', () => {
	it( 'is the value of the attribute, whatever it is', () => {
		const names = [ 'a"]', '__proto__', 'constructor', '' ];
		const { root, click, files, lightbox } = bind( '', {}, null );
		names.forEach( ( name, index ) => {
			for ( const half of [ 'x', 'y' ] ) {
				const link = document.createElement( 'a' );
				link.id = half + index;
				link.setAttribute( 'href', `${ half }${ index }.jpg` );
				link.setAttribute( 'data-zenlightbox', name );
				root.append( link );
			}
		} );
		root.insertAdjacentHTML( 'beforeend', '<a id="z" href="z.jpg"></a>' );
		names.forEach( ( _, index ) => {
			expect( click( `#y${ index }` ) ).toBe( true );
			expect( files() ).toEqual( [
				`x${ index }.jpg`,
				`y${ index }.jpg`,
			] );
			expect( lightbox.index ).toBe( 1 );
			lightbox.close();
		} );
		// Without the attribute it is no trigger.
		expect( click( '#z' ) ).toBe( false );
	} );

	it( 'follows an attribute that the root gets later', () => {
		const { root, click } = bind( LINKS, {}, null );
		expect( click( '#a' ) ).toBe( false );
		root.setAttribute( 'data-zenlightbox', '' );
		expect( click( '#a' ) ).toBe( true );
	} );
} );

describe( '`unique`', () => {
	const COPIES = `${ LINKS }<a id="copy" href="./b.jpg#"></a><a id="same" href="/shop/b.jpg"></a>`;

	it( 'makes one item of two links with one address', () => {
		const { click, files, lightbox, root } = bind( COPIES );
		let opener: unknown;
		lightbox.on(
			'open',
			( { detail } ) => void ( opener = detail.opener )
		);
		click( '#same' );
		expect( files() ).toEqual( [ 'a.jpg', 'b.jpg', 'c.jpg', 'b.jpg#' ] );
		expect( lightbox.index ).toBe( 1 );
		expect( opener ).toBe( root.querySelector( '#same' ) );
	} );

	it( 'can be off', () => {
		const { click, files, lightbox } = bind( COPIES, { unique: false } );
		click( '#same' );
		expect( files() ).toHaveLength( 5 );
		expect( lightbox.index ).toBe( 4 );
	} );

	it( 'merges no address that was refused, and no two types', () => {
		const { click, lightbox } = bind(
			`<a id="a" href="javascript:1"></a><a id="b" href="javascript:1"></a>
			<a href="c.jpg"></a><a href="c.jpg" data-zenlightbox-type="video"></a>`
		);
		click( '#b' );
		expect( lightbox.items ).toHaveLength( 4 );
		expect( lightbox.index ).toBe( 1 );
	} );

	it( 'keeps two players that are named by an ID', () => {
		const { click, lightbox } = bind( LINKS, {
			getItem: ( { id } ) => ( {
				type: 'vimeo',
				videoId: id === 'c' ? '222' : '111',
			} ),
		} );
		click( '#c' );
		expect( lightbox.items ).toHaveLength( 2 );
		expect( lightbox.index ).toBe( 1 );
	} );
} );

describe( '`capture`', () => {
	it( 'keeps a click that opened from a second script', () => {
		for ( const capture of [ true, false ] ) {
			const { root, click, lightbox } = bind( LINKS, { capture } );
			const other = vi.fn();
			root.querySelector( '#a' )!.addEventListener( 'click', other );
			click( '#a', { ctrlKey: true } );
			expect( other ).toHaveBeenCalledTimes( 1 );
			click( '#a' );
			expect( lightbox.isOpen ).toBe( true );
			expect( other ).toHaveBeenCalledTimes( capture ? 1 : 2 );
			lightbox.close();
			lightbox.on( 'beforeopen', ( event ) => event.preventDefault() );
			other.mockReset();
			click( '#a' );
			expect( other ).toHaveBeenCalledOnce();
		}
	} );
} );

describe( 'the attributes', () => {
	const base = 'https://example.com/shop/';
	const read = ( attributes: string, inside = '', options?: BindOptions ) => {
		const { click, lightbox } = bind(
			`<a id="a" href="a.jpg" ${ attributes }>${ inside }</a>`,
			options
		);
		click( '#a' );
		const item = { ...lightbox.items[ 0 ]! };
		delete item.opener;
		lightbox.close();
		return item;
	};
	const plain = { type: 'image', src: `${ base }a.jpg` };

	it( 'give the fields of the item', () => {
		for ( const [ attributes, fields ] of [
			[ '', {} ],
			[ 'src="b.jpg"', { src: `${ base }b.jpg` } ],
			[ 'type="video"', { type: 'video' } ],
			[ 'caption="<b>A</b>"', { caption: '<b>A</b>' } ],
			[ 'alt="A"', { alt: 'A' } ],
			[ 'thumb="t.jpg"', { thumb: `${ base }t.jpg` } ],
			[ 'width="800"', { width: 800 } ],
			[ 'height="600"', { height: 600 } ],
			[ 'width="8e2"', {} ],
			[ 'width="0"', {} ],
			[ 'height="-5"', {} ],
			[
				'srcset="b.jpg 2x" data-zenlightbox-sizes="50vw"',
				{ srcset: `${ base }b.jpg 2x`, sizes: '50vw' },
			],
			[ 'type="element"', { type: 'image', src: '' } ],
			[ 'type="constructor"', { type: 'image', src: '' } ],
			[ 'type=""', { type: 'image', src: '' } ],
			// Not among them.
			[ 'video-id="aqz-KE-bpKQ"', {} ],
		] as const ) {
			expect(
				read( attributes && `data-zenlightbox-${ attributes }` ),
				attributes
			).toEqual( { ...plain, ...fields } );
		}
		expect(
			read(
				'data-zenlightbox-src="https://vimeo.com/123" data-zenlightbox-poster="p.jpg"'
			)
		).toEqual( {
			type: 'vimeo',
			src: 'https://vimeo.com/123',
			poster: `${ base }p.jpg`,
		} );
	} );

	it.each( [
		[ 'video', '/clip.mp4', '/other.mp4' ],
		[
			'youtube',
			'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
			'https://youtu.be/M7lc1UVf-VE',
		],
		[ 'vimeo', 'https://vimeo.com/76979871', 'https://vimeo.com/22439234' ],
	] )( 'open a %s from its page address', ( type, href, other ) => {
		/** The item of a link, and whether its slide shows an error. */
		const show = ( address: string, attributes = '' ) => {
			const { click, lightbox } = bind(
				`<a id="a" href="${ address }" data-zenlightbox-type="${ type }" ${ attributes }></a>`,
				{ modules: allModules }
			);
			expect( click( '#a' ) ).toBe( true );
			const { src } = lightbox.items[ 0 ] as { src?: string };
			const hasError = !! document.querySelector(
				'.zenlightbox-slide.is-current.is-error'
			);
			expect( lightbox.items[ 0 ]!.type ).toBe( type );
			lightbox.destroy();
			return [ src, hasError ];
		};
		const full = ( address: string ) => new URL( address, base ).href;
		expect( show( href ) ).toEqual( [ full( href ), false ] );
		// The attribute comes first, and a bad one does not lead to the link.
		expect( show( href, `data-zenlightbox-src="${ other }"` ) ).toEqual( [
			full( other ),
			false,
		] );
		const [ , hasError ] = show( href, 'data-zenlightbox-src="mailto:a"' );
		expect( hasError ).toBe( true );
	} );

	it( 'have the image inside to fall back on', () => {
		const image = '<img src="t.jpg" alt="T"><img src="u.jpg" alt="U">';
		expect( read( '', image ) ).toEqual( {
			...plain,
			alt: 'T',
			thumb: `${ base }t.jpg`,
		} );
		expect( read( 'data-zenlightbox-alt=""', image ).alt ).toBe( '' );
	} );

	it( 'never give an address that is no page address', () => {
		for ( const address of [
			'javascript:alert(1)',
			'data:image/png;base64,AAAA',
			'blob:https://example.com/1',
		] ) {
			for ( const allowLocalSources of [ false, true ] ) {
				const options = { allowLocalSources };
				const get = ( name: string ) =>
					read(
						`data-zenlightbox-${ name }="${ address }"`,
						'',
						options
					);
				expect( get( 'src' ) ).toEqual( { type: 'image', src: '' } );
				for ( const name of [ 'thumb', 'poster', 'srcset' ] ) {
					expect( get( name ), name ).toEqual( plain );
				}
				expect(
					read( '', `<img src="${ address }">`, options )
				).toEqual( plain );
			}
		}
	} );
} );

describe( 'an element of the page', () => {
	it( 'is never an item because of an attribute', () => {
		const { root, click, lightbox } = bind(
			`<p id="card">Card</p>
			<a id="a" href="#card" data-zenlightbox-type="element"
				data-zenlightbox-element="#card">A</a>
			<a id="b" href="b.jpg" data-zenlightbox-element="#card">B</a>`
		);
		const before = root.innerHTML;
		click( '#a' );
		expect( lightbox.isOpen ).toBe( true );
		expect(
			dialogs()[ 0 ]!.querySelector( '.is-current.is-error' )
		).not.toBeNull();
		expect( lightbox.items.map( ( item ) => 'element' in item ) ).toEqual( [
			false,
			false,
		] );
		expect(
			dialogs()[ 0 ]!.querySelector( '.zenlightbox-element' )
		).toBeNull();
		expect( root.innerHTML ).toBe( before );
	} );

	it( 'may come from a function of the page', () => {
		const { root, click } = bind( LINKS, {
			getItem: ( trigger ) => ( {
				element: trigger.querySelector( 'span' )!,
			} ),
		} );
		const link = root.querySelector( '#a' )!;
		const card = document.createElement( 'span' );
		link.append( card );
		click( '#a' );
		expect(
			dialogs()[ 0 ]!.querySelector( '.zenlightbox-element' )!.firstChild
		).toBe( card );
	} );
} );

describe( '`getItem` and `selector`', () => {
	it( 'read links with other names', () => {
		const { click, files } = bind(
			'<i id="a" data-big="a.jpg"></i><i id="b" data-big="b.jpg"></i>',
			{
				selector: '[data-big]',
				getItem: ( { dataset } ) => ( { src: dataset.big! } ),
			},
			null
		);
		expect( click( '#b' ) ).toBe( true );
		expect( files() ).toEqual( [ 'a.jpg', 'b.jpg' ] );
	} );

	it( 'may leave an element out', () => {
		const { click, files, lightbox } = bind( LINKS, {
			getItem: ( link ) =>
				link.id === 'a' ? null : { src: `${ link.id }.jpg` },
		} );
		expect( click( '#a' ) ).toBe( false );
		expect( click( '#c' ) ).toBe( true );
		expect( files() ).toEqual( [ 'b.jpg', 'c.jpg' ] );
		expect( lightbox.index ).toBe( 1 );
	} );

	it( 'may give a local address from code', () => {
		const src = 'data:image/png;base64,AAAA';
		const { click, lightbox } = bind( LINKS, {
			allowLocalSources: true,
			getItem: () => ( { src } ),
		} );
		click( '#a' );
		expect( lightbox.items ).toMatchObject( [ { src } ] );
	} );

	it( 'may throw: the link opens its file, and others work', () => {
		const other = bind( LINKS );
		const { click } = bind( LINKS, {
			getItem: () => {
				throw new Error( 'No' );
			},
		} );
		expect( click( '#a' ) ).toBe( false );
		expect( logged ).toHaveBeenCalledOnce();
		expect( other.click( '#a' ) ).toBe( true );
	} );

	it( 'fall back when they are wrong', () => {
		const { click } = bind( LINKS, {
			selector: 'a[',
			getItem: 5,
			unique: 'no',
		} as never );
		expect( warned.mock.calls ).toEqual( [
			[
				'ZenLightbox: these options were ignored:',
				'"getItem", "unique", "selector"',
			],
		] );
		expect( click( '#a' ) ).toBe( true );
	} );
} );

describe( 'the binding', () => {
	it( 'has one listener, on the root, and builds nothing', () => {
		const listen = vi.spyOn( EventTarget.prototype, 'addEventListener' );
		const build = vi.spyOn( Document.prototype, 'createElement' );
		const root = document.createElement( 'div' );
		build.mockClear();
		bindings.push( bindGallery( root ) );
		expect( listen.mock.contexts ).toEqual( [ root ] );
		expect( listen.mock.calls[ 0 ]![ 0 ] ).toBe( 'click' );
		expect( build ).not.toHaveBeenCalled();
		listen.mockRestore();
		build.mockRestore();
	} );

	it( 'ends with destroy()', () => {
		const { binding, click, lightbox } = bind( LINKS );
		const ended = vi.fn();
		lightbox.on( 'destroy', ended );
		click( '#a' );
		binding.destroy();
		binding.destroy();
		expect( dialogs() ).toEqual( [] );
		expect( ended ).toHaveBeenCalledOnce();
		expect( click( '#a' ) ).toBe( false );
	} );

	it( 'runs the modules and leaves nothing behind', async () => {
		const leaks = watchLeaks();
		const { module, log } = createProbe( 'probe' );
		const { binding, click } = bind( LINKS, {
			modules: [ module ],
			probe: true,
		} as BindOptions );
		click( '#a' );
		expect( log ).toContain( '+probe' );
		binding.destroy();
		expect( log ).toContain( '-probe' );
		// The stand-in for the dialog and jsdom itself use short timers.
		await new Promise( ( done ) => setTimeout( done, 50 ) );
		leaks.check();
		leaks.restore();
	} );

	it( 'does nothing with what is no element', () => {
		for ( const root of [ null, undefined, 'a', document, {} ] ) {
			const binding = bindGallery( root as never, null as never );
			expect( binding.lightbox.isOpen ).toBe( false );
			binding.destroy();
		}
		expect( logged ).not.toHaveBeenCalled();
		expect( warned ).not.toHaveBeenCalled();
	} );

	it( 'works on a form that hides its methods', () => {
		const form = document.createElement( 'form' );
		form.innerHTML = `<input name="querySelectorAll"><input name="contains">
			<input name="hasAttribute"><input name="addEventListener"><a href="a.jpg"></a>`;
		form.setAttribute( 'data-zenlightbox', '' );
		document.body.append( form );
		const binding = bindGallery( form, {
			engine: createFakeEngine().factory,
		} );
		bindings.push( binding );
		( form.lastElementChild as HTMLElement ).click();
		expect( binding.lightbox.isOpen ).toBe( true );
	} );
} );
