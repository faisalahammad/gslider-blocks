/**
 * The panel of the arrows: what it says about the thumbnail strip.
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

beforeAll( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
} );

afterAll( () => {
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'speaks of posts, or as the block says', () => {
	const strip =
		'A row of post images under the slider; click one to show its post.';
	const small = 'Small thumbnails side by side; many posts fit in one row.';
	const own = { thumbStripHelp: 'Own one.', smallThumbsHelp: 'Own two.' };
	[
		[ {}, [ strip ] ],
		[ { showThumbsNav: true }, [ strip, small ] ],
		[ { showThumbsNav: true, thumbStripSize: 'fill' }, [ strip ] ],
		[ { showThumbsNav: true, carouselMode: 'marquee' }, [ strip ] ],
	].forEach( ( [ attributes, texts ] ) => {
		const html = render( attributes ).join();
		texts.forEach( ( text ) => expect( html ).toContain( text ) );
		// Nothing else changes.
		expect( render( attributes, own ).join() ).toBe(
			html.replace( strip, 'Own one.' ).replace( small, 'Own two.' )
		);
	} );
	// The switcher is an older component of WordPress, which warns once.
	expect( console ).toHaveWarned();
} );
