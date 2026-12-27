/**
 * Arrows outside the slider that are off on some devices only.
 */

/**
 * Internal dependencies
 */
import styling from '../styling';
import { savedCases } from './fixtures/cases';

const { attributes: base } = savedCases.find(
	( { name } ) => name === 'three-images'
);

const on = ( ...devices ) => ( {
	Desktop: devices.includes( 'Desktop' ),
	Tablet: devices.includes( 'Tablet' ),
	Mobile: devices.includes( 'Mobile' ),
} );

const DESKTOP = '(min-width: 1025px)';
const TABLET = '(min-width: 768px) and (max-width: 1024.98px)';
const PHONE = '(max-width: 767.98px)';

/**
 * The part of the CSS for the devices without arrows: the media query and the
 * padding of each. `null` stands for a device that keeps the room.
 *
 * @param {Object} changes Attributes that differ.
 * @return {Array[]} Pairs, in the order of the CSS.
 */
const offRules = ( changes ) =>
	[
		...styling( {
			...base,
			navigationArrowPositionType: 'outside',
			...changes,
		} ).matchAll(
			/@media only screen and ([^{]+) \{ (?:\.[\w-]+\.gslider-image-slider-wrapper\.outside \{ padding: ([^;]+); \} )?\.[\w-]+\.gslider-image-slider-wrapper\.outside > \.gslider-navigation-default-icon-wrapper, \.[\w-]+\.gslider-image-slider-wrapper\.outside > \.gslider-navigation-custom-icon-wrapper \{ display: none !important; \}/g
		),
	].map( ( [ , media, padding = null ] ) => [ media, padding ] );

describe( 'Arrows outside that are off on a device', () => {
	it( 'print nothing where they are on, or inside the slider', () => {
		expect(
			offRules( { showNavigation: on( 'Desktop', 'Tablet', 'Mobile' ) } )
		).toEqual( [] );
		expect(
			offRules( {
				navigationArrowPositionType: 'inside',
				showNavigation: on( 'Desktop' ),
			} )
		).toEqual( [] );
	} );

	it.each( [
		[ 'phones', [ 'Desktop', 'Tablet' ], [ PHONE ] ],
		[ 'tablets', [ 'Desktop', 'Mobile' ], [ TABLET ] ],
		[ 'desktops', [ 'Tablet', 'Mobile' ], [ DESKTOP ] ],
		[ 'every device', [], [ DESKTOP, TABLET, PHONE ] ],
	] )( 'are hidden with their room on %s only', ( _, devices, media ) => {
		expect( offRules( { showNavigation: on( ...devices ) } ) ).toEqual(
			media.map( ( query ) => [ query, '0' ] )
		);
	} );

	it( 'give the padding of the block back, also that of a larger device', () => {
		expect(
			offRules( {
				showNavigation: on(),
				globalPaddingDesktopCssStyle: '10px',
				globalPaddingTabletCssStyle: '5px 6px',
				globalPaddingMobileCssStyle: '',
			} )
		).toEqual( [
			[ DESKTOP, '10px' ],
			[ TABLET, '5px 6px' ],
			[ PHONE, '5px 6px' ],
		] );
	} );

	it.each( [ 'classic', 'filmstrip' ] )(
		'keep the room while the line of the preset %s stands in it',
		( presetStyle ) => {
			const line = {
				showNavigation: on( 'Desktop', 'Tablet' ),
				presetStyle,
				navigationArrowPosition: 'bottom-right',
				paginationType: 'progressbar',
				paginationPositionType: 'outside',
			};
			expect( offRules( line ) ).toEqual( [ [ PHONE, null ] ] );
			for ( const other of [
				{ showPagination: on( 'Desktop', 'Tablet' ) },
				{ presetStyle: '' },
				{ navigationArrowPosition: 'top-right' },
				{ paginationPositionType: 'inside' },
				{ paginationType: 'dynamic' },
			] ) {
				expect( offRules( { ...line, ...other } ) ).toEqual( [
					[ PHONE, '0' ],
				] );
			}
		}
	);

	it.each( [ 'gallery-grid', 'stack' ] )(
		'keep the room while the number of the preset %s stands in it',
		( presetStyle ) => {
			const number = {
				showNavigation: on( 'Desktop', 'Tablet' ),
				presetStyle,
				navigationArrowPosition: 'bottom-right',
				paginationType: 'fraction',
				paginationPositionType: 'outside',
			};
			for ( const same of [
				{},
				{ paginationType: 'bullets' },
				{ navigationArrowPosition: 'bottom-center' },
			] ) {
				expect( offRules( { ...number, ...same } ) ).toEqual( [
					[ PHONE, null ],
				] );
			}
			for ( const other of [
				{ showPagination: on( 'Desktop', 'Tablet' ) },
				{ navigationArrowPosition: 'center' },
				{ paginationPositionType: 'inside' },
				{ paginationType: 'progressbar' },
			] ) {
				expect( offRules( { ...number, ...other } ) ).toEqual( [
					[ PHONE, '0' ],
				] );
			}
		}
	);

	it( 'leave no room beside thumbnails at a side', () => {
		const rooms = [
			...styling( {
				...base,
				navigationArrowPositionType: 'outside',
				navigationArrowPosition: 'center',
				showThumbnails: on( 'Desktop', 'Tablet', 'Mobile' ),
				thumbnailPosition: 'left',
				showNavigation: on( 'Desktop' ),
			} ).matchAll( /--gslider-thumb-room-inline: ([^;]+);/g ),
		].map( ( [ , room ] ) => room );
		expect( rooms[ 0 ] ).not.toBe( '0px' );
		expect( rooms.slice( 1 ) ).toEqual(
			rooms.slice( 1 ).map( () => '0px' )
		);
	} );
} );
