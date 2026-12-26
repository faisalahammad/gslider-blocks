/**
 * External dependencies
 */
import { readFileSync } from 'fs';
import { join } from 'path';

/**
 * Internal dependencies
 */
import { parseVideo } from '../embedVideo';
import {
	DEVICES_ATTRIBUTE,
	LABELS_ATTRIBUTE,
	LEGACY_FLAG_ATTRIBUTE,
	LEGACY_GROUP_ATTRIBUTE,
	bindSliderLightbox,
	collectItems,
	embedToItem,
	getLightboxDevices,
	getLightboxLibrary,
	linkToItem,
	readLightboxLabels,
} from '../lightbox';

/** Lightboxes the code under test created. */
let created;

/** What open() of the next lightboxes answers. */
let opens;

// A lightbox that records its calls and can emit an event.
const createFakeLightbox = ( options ) => {
	const listeners = [];
	const lightbox = {
		options,
		on: jest.fn( ( type, handler ) => {
			listeners.push( [ type, handler ] );
		} ),
		setItems: jest.fn(),
		open: jest.fn( () => opens ),
		destroy: jest.fn(),
		// As the library: a listener that throws does not stop the next one.
		emit( type, detail ) {
			listeners
				.filter( ( [ name ] ) => name === type )
				.forEach( ( [ , handler ] ) => {
					try {
						handler( { type, detail } );
					} catch ( error ) {}
				} );
		},
	};
	created.push( lightbox );
	return lightbox;
};

const createFakeLibrary = () => ( {
	createLightbox: jest.fn( createFakeLightbox ),
	swiperEngine: jest.fn( ( options ) => ( { name: 'engine', ...options } ) ),
	isSupported: jest.fn( () => true ),
} );

/** A slider with three linked images, and what its block would pass. */
const createSlider = () => {
	document.body.innerHTML = `
		<button id="outside">Outside</button>
		<div id="wrapper">
			<div class="swiper"><div class="swiper-wrapper">
				${ [ 1, 2, 3 ]
					.map(
						( number ) => `<div class="swiper-slide">
							<a href="#${ number }" ${ LEGACY_GROUP_ATTRIBUTE }="a">
								<img src="${ number }.jpg" alt="">
							</a>
						</div>`
					)
					.join( '' ) }
			</div></div>
			<a id="plain" href="#plain">A link of its own</a>
		</div>
		<a id="stray" href="#stray" ${ LEGACY_GROUP_ATTRIBUTE }="a">Stray</a>`;
	const wrapper = document.getElementById( 'wrapper' );
	const links = [
		...wrapper.querySelectorAll( `[${ LEGACY_GROUP_ATTRIBUTE }]` ),
	];
	const getEntries = jest.fn( () =>
		links.map( ( link, index ) => ( {
			item: { src: `${ index + 1 }.jpg` },
			opener: link,
			slide: index + 10,
		} ) )
	);
	return {
		wrapper,
		links,
		getEntries,
		swiperEl: wrapper.querySelector( '.swiper' ),
	};
};

/**
 * Click an element, with a listener on the element itself that stands for
 * the handler of another script.
 *
 * @param {Element} element Element, such as the image in a link.
 * @param {Object}  [init]  Fields of the click.
 * @return {Object} Whether the click was cancelled and whether it arrived.
 */
const click = ( element, init = {} ) => {
	const target = element.closest( 'a' ) || element;
	const arrives = jest.fn();
	target.addEventListener( 'click', arrives );
	const event = new window.MouseEvent( 'click', {
		bubbles: true,
		cancelable: true,
		...init,
	} );
	element.dispatchEvent( event );
	target.removeEventListener( 'click', arrives );
	return {
		isPrevented: event.defaultPrevented,
		hasArrived: arrives.mock.calls.length === 1,
	};
};

const UNTOUCHED = { isPrevented: false, hasArrived: true };
const TAKEN = { isPrevented: true, hasArrived: false };

/**
 * The wrapper of a slider that a version of the plugin saved.
 *
 * @param {number} generation Which markup, 1 to 3.
 * @return {Element} Wrapper.
 */
const loadSaved = ( generation ) => {
	document.body.innerHTML = readFileSync(
		join( __dirname, `fixtures/lightbox/generation-${ generation }.html` ),
		'utf8'
	);
	return document.body.firstElementChild;
};

const UPLOADS = 'https://example.org/wp-content/uploads/';

beforeEach( () => {
	created = [];
	opens = true;
	window.ZenLightbox = createFakeLibrary();
	window.Swiper = function Swiper() {};
} );

afterEach( () => {
	delete window.ZenLightbox;
	delete window.Swiper;
	document.body.innerHTML = '';
} );

describe( 'getLightboxLibrary', () => {
	it( 'gives the library that is on the page', () => {
		expect( getLightboxLibrary() ).toBe( window.ZenLightbox );
		expect( getLightboxLibrary( window ) ).toBe( window.ZenLightbox );
	} );

	it.each( [
		[ 'no global', () => delete window.ZenLightbox ],
		[
			// An element with this ID is a property of the window too.
			'another global',
			() => ( window.ZenLightbox = document.createElement( 'div' ) ),
		],
		[ 'no factory', () => delete window.ZenLightbox.createLightbox ],
		[ 'no engine', () => delete window.ZenLightbox.swiperEngine ],
		[ 'no support test', () => delete window.ZenLightbox.isSupported ],
		[ 'no Swiper', () => delete window.Swiper ],
		[
			'a browser without support',
			() => window.ZenLightbox.isSupported.mockReturnValue( false ),
		],
		[
			'a support test that throws',
			() =>
				window.ZenLightbox.isSupported.mockImplementation( () => {
					throw new Error( 'no' );
				} ),
		],
	] )( 'gives null with %s', ( _, change ) => {
		change();
		expect( getLightboxLibrary() ).toBeNull();
	} );

	it( 'gives null without a window', () => {
		expect( getLightboxLibrary( null ) ).toBeNull();
	} );
} );

describe( 'readLightboxLabels', () => {
	const read = ( value ) => {
		const wrapper = document.createElement( 'div' );
		if ( value !== undefined ) {
			wrapper.setAttribute( LABELS_ATTRIBUTE, value );
		}
		return readLightboxLabels( wrapper );
	};

	it( 'reads the texts and drops what is no text', () => {
		expect(
			read( '{"close":"বন্ধ","next":1,"retry":null,"error":{"a":"b"}}' )
		).toEqual( { close: 'বন্ধ' } );
	} );

	it.each( [
		undefined,
		'',
		'{"close":',
		'["close"]',
		'"close"',
		'7',
		'null',
	] )( 'gives an empty object for %j', ( value ) => {
		expect( read( value ) ).toEqual( {} );
	} );

	it( 'changes no prototype', () => {
		const labels = read( '{"__proto__":{"next":"bad"},"close":"Close"}' );
		expect( Object.getPrototypeOf( labels ) ).toBe( Object.prototype );
		expect( labels.next ).toBeUndefined();
		expect( labels.close ).toBe( 'Close' );

		read( '{"__proto__":"bad"}' );
		expect( Object.getPrototypeOf( {} ) ).toBe( Object.prototype );
	} );
} );

describe( 'a click the caller leaves alone', () => {
	it.each( [
		[ 'Ctrl', { ctrlKey: true } ],
		[ 'Cmd', { metaKey: true } ],
		[ 'Shift', { shiftKey: true } ],
		[ 'Alt', { altKey: true } ],
		[ 'another button', { button: 1 } ],
	] )( 'with %s', ( _, init ) => {
		const { wrapper, links, getEntries } = createSlider();
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ], init ) ).toEqual( UNTOUCHED );
		expect( created ).toHaveLength( 0 );
	} );

	it( 'on another link, inside or outside', () => {
		const { wrapper, getEntries } = createSlider();
		bindSliderLightbox( wrapper, { getEntries } );
		[ 'plain', 'stray' ].forEach( ( id ) =>
			expect( click( document.getElementById( id ) ) ).toEqual(
				UNTOUCHED
			)
		);
		expect( created ).toHaveLength( 0 );
	} );

	it( 'inside a link that is around the wrapper', () => {
		const { wrapper, getEntries } = createSlider();
		const around = document.getElementById( 'stray' );
		around.append( wrapper );
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( wrapper.querySelector( '.swiper' ) ) ).toEqual(
			UNTOUCHED
		);
		expect( created ).toHaveLength( 0 );
	} );

	it( 'while isEnabled() is false, asked at each click', () => {
		const { wrapper, links, getEntries } = createSlider();
		let isOn = false;
		bindSliderLightbox( wrapper, { getEntries, isEnabled: () => isOn } );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( created ).toHaveLength( 0 );
		isOn = true;
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
	} );

	it( 'without the library, also after a drag', () => {
		const { wrapper, links, getEntries, swiperEl } = createSlider();
		const library = window.ZenLightbox;
		delete window.ZenLightbox;
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );

		swiperEl.swiper = { allowTouchMove: true, allowClick: false };
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( getEntries ).not.toHaveBeenCalled();

		// The script is deferred: it is looked for at each click.
		delete swiperEl.swiper;
		window.ZenLightbox = library;
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
	} );

	it( 'on a link that has no entry', () => {
		const { wrapper, links } = createSlider();
		bindSliderLightbox( wrapper, { getEntries: () => [] } );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( created ).toHaveLength( 0 );
	} );

	it( 'when open() returns false', () => {
		const { wrapper, links, getEntries } = createSlider();
		opens = false;
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( created[ 0 ].open ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'when something throws, and says so in the console', () => {
		const { wrapper, links } = createSlider();
		const error = new Error( 'broken' );
		bindSliderLightbox( wrapper, {
			getEntries() {
				throw error;
			},
		} );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( console ).toHaveErroredWith(
			'Error opening the lightbox:',
			error
		);
	} );
} );

describe( 'a click that ended a drag', () => {
	it( 'opens nothing, no other script either', () => {
		const { wrapper, links, getEntries, swiperEl } = createSlider();
		swiperEl.swiper = { allowTouchMove: true, allowClick: false };
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ].querySelector( 'img' ) ) ).toEqual( TAKEN );
		expect( created ).toHaveLength( 0 );
		expect( getEntries ).not.toHaveBeenCalled();
	} );

	it.each( [
		[ 'cannot be dragged', { allowTouchMove: false, allowClick: false } ],
		[ 'was not dragged', { allowTouchMove: true, allowClick: true } ],
		[ 'has not started', undefined ],
	] )( 'is not one in a slider that %s', ( _, swiper ) => {
		const { wrapper, links, getEntries, swiperEl } = createSlider();
		swiperEl.swiper = swiper;
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
		expect( created[ 0 ].open ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'looks at the slider the link is in, not at one around it', () => {
		const { wrapper, links, getEntries, swiperEl } = createSlider();
		const outer = document.createElement( 'div' );
		outer.className = 'swiper';
		outer.swiper = { allowTouchMove: true, allowClick: false };
		wrapper.prepend( outer );
		outer.append( swiperEl );
		swiperEl.swiper = { allowTouchMove: true, allowClick: true };
		bindSliderLightbox( wrapper, { getEntries } );
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
		expect( created ).toHaveLength( 1 );
	} );
} );

describe( 'opening', () => {
	it( 'keeps the lightbox and reads the entries at each click', () => {
		const { wrapper, links, getEntries } = createSlider();
		bindSliderLightbox( wrapper, { getEntries } );
		expect( getEntries ).not.toHaveBeenCalled();

		expect( click( links[ 1 ].querySelector( 'img' ) ) ).toEqual( TAKEN );
		expect( click( links[ 2 ] ) ).toEqual( TAKEN );

		expect( created ).toHaveLength( 1 );
		expect( getEntries.mock.calls ).toEqual( [
			[ wrapper, links[ 1 ] ],
			[ wrapper, links[ 2 ] ],
		] );
		const [ { setItems, open } ] = created;
		expect( setItems ).toHaveBeenCalledTimes( 2 );
		expect( setItems ).toHaveBeenLastCalledWith( [
			{ src: '1.jpg' },
			{ src: '2.jpg' },
			{ src: '3.jpg' },
		] );
		expect( open.mock.calls ).toEqual( [
			[ 1, { opener: links[ 1 ] } ],
			[ 2, { opener: links[ 2 ] } ],
		] );
		expect( setItems.mock.invocationCallOrder[ 0 ] ).toBeLessThan(
			open.mock.invocationCallOrder[ 0 ]
		);
	} );

	it( 'passes the options, but keeps three of its own', () => {
		const { wrapper, links, getEntries } = createSlider();
		wrapper.setAttribute( LABELS_ATTRIBUTE, '{"close":"Fermer"}' );
		bindSliderLightbox( wrapper, {
			getEntries,
			options: {
				loop: true,
				engine: null,
				labels: { close: 'x' },
				returnFocus: 'opener',
			},
		} );
		click( links[ 0 ] );
		expect( created[ 0 ].options ).toEqual( {
			loop: true,
			engine: { name: 'engine', Swiper: window.Swiper },
			labels: { close: 'Fermer' },
			returnFocus: 'current',
		} );
	} );

	it( 'runs on the Swiper of the binding, not on a later one', () => {
		const { Swiper } = window;
		const { wrapper, links, getEntries } = createSlider();
		bindSliderLightbox( wrapper, { getEntries } );
		window.Swiper = function Swiper5() {};
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
		expect( created[ 0 ].options.engine.Swiper ).toBe( Swiper );
	} );

	it( 'opens when a later script took Swiper away', () => {
		const { Swiper } = window;
		const { wrapper, links, getEntries } = createSlider();
		bindSliderLightbox( wrapper, { getEntries } );
		delete window.Swiper;
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
		expect( created[ 0 ].options.engine.Swiper ).toBe( Swiper );
	} );

	it( 'takes a Swiper that comes after the binding, and keeps it', () => {
		const { Swiper } = window;
		delete window.Swiper;
		const { wrapper, links, getEntries } = createSlider();
		const settings = { getEntries, options: { loop: false } };
		bindSliderLightbox( wrapper, settings );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );

		window.Swiper = Swiper;
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );

		// Another option makes a new lightbox.
		window.Swiper = function Swiper5() {};
		settings.options.loop = true;
		click( links[ 0 ] );
		expect( created.at( -1 ).options.engine.Swiper ).toBe( Swiper );
	} );

	it( 'opens from the links of another selector', () => {
		const { wrapper } = createSlider();
		const link = document.getElementById( 'plain' );
		bindSliderLightbox( wrapper, {
			linkSelector: '#plain',
			getEntries: () => [ { item: {}, opener: link, slide: 0 } ],
		} );
		expect( click( link ) ).toEqual( TAKEN );
	} );

	it( 'opens the first of several items of one link', () => {
		const { wrapper, links } = createSlider();
		bindSliderLightbox( wrapper, {
			getEntries: ( _, link ) =>
				[ 'a.jpg', 'b.jpg' ].map( ( src ) => ( {
					item: { src },
					opener: link,
					slide: 2,
				} ) ),
		} );
		expect( click( links[ 2 ] ) ).toEqual( TAKEN );
		expect( created[ 0 ].open ).toHaveBeenCalledWith( 0, {
			opener: links[ 2 ],
		} );
	} );

	it( 'tries again after a lightbox that could not be made', () => {
		const { wrapper, links, getEntries } = createSlider();
		let speed = 1;
		bindSliderLightbox( wrapper, {
			getEntries,
			options: () => ( { speed } ),
		} );
		click( links[ 0 ] );
		speed = 2;
		window.ZenLightbox.createLightbox.mockImplementationOnce( () => {
			throw new Error( 'broken' );
		} );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
		expect( console ).toHaveErrored();
		speed = 1;
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
		expect( created ).toHaveLength( 2 );
		expect( created[ 1 ].open ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'makes a new lightbox only when an option changed', () => {
		const { wrapper, links, getEntries } = createSlider();
		const values = [
			{ loop: true, speed: NaN },
			{ speed: NaN, loop: true, labels: {} },
			{ loop: false, speed: NaN },
			{ loop: false },
			undefined,
		];
		const options = jest.fn(
			() => values[ options.mock.calls.length - 1 ]
		);
		bindSliderLightbox( wrapper, { getEntries, options } );

		click( links[ 0 ] );
		click( links[ 1 ] );
		expect( created ).toHaveLength( 1 );
		expect( options.mock.calls ).toEqual( [
			[ { wrapper, link: links[ 0 ] } ],
			[ { wrapper, link: links[ 1 ] } ],
		] );

		click( links[ 0 ] );
		expect( created ).toHaveLength( 2 );
		expect( created[ 0 ].destroy ).toHaveBeenCalledTimes( 1 );
		expect( created[ 1 ].options.loop ).toBe( false );
		expect( created[ 1 ].open ).toHaveBeenCalledTimes( 1 );

		click( links[ 0 ] );
		expect( created ).toHaveLength( 3 );
		click( links[ 0 ] );
		expect( created ).toHaveLength( 4 );
		expect( created[ 3 ].destroy ).not.toHaveBeenCalled();
	} );
} );

describe( 'while it is open', () => {
	// A bound slider whose second link was clicked.
	const openSecond = ( settings ) => {
		const slider = createSlider();
		const bound = bindSliderLightbox( slider.wrapper, {
			getEntries: slider.getEntries,
			...settings,
		} );
		click( slider.links[ 1 ] );
		return { ...slider, bound, lightbox: created[ 0 ] };
	};

	// A motion control that writes down what happens.
	const createMotion = ( log, { moves = true, holds = true } = {} ) => ( {
		hasMotion: () => moves,
		hold: ( reason ) => {
			log.push( `hold ${ reason }` );
			return holds;
		},
		release: ( reason ) => log.push( `release ${ reason }` ),
	} );

	it( 'tells the block which slide is shown', () => {
		const onOpen = jest.fn();
		const onChange = jest.fn();
		const onBeforeClose = jest.fn();
		const onClose = jest.fn();
		const { links, lightbox } = openSecond( {
			onOpen,
			onChange,
			onBeforeClose,
			onClose,
		} );
		lightbox.emit( 'open', { index: 1 } );
		lightbox.emit( 'change', { index: 2 } );
		lightbox.emit( 'beforeclose', { index: 2 } );
		expect( onClose ).not.toHaveBeenCalled();
		lightbox.emit( 'close', { index: 2 } );
		const last = { index: 2, slide: 12, opener: links[ 2 ] };
		expect( onOpen.mock.calls ).toEqual( [
			[ { index: 1, slide: 11, opener: links[ 1 ] } ],
		] );
		expect( onChange.mock.calls ).toEqual( [ [ last ] ] );
		expect( onBeforeClose.mock.calls ).toEqual( [ [ last ] ] );
		expect( onClose.mock.calls ).toEqual( [ [ last ] ] );
	} );

	it( 'holds the motion after onOpen and releases it at close', () => {
		const log = [];
		const { lightbox } = openSecond( {
			motion: createMotion( log ),
			onOpen: () => log.push( 'onOpen' ),
			onClose: () => log.push( 'onClose' ),
		} );
		expect( log ).toEqual( [] );
		lightbox.emit( 'open', { index: 1 } );
		lightbox.emit( 'close', { index: 1 } );
		expect( log ).toEqual( [
			'onOpen',
			'hold lightbox',
			'onClose',
			'release lightbox',
		] );
	} );

	it( 'holds and releases also when a callback throws', () => {
		const log = [];
		const fail = () => {
			throw new Error( 'broken' );
		};
		const { lightbox } = openSecond( {
			motion: createMotion( log ),
			onOpen: fail,
			onClose: fail,
		} );
		lightbox.emit( 'open', { index: 1 } );
		lightbox.emit( 'close', { index: 1 } );
		expect( log ).toEqual( [ 'hold lightbox', 'release lightbox' ] );
	} );

	it( 'never starts a slider that stood still', () => {
		const log = [];
		const { lightbox, bound } = openSecond( {
			motion: createMotion( log, { moves: false } ),
		} );
		lightbox.emit( 'open', { index: 1 } );
		lightbox.emit( 'close', { index: 1 } );
		bound.destroy();
		expect( log ).toEqual( [] );
	} );

	it( 'releases no hold it did not get', () => {
		const log = [];
		const { lightbox } = openSecond( {
			motion: createMotion( log, { holds: false } ),
		} );
		lightbox.emit( 'open', { index: 1 } );
		lightbox.emit( 'close', { index: 1 } );
		expect( log ).toEqual( [ 'hold lightbox' ] );
	} );

	it( 'gives focus to the clicked link when none is in the slider', () => {
		const { links, lightbox } = openSecond();
		const focus = jest.spyOn( links[ 1 ], 'focus' );
		document.getElementById( 'outside' ).focus();
		lightbox.emit( 'close', { index: 2 } );
		expect( document.activeElement ).toBe( links[ 1 ] );
		expect( focus ).toHaveBeenCalledWith( { preventScroll: true } );
	} );

	it( 'leaves focus that is in the slider', () => {
		const { links, lightbox } = openSecond();
		links[ 2 ].focus();
		lightbox.emit( 'close', { index: 2 } );
		expect( document.activeElement ).toBe( links[ 2 ] );
	} );

	it( 'leaves focus where onClose puts it', () => {
		const { lightbox } = openSecond( {
			onClose: () => document.getElementById( 'outside' ).focus(),
		} );
		lightbox.emit( 'close', { index: 1 } );
		expect( document.activeElement.id ).toBe( 'outside' );
	} );

	it( 'ends with destroy(), once', () => {
		const log = [];
		const { wrapper, links, getEntries, lightbox, bound } = openSecond( {
			motion: createMotion( log ),
		} );
		lightbox.emit( 'open', { index: 1 } );
		bound.destroy();
		expect( lightbox.destroy ).toHaveBeenCalledTimes( 1 );
		expect( log ).toEqual( [ 'hold lightbox', 'release lightbox' ] );
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );

		// A second call must not take the wrapper from the next one.
		expect( bindSliderLightbox( wrapper, { getEntries } ) ).not.toBeNull();
		bound.destroy();
		expect( bindSliderLightbox( wrapper, { getEntries } ) ).toBeNull();
		expect( log ).toHaveLength( 2 );
		expect( click( links[ 0 ] ) ).toEqual( TAKEN );
		expect( created ).toHaveLength( 2 );
	} );
} );

describe( 'binding', () => {
	it( 'binds a wrapper once', () => {
		const { wrapper, links, getEntries } = createSlider();
		expect( bindSliderLightbox( wrapper, { getEntries } ) ).toEqual( {
			destroy: expect.any( Function ),
		} );
		expect( bindSliderLightbox( wrapper, { getEntries } ) ).toBeNull();
		click( links[ 0 ] );
		expect( getEntries ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'binds no wrapper with the flag of the earlier lightbox', () => {
		const { wrapper, links, getEntries } = createSlider();
		wrapper.setAttribute( LEGACY_FLAG_ATTRIBUTE, '' );
		expect( bindSliderLightbox( wrapper, { getEntries } ) ).toBeNull();
		expect( click( links[ 0 ] ) ).toEqual( UNTOUCHED );
	} );

	it( 'opens the links of the slider without getEntries', () => {
		const wrapper = loadSaved( 1 );
		const links = [ ...wrapper.querySelectorAll( 'a' ) ];
		bindSliderLightbox( wrapper );
		expect( click( links[ 1 ].querySelector( 'img' ) ) ).toEqual( TAKEN );
		const [ { setItems, open } ] = created;
		expect(
			setItems.mock.calls[ 0 ][ 0 ].map( ( { src } ) => src )
		).toEqual( links.map( ( { href } ) => href ) );
		expect( open ).toHaveBeenCalledWith( 1, { opener: links[ 1 ] } );
	} );

	it( 'takes the links of its selector without getEntries', () => {
		const wrapper = loadSaved( 1 );
		const link = wrapper.querySelectorAll( 'a' )[ 2 ];
		link.id = 'only';
		bindSliderLightbox( wrapper, { linkSelector: '#only' } );
		expect( click( link ) ).toEqual( TAKEN );
		expect( created[ 0 ].setItems.mock.calls[ 0 ][ 0 ] ).toHaveLength( 1 );
	} );

	it( 'changes nothing in the markup', () => {
		const { wrapper, links, getEntries } = createSlider();
		const before = document.body.innerHTML;
		bindSliderLightbox( wrapper, { getEntries } );
		click( links[ 0 ] );
		expect( document.body.innerHTML ).toBe( before );
	} );
} );

describe( 'getLightboxDevices', () => {
	const ALL = [ 'Desktop', 'Tablet', 'Mobile' ];

	it.each( [
		[ 1, ALL ],
		[ 2, [ 'Desktop' ] ],
		[ 3, ALL ],
	] )( 'reads the markup of generation %i', ( generation, devices ) => {
		expect( getLightboxDevices( loadSaved( generation ) ) ).toEqual(
			devices
		);
	} );

	it.each( [
		[ '', ALL ],
		[ ' ', ALL ],
		[ 'Mobile  Watch desktop Tablet Mobile', [ 'Tablet', 'Mobile' ] ],
		[ 'Watch', [] ],
	] )( 'reads %j', ( value, devices ) => {
		const wrapper = document.createElement( 'div' );
		wrapper.setAttribute( DEVICES_ATTRIBUTE, value );
		expect( getLightboxDevices( wrapper ) ).toEqual( devices );
	} );
} );

/**
 * An element from its markup.
 *
 * @param {string} html Markup.
 * @return {Element} Element.
 */
const make = ( html ) => {
	document.body.innerHTML = html;
	return document.body.firstElementChild;
};

describe( 'linkToItem', () => {
	it( 'reads every field', () => {
		const link = make(
			'<a href="/big.jpg?a=1&amp;b=2" data-caption="A &lt;b&gt;"><img src="/small.jpg" alt="Sea"></a>'
		);
		const image = link.querySelector( 'img' );
		expect( linkToItem( link ) ).toEqual( {
			type: 'image',
			// As saved: the library checks and completes it.
			src: '/big.jpg?a=1&b=2',
			alt: 'Sea',
			caption: 'A <b>',
			thumb: image.src,
			opener: link,
		} );

		// The file the browser took from srcset.
		Object.defineProperty( image, 'currentSrc', { value: '/300.jpg' } );
		expect( linkToItem( link ).thumb ).toBe( '/300.jpg' );
	} );

	it.each( [ 'data-src', 'data-lazy-src' ] )(
		'reads the thumbnail from %s behind a placeholder',
		( name ) => {
			const pixel = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
			const link = make(
				`<a href="/big.jpg"><img src="${ pixel }" ${ name }="/300.jpg" alt="" /></a>`
			);
			Object.defineProperty( link.firstChild, 'currentSrc', {
				value: pixel,
			} );
			expect( linkToItem( link ).thumb ).toBe( '/300.jpg' );
		}
	);

	it( 'leaves the caption out when told to, or when it is empty', () => {
		const link = make( '<a href="a.jpg" data-caption="Text"></a>' );
		expect( linkToItem( link, { caption: false } ).caption ).toBe(
			undefined
		);
		link.setAttribute( 'data-caption', '' );
		expect( linkToItem( link ).caption ).toBe( undefined );
	} );

	it( 'reads a link without an image, and one with an empty alt', () => {
		const link = make( '<a href="a.jpg">Text</a>' );
		expect( linkToItem( link ) ).toEqual( {
			type: 'image',
			src: 'a.jpg',
			opener: link,
		} );
		expect(
			linkToItem( make( '<a href="a.jpg"><img src="a.jpg" alt=""></a>' ) )
				.alt
		).toBe( '' );
	} );

	it.each( [
		[ '<a></a>', false ],
		[ '<a href=""></a>', false ],
		[ '<a href="a.jpg" data-type="image"></a>', true ],
		[ '<a href="a.jpg" data-type=""></a>', true ],
		[ '<a href="a.mp4" data-type="video"></a>', false ],
	] )( '%s is an item: %s', ( html, isItem ) => {
		expect( linkToItem( make( html ) ) !== null ).toBe( isItem );
	} );
} );

describe( 'embedToItem', () => {
	const makeBox = ( type, id, poster = '' ) =>
		make(
			`<div class="gslider-embed-video" data-embed-type="${ type }" data-embed-id="${ id }">${ poster }<button class="gslider-embed-video-play"></button></div>`
		);

	it.each( [
		[
			'youtube',
			'dQw4w9WgXcQ',
			{ type: 'youtube', videoId: 'dQw4w9WgXcQ' },
		],
		[ 'vimeo', '76979871', { type: 'vimeo', videoId: '76979871' } ],
		[
			'vimeo',
			'76979871/a1b2c3d4e5',
			{ type: 'vimeo', videoId: '76979871', videoHash: 'a1b2c3d4e5' },
		],
		[
			'file',
			`${ UPLOADS }a.mp4`,
			{ type: 'video', src: `${ UPLOADS }a.mp4` },
		],
	] )( 'reads %s %s', ( type, id, expected ) => {
		const box = makeBox( type, id );
		expect( embedToItem( box ) ).toEqual( {
			...expected,
			opener: box.querySelector( 'button' ),
		} );
	} );

	it( 'reads the poster', () => {
		const item = embedToItem(
			makeBox(
				'youtube',
				'dQw4w9WgXcQ',
				'<img class="gslider-embed-video-poster" src="/p.jpg" alt="A talk">'
			)
		);
		expect( item ).toMatchObject( { poster: '/p.jpg', alt: 'A talk' } );
	} );

	it( 'takes the poster the browser shows as the thumbnail', () => {
		const box = makeBox(
			'vimeo',
			'76979871',
			'<img class="gslider-embed-video-poster" src="/p.jpg" alt="">'
		);
		const poster = box.querySelector( 'img' );
		expect( embedToItem( box ).thumb ).toBe( '/p.jpg' );

		Object.defineProperty( poster, 'currentSrc', {
			value: 'https://a.test/p-300.jpg',
		} );
		expect( embedToItem( box ) ).toMatchObject( {
			poster: '/p.jpg',
			thumb: 'https://a.test/p-300.jpg',
		} );
	} );

	it.each( [ '', '<img class="gslider-embed-video-poster" src="" alt="">' ] )(
		'has no thumbnail without the address of a poster: %j',
		( poster ) => {
			const item = embedToItem(
				makeBox( 'youtube', 'dQw4w9WgXcQ', poster )
			);
			expect( item.thumb ).toBeUndefined();
		}
	);

	it.each( [
		[ 'data-src="/p.jpg"', '/p.jpg' ],
		[ 'data-lazy-src="https://a.test/p.jpg"', 'https://a.test/p.jpg' ],
		[ 'data-src="javascript:alert(1)"', undefined ],
		[
			'data-src="data:image/gif;base64,R0lGOD" data-src2="/p.jpg"',
			undefined,
		],
		[ '', undefined ],
	] )( 'looks behind a placeholder: %s', ( attributes, poster ) => {
		const item = embedToItem(
			makeBox(
				'youtube',
				'dQw4w9WgXcQ',
				`<img class="gslider-embed-video-poster" src="data:image/gif;base64,R0lGOD" ${ attributes } alt="">`
			)
		);
		expect( item.poster ).toBe( poster );
		expect( item.thumb ).toBe( poster );
	} );

	it.each( [
		[ 'other', '1' ],
		[ 'constructor', '1' ],
		[ '', '1' ],
		[ 'youtube', '' ],
		[ 'vimeo', '' ],
		[ 'file', '' ],
	] )( 'gives null for %j with %j', ( type, id ) => {
		expect( embedToItem( makeBox( type, id ) ) ).toBeNull();
	} );
} );

describe( 'collectItems', () => {
	const linkSelector = `a[${ LEGACY_GROUP_ATTRIBUTE }]`;
	const embedSelector = '.gslider-embed-video';

	const read = ( entries ) =>
		entries.map( ( { item, slide } ) => [
			slide,
			item.type,
			item.src ?? item.videoId,
			item.caption,
		] );

	it( 'reads generation 1', () => {
		const wrapper = loadSaved( 1 );
		const entries = collectItems( wrapper, { linkSelector } );
		expect( read( entries ) ).toEqual( [
			[ 0, 'image', `${ UPLOADS }1.jpg`, 'Caption 1' ],
			[ 1, 'image', `${ UPLOADS }2.jpg`, 'Caption 2' ],
			[ 2, 'image', `${ UPLOADS }3.jpg`, undefined ],
		] );
		expect( entries.map( ( { opener } ) => opener ) ).toEqual( [
			...wrapper.querySelectorAll( 'a' ),
		] );
		expect( entries[ 1 ].item.alt ).toBe( 'image 2' );
	} );

	it( 'reads generation 2, and asks once per link for its caption', () => {
		const wrapper = loadSaved( 2 );
		const links = [ ...wrapper.querySelectorAll( 'a' ) ];
		const showCaption = jest.fn( ( link ) => link === links[ 1 ] );
		expect(
			read( collectItems( wrapper, { linkSelector, showCaption } ) )
		).toEqual( [
			[ 0, 'image', `${ UPLOADS }1.jpg`, undefined ],
			[ 1, 'image', `${ UPLOADS }2.jpg`, 'Caption 2' ],
			[ 2, 'image', `${ UPLOADS }3.jpg`, undefined ],
		] );
		expect( showCaption.mock.calls ).toEqual(
			links.map( ( link ) => [ link ] )
		);
	} );

	it( 'reads generation 3, with its video boxes and without', () => {
		const wrapper = loadSaved( 3 );
		const entries = collectItems( wrapper, {
			linkSelector,
			embedSelector,
		} );
		expect( read( entries ) ).toEqual( [
			[ 0, 'youtube', 'dQw4w9WgXcQ', undefined ],
			[ 1, 'vimeo', '76979871', undefined ],
			[ 2, 'image', `${ UPLOADS }3.jpg`, 'Caption 3 & more' ],
		] );
		expect( entries[ 1 ].item ).toEqual( {
			type: 'vimeo',
			videoId: '76979871',
			videoHash: 'a1b2c3d4e5',
			poster: `${ UPLOADS }2.jpg`,
			alt: 'video 2',
			thumb: `${ UPLOADS }2.jpg`,
			opener: wrapper.querySelectorAll( 'button' )[ 1 ],
		} );
		expect( entries[ 1 ].opener ).toBe( entries[ 1 ].item.opener );
		expect( read( collectItems( wrapper, { linkSelector } ) ) ).toEqual( [
			[ 2, 'image', `${ UPLOADS }3.jpg`, 'Caption 3 & more' ],
		] );
	} );

	it( 'follows the order of a loop when every slide has its number', () => {
		const wrapper = loadSaved( 1 );
		const slides = [ ...wrapper.querySelectorAll( '.swiper-slide' ) ];
		slides.forEach( ( slide, index ) =>
			slide.setAttribute( 'data-swiper-slide-index', index )
		);
		slides[ 0 ].before( slides[ 2 ] );
		const order = () =>
			collectItems( wrapper, { linkSelector } ).map(
				( { slide, item } ) => [ slide, item.alt ]
			);
		expect( order() ).toEqual( [
			[ 0, 'Photo 1' ],
			[ 1, 'image 2' ],
			[ 2, 'Photo 3' ],
		] );

		slides[ 1 ].removeAttribute( 'data-swiper-slide-index' );
		expect( order() ).toEqual( [
			[ 0, 'Photo 3' ],
			[ 1, 'Photo 1' ],
			[ 2, 'image 2' ],
		] );
	} );

	it( 'sorts by number, not by text, and keeps the order in a slide', () => {
		const wrapper = make(
			`<div><div class="swiper-wrapper">${ [ 10, 9 ]
				.map(
					( index ) =>
						`<div class="swiper-slide" data-swiper-slide-index="${ index }"><a href="${ index }a"></a><a href="${ index }b"></a></div>`
				)
				.join( '' ) }</div></div>`
		);
		expect(
			collectItems( wrapper, { linkSelector: 'a' } ).map(
				( { item, slide } ) => [ item.src, slide ]
			)
		).toEqual( [
			[ '9a', 9 ],
			[ '9b', 9 ],
			[ '10a', 10 ],
			[ '10b', 10 ],
		] );
	} );

	it( 'leaves out a nested slider, what is skipped and what is no item', () => {
		const wrapper = make( `<div>
			<div class="swiper-wrapper">
				<div class="swiper-slide"><a href="own"></a></div>
				<div class="swiper-slide">
					<div class="swiper-wrapper"><div class="swiper-slide"><a href="nested"></a></div></div>
				</div>
				<div class="swiper-slide skip"><a href="skipped"></a></div>
				<div class="swiper-slide"><a></a><a href="last"></a></div>
				<a href="no-slide"></a>
			</div>
			<a href="outside"></a>
		</div>` );
		expect(
			collectItems( wrapper, {
				linkSelector: 'a',
				skipSelector: '.skip',
			} ).map( ( { item, slide } ) => [ item.src, slide ] )
		).toEqual( [
			[ 'own', 0 ],
			[ 'last', 3 ],
		] );
	} );

	it( 'gives an empty list without a slider', () => {
		expect(
			collectItems( make( '<div><a href="a"></a></div>' ), {
				linkSelector: 'a',
			} )
		).toEqual( [] );
	} );
} );

/*
 * The editor saves the ID of a video as parseVideo() reads it, and the library
 * has its own reader. A change on either side fails here.
 */
describe( 'the two readers of video addresses', () => {
	require( '../../../assets/js/zenlightbox.min.js' );
	const { parseVideoUrl } = window.ZenLightbox;
	delete window.ZenLightbox;

	const ID = 'dQw4w9WgXcQ';
	const YOUTUBE = `youtube ${ ID }`;

	const readBoth = ( address ) => {
		const saved = parseVideo( address );
		const video = parseVideoUrl( address );
		return [
			saved && `${ saved.type } ${ saved.id }`,
			video &&
				`${ video.provider } ${ video.id }${
					video.hash ? `/${ video.hash }` : ''
				}`,
		];
	};

	it.each( [
		[ `https://www.youtube.com/watch?v=${ ID }&t=42`, YOUTUBE ],
		[ `https://youtube.com/watch?feature=share&v=${ ID }`, YOUTUBE ],
		[ `https://m.youtube.com/watch?v=${ ID }`, YOUTUBE ],
		[ `https://music.youtube.com/watch?v=${ ID }`, YOUTUBE ],
		[ `https://youtu.be/${ ID }?si=abc`, YOUTUBE ],
		[ `https://youtu.be:443/${ ID }`, YOUTUBE ],
		[ `https://www.youtube.com/shorts/${ ID }`, YOUTUBE ],
		[ `https://www.youtube.com/embed/${ ID }`, YOUTUBE ],
		[ `https://www.youtube.com/v/${ ID }`, YOUTUBE ],
		[ `https://www.youtube-nocookie.com/embed/${ ID }`, YOUTUBE ],
		[ `  https://www.youtube.com/live/${ ID }  `, YOUTUBE ],
		[ `http://www.youtube.com/watch?v=${ ID }`, YOUTUBE ],
		[ 'https://vimeo.com/76979871', 'vimeo 76979871' ],
		[ 'https://www.vimeo.com/76979871', 'vimeo 76979871' ],
		[ 'https://vimeo.com/76979871/likes', 'vimeo 76979871' ],
		[
			'https://vimeo.com/76979871/a1b2c3d4e5',
			'vimeo 76979871/a1b2c3d4e5',
		],
		[
			'https://player.vimeo.com/video/76979871?h=a1b2c3&badge=0',
			'vimeo 76979871/a1b2c3',
		],
		[ 'https://vimeo.com/channels/staffpicks/76979871', 'vimeo 76979871' ],
		[ 'https://vimeo.com/groups/name/videos/76979871', 'vimeo 76979871' ],
		[ 'https://vimeo.com/ondemand/film/76979871', 'vimeo 76979871' ],
		[ 'https://vimeo.com/manage/videos/76979871', 'vimeo 76979871' ],
		[ 'https://vimeo.com/channels/staffpicks', null ],
		[ 'https://vimeo.com/76979871?h=XYZ', null ],
		[ '', null ],
		[ 'not a link', null ],
		[ 'https://example.org/photo.jpg', null ],
		[ `ftp://youtu.be/${ ID }`, null ],
		[ 'https://youtu.be/short', null ],
		[ 'https://www.youtube.com/playlist?list=PL1', null ],
		[ `https://notyoutube.com/watch?v=${ ID }`, null ],
		[ `https://youtube.com.example.org/watch?v=${ ID }`, null ],
		[ `https://example.org/?v=https://youtu.be/${ ID }`, null ],
	] )( 'agree on %s', ( address, expected ) => {
		expect( readBoth( address ) ).toEqual( [ expected, expected ] );
	} );

	it.each( [
		// A video file is an item of its own type in the library.
		[
			'https://example.org/demo.mp4',
			'file https://example.org/demo.mp4',
			null,
		],
		// Hosts: "www." and "m." are dropped here, the library has a list.
		[ `https://m.youtu.be/${ ID }`, YOUTUBE, null ],
		[ `https://www.youtu.be/${ ID }`, YOUTUBE, null ],
		[ `https://www.music.youtube.com/watch?v=${ ID }`, YOUTUBE, null ],
		[ `https://m.youtube-nocookie.com/embed/${ ID }`, YOUTUBE, null ],
		[ 'https://m.vimeo.com/76979871', 'vimeo 76979871', null ],
		[
			'https://www.player.vimeo.com/video/76979871',
			'vimeo 76979871',
			null,
		],
		// A user name, a password, a port, more than 2,048 characters.
		[ `https://user@youtu.be/${ ID }`, YOUTUBE, null ],
		[ `https://user:pass@youtu.be/${ ID }`, YOUTUBE, null ],
		[ `https://youtu.be:8443/${ ID }`, YOUTUBE, null ],
		[ `https://youtu.be/${ ID }?a=${ 'x'.repeat( 2048 ) }`, YOUTUBE, null ],
		// Lengths of a Vimeo ID and of its hash.
		[ 'https://vimeo.com/1234567890123', 'vimeo 1234567890123', null ],
		[
			'https://vimeo.com/76979871/abc',
			'vimeo 76979871/abc',
			'vimeo 76979871',
		],
		[
			'https://vimeo.com/76979871/12345678901234567',
			'vimeo 76979871/12345678901234567',
			'vimeo 76979871',
		],
		[ 'https://vimeo.com/76979871?h=abc', 'vimeo 76979871/abc', null ],
		// The first number of a Vimeo path is taken here, whatever it is.
		[
			'https://vimeo.com/showcase/123/video/76979871',
			'vimeo 123',
			'vimeo 76979871',
		],
		[ 'https://vimeo.com/showcase/123', 'vimeo 123', null ],
		[ 'https://vimeo.com/album/123', 'vimeo 123', null ],
		[
			'https://vimeo.com/channels/123/76979871',
			'vimeo 123/76979871',
			'vimeo 76979871',
		],
		// Paths the library does not know.
		[ 'https://vimeo.com/user123/76979871', 'vimeo 76979871', null ],
		[ 'https://vimeo.com/event/76979871', 'vimeo 76979871', null ],
		[ `https://www.youtube.com/watch/x?v=${ ID }`, YOUTUBE, null ],
		// Two words with the length of a YouTube ID.
		[
			'https://www.youtube.com/embed/videoseries?list=PL1',
			'youtube videoseries',
			null,
		],
		[
			'https://www.youtube.com/embed/live_stream?channel=x',
			'youtube live_stream',
			null,
		],
	] )( 'differ on %s', ( address, saved, video ) => {
		expect( readBoth( address ) ).toEqual( [ saved, video ] );
	} );
} );
