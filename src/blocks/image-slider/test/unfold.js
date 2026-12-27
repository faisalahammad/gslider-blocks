/**
 * The Unfold layout: its rule, the doors, and what is saved.
 */

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import metadata from '../block.json';
import save from '../save';
import generateImageSliderStyle from '../styling';
import {
	captionColorsToSave,
	doorStates,
	isUnfold,
	unfoldDoorsOf,
	withUnfold,
} from '../unfold';
import {
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const devices = ( Desktop, Tablet = Desktop, Mobile = Tablet ) => ( {
	Desktop,
	Tablet,
	Mobile,
} );
const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);
const pictures = ( count ) =>
	Array.from( { length: count }, ( _, index ) => ( {
		id: index + 1,
		url: `https://example.com/${ index + 1 }.jpg`,
		alt: `Alt ${ index + 1 }`,
		caption: `Name ${ index + 1 }`,
	} ) );
const unfold = {
	...defaults,
	blockId: 'gslider-test',
	carouselMode: 'unfold',
	images: pictures( 5 ),
	showCaption: devices( true ),
};

const OPEN = 500;
const CLOSED = 80;
const GAP = 10;
// What the stylesheet makes of a door, with its gap.
const widthOf = ( { open, shown } ) =>
	open * OPEN + ( shown - open ) * CLOSED + shown * GAP;
const sum = ( values ) => values.reduce( ( all, value ) => all + value, 0 );
const shownAt = ( ...args ) =>
	doorStates( ...args ).flatMap( ( { shown }, index ) =>
		shown > 0 ? [ index ] : []
	);

describe( 'the rule', () => {
	it.each( [
		[ true, 'unfold' ],
		[ false, 'marquee' ],
		[ false, 'carousel' ],
		[ false, undefined ],
	] )( 'is %p for the mode %s', ( expected, carouselMode ) => {
		expect( isUnfold( { carouselMode } ) ).toBe( expected );
	} );

	it( 'leaves every other slider alone', () => {
		const other = { ...unfold, carouselMode: 'carousel' };
		expect( withUnfold( other ) ).toBe( other );
	} );

	it( 'turns off what the layout cannot have', () => {
		const stored = {
			...unfold,
			carouselAutoWidth: devices( true ),
			carouselPerColumn: devices( 3 ),
			carouselRows: devices( 2 ),
			slidesPerStep: devices( 2 ),
			centeredSlides: true,
			centerFewSlides: true,
			carouselEffect: 'cube',
			kenBurnsEffect: 'in',
			freeMode: true,
			carouselDirection: 'vertical',
			showThumbnails: devices( true ),
			imageAspectRatio: devices( '16/9' ),
			infiniteLoop: true,
			rewind: false,
			imageCaptionPosition: 'split',
		};
		expect( withUnfold( stored ) ).toMatchObject( {
			carouselMode: 'unfold',
			carouselAutoWidth: devices( false ),
			carouselPerColumn: devices( 1 ),
			carouselRows: devices( 1 ),
			slidesPerStep: devices( 1 ),
			centeredSlides: false,
			centerFewSlides: false,
			carouselEffect: 'slide',
			kenBurnsEffect: 'none',
			freeMode: false,
			carouselDirection: 'horizontal',
			showThumbnails: devices( false ),
			imageAspectRatio: devices( 'none' ),
			infiniteLoop: false,
			rewind: true,
			imageCaptionPosition: '',
		} );
		expect( stored.carouselEffect ).toBe( 'cube' );
	} );

	it( 'gives the same result when it is applied twice', () => {
		const once = withUnfold( unfold );
		expect( withUnfold( once ) ).toEqual( once );
		// The editor compares settings by identity.
		expect( withUnfold( unfold ).carouselPerColumn ).toBe(
			once.carouselPerColumn
		);
	} );

	it( 'rewinds only when the slider went around or rewound', () => {
		const rewinds = ( infiniteLoop, rewind ) =>
			withUnfold( { ...unfold, infiniteLoop, rewind } ).rewind;
		expect( rewinds( true, false ) ).toBe( true );
		expect( rewinds( false, true ) ).toBe( true );
		expect( rewinds( false, false ) ).toBe( false );
	} );

	it( 'gives a caption from below the image the colors of one on it', () => {
		const below = {
			...unfold,
			imageCaptionPosition: 'below',
			imageCaptionColor: '#1e1e1e',
			imageCaptionNormalBackgroundType: 'classic',
			imageCaptionNormalClassicColor: '#00000000',
		};
		expect( withUnfold( below ).imageCaptionColor ).toBe( '#ffffff' );
		expect(
			withUnfold( { ...below, imageCaptionColor: '#ff0000' } )
				.imageCaptionColor
		).toBe( '#ff0000' );
		expect(
			withUnfold( { ...unfold, imageCaptionPosition: 'hover' } )
				.imageCaptionPosition
		).toBe( 'hover' );
	} );

	it( 'covers the door without an Image Fit, and keeps a chosen one', () => {
		expect( withUnfold( unfold ).imageFit.Desktop ).toBe( 'cover' );
		const imageFit = devices( 'contain', '', '' );
		expect( withUnfold( { ...unfold, imageFit } ).imageFit ).toBe(
			imageFit
		);
	} );
} );

describe( 'the number of doors', () => {
	it.each( [
		[ 6, 6, 20 ],
		[ 6, 2, 2 ],
		[ 6, 1, 1 ],
		[ 1, 2, 20 ],
		[ 99, 8, 20 ],
		[ '4', 4, 20 ],
		[ undefined, 6, 20 ],
	] )( 'for the setting %p is %p with %p pictures', ( value, doors, n ) => {
		expect(
			unfoldDoorsOf( { unfoldDoors: { Desktop: value } }, 'Desktop', n )
		).toBe( doors );
	} );
} );

describe( 'the doors', () => {
	it.each( [
		[ 0, 5, 6, [ 0, 1, 2, 3, 4 ] ],
		[ 4, 5, 6, [ 0, 1, 2, 3, 4 ] ],
		[ 1, 2, 6, [ 0, 1 ] ],
		[ 0, 1, 6, [ 0 ] ],
		[ 0, 20, 5, [ 0, 1, 2, 3, 4 ] ],
		[ 9, 20, 5, [ 7, 8, 9, 10, 11 ] ],
		[ 9, 20, 6, [ 7, 8, 9, 10, 11, 12 ] ],
		[ 19, 20, 5, [ 15, 16, 17, 18, 19 ] ],
	] )(
		'at %p of %p pictures and %p doors are %p',
		( position, count, doors, expected ) => {
			expect( shownAt( position, count, doors ) ).toEqual( expected );
			const states = doorStates( position, count, doors );
			expect( states[ position ] ).toEqual( { open: 1, shown: 1 } );
			expect( sum( states.map( ( { open } ) => open ) ) ).toBe( 1 );
		}
	);

	it( 'share the opening while one is dragged', () => {
		const states = doorStates( 1.4, 5, 5 );
		expect( states.map( ( { open } ) => open ) ).toEqual( [
			0,
			expect.closeTo( 0.6 ),
			expect.closeTo( 0.4 ),
			0,
			0,
		] );
	} );

	it.each( [
		[ 2, 6 ],
		[ 5, 6 ],
		[ 20, 5 ],
		[ 20, 6 ],
		[ 20, 2 ],
	] )( 'of %p pictures always fill the row of %p', ( count, doors ) => {
		const row = ( position ) =>
			sum( doorStates( position, count, doors ).map( widthOf ) );
		for ( let position = 0; position <= count - 1; position += 0.1 ) {
			expect( row( position ) ).toBeCloseTo( row( 0 ) );
		}
	} );

	it( 'stay in the row past its ends', () => {
		expect( doorStates( -0.3, 5, 5 ) ).toEqual( doorStates( 0, 5, 5 ) );
		expect( doorStates( 4.2, 5, 5 ) ).toEqual( doorStates( 4, 5, 5 ) );
		expect( doorStates( NaN, 1, 1 ) ).toEqual( [ { open: 1, shown: 1 } ] );
	} );
} );

describe( 'what is saved', () => {
	beforeAll( () => registerForTest( { metadata, attributes, save } ) );

	const saved = ( settings ) => {
		const element = document.createElement( 'div' );
		element.innerHTML = serializedBlock( metadata.name, {
			...unfold,
			...settings,
		} );
		return element.firstElementChild;
	};

	it( 'is a slider with one column that rewinds, with a class', () => {
		const wrapper = saved( { carouselPerColumn: devices( 3 ) } );
		expect( wrapper.classList ).toContain( 'is-mode-unfold' );
		const settings = JSON.parse( wrapper.dataset.swiperSettings );
		expect( settings ).toMatchObject( {
			effect: 'slide',
			loop: false,
			rewind: true,
		} );
		expect( settings ).not.toHaveProperty( 'virtualTranslate' );
		Object.values( settings.breakpoints ).forEach( ( { slidesPerView } ) =>
			expect( slidesPerView ).toBe( 1 )
		);
	} );

	const namesIn = ( settings ) =>
		[
			...saved( settings ).querySelectorAll(
				'.swiper-slide > .gslider-image-slider-door-name[aria-hidden="true"]'
			),
		].map( ( { textContent } ) => textContent );

	it( 'has a name for each slide with a caption', () => {
		const images = pictures( 3 );
		delete images[ 1 ].caption;
		expect( namesIn( { images } ) ).toEqual( [ 'Name 1', 'Name 3' ] );
		expect( namesIn( { images, showCaption: devices( false ) } ) ).toEqual(
			[]
		);
	} );

	it( 'is nothing new in another mode', () => {
		[ 'carousel', 'marquee' ].forEach( ( carouselMode ) => {
			expect( saved( { carouselMode } ).outerHTML ).not.toMatch(
				/unfold|door/
			);
			expect(
				generateImageSliderStyle( { ...unfold, carouselMode } )
			).not.toContain( 'unfold' );
		} );
	} );

	it( 'has the numbers of each device in the styles', () => {
		const css = generateImageSliderStyle( {
			...unfold,
			images: [
				...pictures( 4 ),
				{ ...pictures( 1 )[ 0 ], hidden: true },
			],
			unfoldDoors: devices( 6, 3, 5 ),
			unfoldClosedSize: devices( 86, 66, 999 ),
			carouselPerColumnGap: devices( 12, 10, 8 ),
			layoutHeight: devices( '560', '', '340' ),
			layoutHeightUnits: devices( 'px' ),
			showCaption: devices( true, true, false ),
			imageBorderRadiusTabletCssStyle: '16px 16px 16px 16px',
		} );
		const [ desktop, tablet, mobile ] = css
			.split( '--gslider-unfold-doors:' )
			.slice( 1 );
		expect( desktop ).toMatch(
			/^ 4; --gslider-unfold-closed: 86px; --gslider-unfold-gap: 12px; --gslider-unfold-height: 560px; --gslider-unfold-names: block;/
		);
		expect( tablet ).toMatch(
			/^ 3; --gslider-unfold-closed: 66px; --gslider-unfold-gap: 10px; --gslider-unfold-height: 560px; --gslider-unfold-names: block; --gslider-unfold-radius: 16px 16px 16px 16px;/
		);
		expect( mobile ).toMatch(
			/^ 4; --gslider-unfold-closed: 160px; --gslider-unfold-gap: 8px; --gslider-unfold-height: 340px; --gslider-unfold-names: none;/
		);
	} );

	it( 'has a height the doors can use', () => {
		const heightWith = ( value, unit ) =>
			generateImageSliderStyle( {
				...unfold,
				layoutHeight: devices( value ),
				layoutHeightUnits: devices( unit ),
			} ).match( /--gslider-unfold-height: ([^;]+);/ )[ 1 ];
		expect( heightWith( '', 'px' ) ).toBe( 'clamp(250px, 50vh, 500px)' );
		expect( heightWith( '50', '%' ) ).toBe( 'clamp(250px, 50vh, 500px)' );
		expect( heightWith( '50', 'vh' ) ).toBe( '50vh' );
	} );
} );

describe( 'a caption color that is picked', () => {
	const below = {
		...unfold,
		imageCaptionPosition: 'below',
		imageCaptionColor: '#1e1e1e',
		imageCaptionNormalClassicColor: '#00000000',
		imageFit: devices( 'cover', '' ),
	};

	it( 'keeps the other one as it is seen', () => {
		const changes = captionColorsToSave( below, {
			imageCaptionNormalClassicColor: '#003366',
		} );
		expect( changes ).toEqual( {
			imageCaptionColor: '#ffffff',
			imageCaptionNormalBackgroundType: 'classic',
			imageCaptionNormalClassicColor: '#003366',
		} );
		expect( withUnfold( { ...below, ...changes } ) ).toMatchObject( {
			imageCaptionColor: '#ffffff',
			imageCaptionNormalClassicColor: '#003366',
		} );
	} );

	it.each( [
		[ 'another setting', below, { imageCaptionBorder: 'solid' } ],
		[
			'colors somebody picked',
			{ ...below, imageCaptionColor: '#ff0000' },
			{ imageCaptionNormalClassicColor: '#003366' },
		],
		[ 'a caption on the image', unfold, { imageCaptionColor: '#ff0000' } ],
		[
			'the standard slider',
			{ ...below, carouselMode: 'carousel' },
			{ imageCaptionColor: '#ff0000' },
		],
	] )( 'brings nothing else with %s', ( _, attributesNow, changes ) => {
		expect( captionColorsToSave( attributesNow, changes ) ).toEqual(
			changes
		);
	} );
} );
