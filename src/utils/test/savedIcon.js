/**
 * WordPress dependencies
 */
import { renderToString } from '@wordpress/element';

/**
 * Internal dependencies
 */
import iconLibrary from '../../../assets/icon-library/font-awesome.json';

jest.mock(
	'@Components/icon-picker/components/icon-picker/controls/renderIcon',
	() =>
		jest.requireActual(
			'../../components/icon-picker/components/icon-picker/controls/renderIcon'
		),
	{ virtual: true }
);
jest.mock(
	'@Components/icon-picker/components/fetchSvgicons',
	() =>
		jest.fn(
			jest.requireActual(
				'../../components/icon-picker/components/fetchSvgicons'
			).default
		),
	{ virtual: true }
);
jest.mock(
	'@Components/icon-picker/components/icon-picker/controls/parseIcon',
	() =>
		jest.requireActual(
			'../../components/icon-picker/components/icon-picker/controls/parseIcon'
		),
	{ virtual: true }
);

const NAME = 'arrow-left';
const small = {
	[ NAME ]: iconLibrary[ NAME ],
	'align-right': iconLibrary[ 'align-right' ],
};
const original = window.XMLHttpRequest;
let requests;

/**
 * Loads the module again, as a newly opened editor does.
 *
 * @param {string|null} response Response of the icon file, or null when it fails.
 * @return {Object} The module and the renderSVG() it stands in for.
 */
const openEditor = ( response ) => {
	requests = [];
	window.XMLHttpRequest = class {
		open( method, url, isAsync ) {
			requests.push( { url, isAsync } );
		}
		send() {
			if ( response === null ) {
				throw new Error( 'NetworkError' );
			}
			this.status = 200;
			this.responseText = response;
		}
	};
	let modules;
	jest.isolateModules( () => {
		modules = {
			...require( '../savedIcon' ),
			renderSVG:
				require( '@Components/icon-picker/components/icon-picker/controls/renderIcon' )
					.default,
			fetchSvgIcons: require( '@Components/icon-picker/components/fetchSvgicons' ),
		};
	} );
	return modules;
};

const html = ( element ) => renderToString( element ?? null );

beforeEach( () => {
	window.localStorage.clear();
	delete window.gsliderSavedIcons;
	window.GSliderBlocksData = { iconsUrl: '/icons.json' };
	window.fetch = jest.fn( () => Promise.reject( new Error( 'offline' ) ) );
} );

afterEach( () => {
	window.XMLHttpRequest = original;
	jest.restoreAllMocks();
} );

describe( 'renderSavedIcon', () => {
	it( 'prints every icon of the library exactly as renderSVG() does', () => {
		jest.spyOn( JSON, 'parse' ).mockReturnValue( iconLibrary );
		window.localStorage.setItem( 'iconData', 'stored' );
		const { default: renderSavedIcon, renderSVG } = openEditor( null );
		const names = Object.keys( iconLibrary );
		expect( names.length ).toBeGreaterThan( 1800 );
		expect(
			names.filter(
				( name ) =>
					html( renderSavedIcon( name ) ) !==
					html( renderSVG( name ) )
			)
		).toEqual( [] );
		expect( html( renderSavedIcon( 'fas fa-arrow-left' ) ) ).toBe(
			html( renderSVG( NAME ) )
		);
		expect( html( renderSavedIcon( 'no-such-icon' ) ) ).toBe( '' );
		expect( requests ).toEqual( [] );
	} );

	it( 'loads the library before it returns, once, and stores it', () => {
		const { default: renderSavedIcon } = openEditor(
			JSON.stringify( small )
		);
		expect( html( renderSavedIcon( NAME ) ) ).toContain( '<path d="M447' );
		renderSavedIcon( NAME );
		expect( requests ).toEqual( [
			{ url: '/icons.json', isAsync: false },
		] );
		expect(
			JSON.parse( window.localStorage.getItem( 'iconData' ) )
		).toEqual( small );
	} );

	it( 'replaces a damaged stored library', () => {
		window.localStorage.setItem( 'iconData', '{bad' );
		const { default: renderSavedIcon } = openEditor(
			JSON.stringify( small )
		);
		expect( html( renderSavedIcon( NAME ) ) ).toContain( '<svg' );
	} );

	it( 'shares one request between the block bundles when the storage is full', () => {
		jest.spyOn(
			Object.getPrototypeOf( window.localStorage ),
			'setItem'
		).mockImplementation( () => {
			throw new Error( 'QuotaExceededError' );
		} );
		const { default: first } = openEditor( JSON.stringify( small ) );
		expect( html( first( NAME ) ) ).toContain( '<svg' );
		expect( html( first( 'align-right' ) ) ).toContain( 'd="M8 2H18' );
		expect( requests ).toHaveLength( 1 );

		const { default: second } = openEditor( JSON.stringify( small ) );
		expect( html( second( NAME ) ) ).toContain( '<svg' );
		expect( requests ).toEqual( [] );
	} );

	it( 'requests nothing outside the WordPress editor', () => {
		delete window.GSliderBlocksData;
		const { default: renderSavedIcon, fetchSvgIcons } = openEditor(
			JSON.stringify( small )
		);
		expect( html( renderSavedIcon( NAME ) ) ).toBe( '' );
		expect( requests ).toEqual( [] );
		expect( fetchSvgIcons ).not.toHaveBeenCalled();
		expect( window.fetch ).not.toHaveBeenCalled();
	} );

	it( 'leaves the icon empty when the library cannot be loaded, and fetches it once for the next page', async () => {
		window.localStorage.setItem( 'iconData', '{bad' );
		window.fetch.mockResolvedValue( {
			ok: true,
			json: () => Promise.resolve( small ),
		} );
		const { default: renderSavedIcon, fetchSvgIcons } = openEditor( null );
		expect( html( renderSavedIcon( NAME ) ) ).toBe( '' );
		expect( html( renderSavedIcon( NAME ) ) ).toBe( '' );
		expect( requests ).toHaveLength( 1 );
		expect( fetchSvgIcons ).toHaveBeenCalledTimes( 1 );
		expect( window.fetch ).toHaveBeenCalledTimes( 1 );

		await fetchSvgIcons.mock.results[ 0 ].value;
		expect(
			JSON.parse( window.localStorage.getItem( 'iconData' ) )
		).toEqual( small );
	} );
} );

describe( 'withIconlessVersions', () => {
	it( 'adds iconless versions after the unchanged ones', () => {
		const { default: renderSavedIcon, withIconlessVersions } = openEditor(
			JSON.stringify( small )
		);
		const save = () => <p>{ renderSavedIcon( NAME ) }</p>;
		const older = { attributes: { a: {} }, migrate: () => ( {} ), save };
		const current = { apiVersion: 3, supports: {}, attributes: {}, save };
		const versions = withIconlessVersions( [ older ], current );

		expect( versions ).toHaveLength( 3 );
		expect( versions[ 0 ] ).toBe( older );
		expect( versions[ 1 ] ).toMatchObject( { apiVersion: 3 } );
		expect( versions[ 2 ].migrate ).toBe( older.migrate );
		expect( html( versions[ 0 ].save( {} ) ) ).toContain( '<svg' );
		expect( html( versions[ 1 ].save( {} ) ) ).toBe( '<p></p>' );
		expect( html( versions[ 2 ].save( {} ) ) ).toBe( '<p></p>' );
		expect( html( save() ) ).toContain( '<svg' );
	} );
} );
