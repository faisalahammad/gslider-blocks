/**
 * The panel of the arrows, with and without its switch for the thumbnail strip.
 */

/**
 * External dependencies
 */
import { act } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * Internal dependencies
 */
import carouselAttributes from '../attributes/carouselAttributes';
import NavigationSettingsPanel from '../inspector/NavigationSettingsPanel';
import { keepLibrary } from '../../utils/iconLibrary';

// The icon picker shows its icons from here instead of asking the server.
keepLibrary( require( '../../../assets/icon-library/font-awesome.json' ) );

const defaults = Object.fromEntries(
	Object.entries( carouselAttributes ).map( ( [ name, definition ] ) => [
		name,
		definition.default,
	] )
);

const render = ( attributes, props ) => {
	const container = document.createElement( 'div' );
	const root = createRoot( container );
	act( () =>
		root.render(
			<NavigationSettingsPanel
				attributes={ { ...defaults, ...attributes } }
				setAttributes={ () => {} }
				deviceType="Desktop"
				isOpen
				onToggle={ () => {} }
				{ ...props }
			/>
		)
	);
	// WordPress and Emotion count their controls on.
	container
		.querySelectorAll( '*' )
		.forEach( ( element ) =>
			[ 'id', 'for', 'aria-describedby', 'aria-labelledby' ].forEach(
				( name ) =>
					element.hasAttribute( name ) &&
					element.setAttribute( name, 'x' )
			)
		);
	const controls = [ ...container.firstElementChild.children ].map(
		( { outerHTML } ) => outerHTML
	);
	act( () => root.unmount() );
	return controls;
};

const variants = [
	[ 'the defaults', {}, 1 ],
	// With the size of the thumbnails.
	[ 'the strip on', { showThumbsNav: true }, 2 ],
	// With the note why it does not show.
	[
		'a strip that the marquee does not have',
		{ showThumbsNav: true, carouselMode: 'marquee' },
		2,
	],
	[
		'own icons in a corner',
		{
			showThumbsNav: true,
			thumbStripSize: 'fill',
			navigationArrowsIconSwitcher: true,
			navigationArrowsIconRightAlign: 'image',
			navigationArrowPosition: 'bottom-right',
			navigationArrowVisibility: 'hover',
		},
		2,
	],
];

beforeAll( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
} );

afterAll( () => {
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'has the switch for the strip while the block does not say otherwise', () => {
	expect( render( {}, { hideThumbStrip: false } ) ).toEqual( render( {} ) );
	expect( render( {} )[ 1 ] ).toContain( 'Thumbnail Strip' );
	// The switcher is an older component of WordPress, which warns once.
	expect( console ).toHaveWarned();
} );

// The heading of the panel comes first, then what belongs to the strip.
it.each( variants )(
	'leaves out only the thumbnail strip: %s',
	( name, attributes, count ) => {
		const [ heading, ...controls ] = render( attributes );
		const strip = controls.slice( 0, count );
		expect( strip[ 0 ] ).toContain( 'Thumbnail Strip' );
		expect( controls[ count ] ).toContain( 'Custom Icon' );
		expect( render( attributes, { hideThumbStrip: true } ) ).toEqual( [
			heading,
			...controls.slice( count ),
		] );
	}
);
