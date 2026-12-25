/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * The saved icon markup waits for the icon library.
 */
jest.mock(
	'@Components/icon-picker/components/fetchSvgicons',
	() => jest.fn(),
	{ virtual: true }
);
jest.mock( '@Utils/generateSvgIcon', () => jest.fn(), { virtual: true } );
jest.mock( '../inspector/useDerivedAttributes', () => ( {
	__esModule: true,
	default: ( attributes, setAttributes ) => setAttributes,
} ) );

/**
 * Internal dependencies
 */
import fetchSvgIcons from '@Components/icon-picker/components/fetchSvgicons';
import generateSvgIcon from '@Utils/generateSvgIcon';
import useIconMarkup from '../inspector/useIconMarkup';

const KEYS = [ 'leftIcon', 'rightIcon' ];
let root;
let resolveLibrary;
let setAttributes;

const Block = ( { attributes } ) => {
	useIconMarkup( attributes, setAttributes, KEYS );
	return null;
};

const render = ( attributes ) =>
	act( async () => root.render( createElement( Block, { attributes } ) ) );

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes = jest.fn();
	generateSvgIcon.mockImplementation( ( name ) => `<svg>${ name }</svg>` );
	fetchSvgIcons.mockImplementation(
		() => new Promise( ( resolve ) => ( resolveLibrary = resolve ) )
	);
	root = createRoot( document.createElement( 'div' ) );
} );

afterEach( () => act( async () => root.unmount() ) );

describe( 'useIconMarkup', () => {
	it( 'writes nothing until the icon library has loaded', async () => {
		await render( { leftIcon: 'a', rightIcon: 'b', leftIconHtml: 'old' } );
		expect( setAttributes ).not.toHaveBeenCalled();

		await act( async () => resolveLibrary( { a: {}, b: {} } ) );
		expect( setAttributes ).toHaveBeenCalledTimes( 1 );
		expect( setAttributes ).toHaveBeenCalledWith( {
			leftIconHtml: '<svg>a</svg>',
			rightIconHtml: '<svg>b</svg>',
		} );
	} );

	it( 'keeps the saved markup when the icon library cannot be loaded', async () => {
		await render( { leftIcon: 'a', rightIcon: 'b', leftIconHtml: 'old' } );
		await act( async () => resolveLibrary( {} ) );
		expect( setAttributes ).not.toHaveBeenCalled();
	} );

	it( 'follows a newly picked icon', async () => {
		await render( { leftIcon: 'a', rightIcon: 'b' } );
		await act( async () => resolveLibrary( { a: {} } ) );
		await render( { leftIcon: 'c', rightIcon: 'b' } );
		expect( setAttributes ).toHaveBeenLastCalledWith( {
			leftIconHtml: '<svg>c</svg>',
			rightIconHtml: '<svg>b</svg>',
		} );
	} );
} );
