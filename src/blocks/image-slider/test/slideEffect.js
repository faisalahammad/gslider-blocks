/**
 * How the slider starts with the effects that show one slide at a time.
 */

/**
 * External dependencies
 */
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';

/**
 * Internal dependencies
 */
import {
	effectToSave,
	showsSingleSlide,
	withSlideEffect,
} from '../slideEffect';

const EFFECT_OPTIONS = {
	fade: { fadeEffect: { crossFade: true } },
	flip: { flipEffect: { slideShadows: false } },
	cube: { cubeEffect: { shadow: false, slideShadows: false } },
	// Its options are in the saved settings.
	cards: {},
	// Its options are looked up by name, see view.ts.
	creative: {},
	// It runs as Slide, see curtain.ts.
	curtain: {},
	// It runs as Creative, see rise.ts.
	rise: {},
	// It draws itself, see runSlices.ts.
	slices: {},
};
const EFFECTS = Object.keys( EFFECT_OPTIONS );

const allDevices = ( value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

const settingsWith = ( effect, columns = allDevices( 1 ) ) => ( {
	effect,
	breakpoints: {
		0: { slidesPerView: columns.Mobile, spaceBetween: 0, speed: 500 },
		768: { slidesPerView: columns.Tablet, spaceBetween: 20, speed: 600 },
		1025: { slidesPerView: columns.Desktop, spaceBetween: 30, speed: 700 },
	},
	loop: true,
} );

const copyOf = ( value ) => JSON.parse( JSON.stringify( value ) );

/** The settings in every frozen file of the block, old and new. */
const savedSettings = [ 'content', 'content/resaved', 'save' ].flatMap(
	( folder ) => {
		const directory = join( __dirname, 'fixtures', folder );
		return readdirSync( directory )
			.filter( ( file ) => file.endsWith( '.html' ) )
			.map( ( file ) => {
				const page = document.implementation.createHTMLDocument();
				page.body.innerHTML = readFileSync(
					join( directory, file ),
					'utf8'
				);
				const { swiperSettings } = page.querySelector(
					'[data-swiper-settings]'
				).dataset;
				return [
					`${ folder }/${ file }`,
					JSON.parse( swiperSettings ),
				];
			} );
	}
);

describe( 'withSlideEffect', () => {
	it.each( EFFECTS )(
		'shows one slide without a gap for %s with one column',
		( effect ) => {
			const settings = settingsWith( effect );
			const before = copyOf( settings );
			const result = withSlideEffect( settings );

			expect( result ).toEqual( {
				...before,
				...EFFECT_OPTIONS[ effect ],
				breakpoints: {
					0: { slidesPerView: 1, spaceBetween: 0, speed: 500 },
					768: { slidesPerView: 1, spaceBetween: 0, speed: 600 },
					1025: { slidesPerView: 1, spaceBetween: 0, speed: 700 },
				},
			} );
			expect( settings ).toEqual( before );
		}
	);

	it.each(
		EFFECTS.flatMap( ( effect ) =>
			[ 'Desktop', 'Tablet', 'Mobile' ].map( ( device ) => [
				effect,
				device,
			] )
		)
	)( 'slides for %s with two columns on %s', ( effect, device ) => {
		const columns = { ...allDevices( 1 ), [ device ]: 2 };
		const settings = settingsWith( effect, columns );
		expect( withSlideEffect( settings ) ).toEqual( {
			...settings,
			effect: 'slide',
		} );
		expect( showsSingleSlide( effect, columns ) ).toBe( false );
	} );

	it.each(
		EFFECTS.flatMap( ( effect ) =>
			[ 1.2, '1.2', 1.05 ].map( ( count ) => [ effect, count ] )
		)
	)( 'slides for %s with %p columns on phones', ( effect, count ) => {
		const columns = { ...allDevices( 1 ), Mobile: count };
		const settings = settingsWith( effect, columns );
		expect( withSlideEffect( settings ) ).toEqual( {
			...settings,
			effect: 'slide',
		} );
		expect( showsSingleSlide( effect, columns ) ).toBe( false );
	} );

	it.each( EFFECTS )( 'runs %s with columns stored as text', ( effect ) => {
		expect( showsSingleSlide( effect, allDevices( '1' ) ) ).toBe( true );
	} );

	it( 'goes by the columns it is given, as the breakpoints of the editor hold one device', () => {
		const settings = settingsWith( 'fade' );
		expect(
			withSlideEffect( settings, { Desktop: 3, Tablet: 1, Mobile: 1 } )
				.effect
		).toBe( 'slide' );
	} );

	it.each( EFFECTS )( 'does not centre the one slide of %s', ( effect ) => {
		const settings = { ...settingsWith( effect ), centeredSlides: true };
		expect( withSlideEffect( settings ) ).not.toHaveProperty(
			'centeredSlides'
		);
		expect( settings.centeredSlides ).toBe( true );
	} );

	it.each( EFFECTS )( 'centres when %s has to slide', ( effect ) => {
		const settings = {
			...settingsWith( effect, allDevices( 3 ) ),
			centeredSlides: true,
		};
		expect( withSlideEffect( settings ).centeredSlides ).toBe( true );
	} );

	it.each( EFFECTS )( 'takes the step out for %s', ( effect ) => {
		const settings = settingsWith( effect );
		settings.breakpoints[ 0 ].slidesPerGroup = 1;
		expect( withSlideEffect( settings ).breakpoints[ 0 ] ).toEqual( {
			slidesPerView: 1,
			spaceBetween: 0,
			speed: 500,
		} );

		const several = settingsWith( effect, allDevices( 2 ) );
		several.breakpoints[ 0 ].slidesPerGroup = 2;
		expect(
			withSlideEffect( several ).breakpoints[ 0 ].slidesPerGroup
		).toBe( 2 );
	} );

	it( 'keeps the saved shadows of the cards', () => {
		const settings = {
			...settingsWith( 'cards' ),
			cardsEffect: { slideShadows: false },
		};
		expect( withSlideEffect( settings ).cardsEffect ).toEqual( {
			slideShadows: false,
		} );
	} );

	it( 'slides without breakpoints', () => {
		expect( withSlideEffect( { effect: 'fade' } ) ).toEqual( {
			effect: 'slide',
		} );
	} );

	it.each( [ 'slide', 'coverflow', 'other', '', 7, undefined ] )(
		'leaves the effect %s alone',
		( effect ) => {
			const settings = settingsWith( effect, allDevices( 3 ) );
			const before = copyOf( settings );
			expect( withSlideEffect( settings ) ).toBe( settings );
			expect( copyOf( settings ) ).toEqual( before );
		}
	);

	const others = savedSettings.filter(
		( [ , { effect } ] ) =>
			! [
				'fade',
				'cards',
				'creative',
				'curtain',
				'rise',
				'slices',
			].includes( effect )
	);

	it( 'finds saved sliders of both kinds', () => {
		expect( others.length ).toBeGreaterThan( 100 );
		expect( savedSettings.length - others.length ).toBeGreaterThan( 2 );
	} );

	it.each( others )( 'changes nothing for %s', ( file, settings ) => {
		expect( [
			'slide',
			'coverflow',
			'lineup',
			'mosaic',
			'ring',
			'taper',
		] ).toContain( settings.effect );
		expect( withSlideEffect( settings ) ).toBe( settings );
	} );
} );

describe( 'effectToSave', () => {
	it.each( EFFECTS )( 'saves %s as slide with natural width', ( effect ) => {
		expect( effectToSave( effect, true ) ).toBe( 'slide' );
		expect( effectToSave( effect, false ) ).toBe( effect );
	} );

	it( 'keeps the effects that show several slides', () => {
		expect( effectToSave( 'coverflow', true ) ).toBe( 'coverflow' );
	} );
} );
