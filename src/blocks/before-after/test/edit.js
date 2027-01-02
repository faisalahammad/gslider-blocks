/**
 * The canvas of the editor: a placeholder for each missing image, then the
 * comparison, and which images a choice or an upload may set.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { create, toHTMLString } from '@wordpress/rich-text';

/**
 * WordPress dependencies
 */
import { speak } from '@wordpress/a11y';
import { createReduxStore, register } from '@wordpress/data';

/**
 * Internal dependencies
 */
import attributeDefinitions from '../attributes';
import Edit from '../edit';
import { CENTER } from '../items';
import { BEFORE_AFTER_PRESETS } from '../preset';

/** The keys of the middle image in a comparison of two images. */
const NO_MIDDLE = {
	middleId: 0,
	middleUrl: '',
	middleAlt: '',
	middleFocus: CENTER,
	middleCredit: '',
};

const mockPlaceholders = {};
const mockUploads = [];
const mockFields = {};
const mockTitles = [];
const mockImageSizes = [ { slug: 'medium', name: 'Medium' } ];
let mockDevice = 'Desktop';
const mockUndoSteps = jest.fn();
const mockStop = jest.fn();
const mockStart = jest.fn( () => mockStop );

jest.mock( '@wordpress/block-editor', () => {
	const data = jest.requireActual( '@wordpress/data' );
	const store = data.createReduxStore( 'core/block-editor', {
		reducer: ( state = {} ) => state,
		actions: {
			__unstableMarkNextChangeAsNotPersistent: () => ( { type: 'NEXT' } ),
			__unstableMarkLastChangeAsPersistent: () => {
				mockUndoSteps();
				return { type: 'LAST' };
			},
		},
		selectors: {
			getClientIdsWithDescendants: () => [],
			getBlockAttributes: () => null,
			getSettings: () => ( { imageSizes: mockImageSizes } ),
		},
	} );
	data.register( store );
	const { createElement: el } = jest.requireActual( 'react' );
	return {
		store,
		useBlockProps: ( props ) => ( {
			tabIndex: 0,
			...props,
			ref: () => {},
		} ),
		BlockControls: ( { children } ) => el( 'nav', null, children ),
		MediaUploadCheck: ( { children } ) => children,
		PlainText: ( props ) => {
			mockFields.title = props;
			mockTitles.push( props );
			return el( props.tagName, { className: props.className } );
		},
		RichText: ( props ) => {
			mockFields.textHtml = props;
			return el( props.tagName, { className: props.className } );
		},
		MediaUpload: ( props ) => {
			mockUploads.push( props );
			return props.render( { open: () => {} } );
		},
		MediaPlaceholder: ( props ) => {
			mockPlaceholders[ props.labels.title ] = props;
			return el( 'button', null, props.labels.title );
		},
	};
} );
jest.mock( '@Utils/displayType', () => ( {
	useDeviceType: () => mockDevice,
} ) );
let mockInspector;
jest.mock( '../inspector', () => ( props ) => {
	mockInspector = props;
	return null;
} );
jest.mock( '@wordpress/a11y', () => ( { speak: jest.fn() } ) );
const mockLoadFont = jest.fn();
jest.mock( '@Utils/loadGoogleFont', () => ( font ) => mockLoadFont( font ) );
const mockStopFade = jest.fn();
const mockFade = jest.fn( () => mockStopFade );
jest.mock( '../labels', () => ( {
	fadeLabels: ( wrapper ) => mockFade( wrapper ),
} ) );
// It fetches the icon list.
jest.mock( '@Carousel/inspector/useIconMarkup', () => () => {} );
jest.mock( '../comparison', () => ( {
	initComparison: ( wrapper ) => mockStart( wrapper ),
} ) );

const createErrorNotice = jest.fn( () => ( { type: 'NOTICE' } ) );
register(
	createReduxStore( 'core/notices', {
		reducer: ( state = {} ) => state,
		actions: { createErrorNotice },
	} )
);
let library = {};
register(
	createReduxStore( 'core', {
		reducer: ( state = {} ) => state,
		selectors: {
			getEntityRecord: ( state, kind, name, id ) => library[ id ],
		},
	} )
);

let root;
let container;
let attributes;
const setAttributes = jest.fn( ( changed ) => {
	attributes = { ...attributes, ...changed };
} );

const render = ( isSelected = true ) =>
	act( () =>
		root.render(
			createElement( Edit, {
				attributes,
				setAttributes,
				clientId: 'abcdef12-3456',
				isSelected,
			} )
		)
	);

const itemWrites = () =>
	setAttributes.mock.calls.filter( ( [ changed ] ) => 'items' in changed );

const titles = () =>
	[
		...container.querySelectorAll( '.gslider-before-after-sides button' ),
	].map( ( { textContent } ) => textContent );

const nameOf = ( element ) =>
	element.getAttribute( 'aria-label' ) ?? element.textContent;

/** The buttons of the block toolbar. */
const toolbar = () =>
	[ ...container.querySelectorAll( 'nav button' ) ].map( nameOf );

const pressTool = ( name ) =>
	act( () =>
		[ ...container.querySelectorAll( 'nav button' ) ]
			.find( ( element ) => nameOf( element ) === name )
			.click()
	);

const menuItems = () => [
	...document.querySelectorAll( '[role^="menuitem"]' ),
];

/**
 * Opens or closes a menu, which finds its place a moment later.
 *
 * @param {string} name Name of its button.
 * @return {Promise} Done when it stands.
 */
const pressMenu = ( name ) => act( async () => pressTool( name ) );

/** The images that the menu "Replace an image" lists. */
const replaceable = async () => {
	await pressMenu( 'Replace an image' );
	const names = menuItems().map( ( { textContent } ) => textContent );
	await pressMenu( 'Replace an image' );
	return names;
};

const uploaded = ( id ) => ( {
	id,
	url: `https://example.com/${ id }.jpg`,
	media_type: 'image',
} );

const choose = ( title, media ) => {
	act( () => {
		mockPlaceholders[ title ].onSelect( media );
	} );
	render();
};

const BOTH = {
	id: 'k3v9x2pq',
	beforeId: 0,
	beforeUrl: 'https://example.com/before.jpg',
	beforeAlt: 'Old',
	beforeFocus: CENTER,
	beforeCredit: '',
	beforeVideoUrl: '',
	afterId: 0,
	afterUrl: 'https://example.com/after.jpg',
	afterAlt: '',
	afterFocus: CENTER,
	afterCredit: '',
	afterVideoUrl: '',
	...NO_MIDDLE,
	captionHtml: '',
	eyebrow: '',
	title: '',
	textHtml: '',
	details: [],
	buttonText: '',
	buttonUrl: '',
	buttonNewTab: false,
	buttonNofollow: false,
	buttonSponsored: false,
	categories: [],
};

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	setAttributes.mockClear();
	createErrorNotice.mockClear();
	mockUploads.length = 0;
	mockDevice = 'Desktop';
	mockUndoSteps.mockClear();
	mockStart.mockClear();
	mockStop.mockClear();
	mockFade.mockClear();
	mockStopFade.mockClear();
	speak.mockClear();
	library = {};
	attributes = Object.fromEntries(
		Object.entries( attributeDefinitions ).map(
			( [ name, definition ] ) => [ name, definition.default ]
		)
	);
	container = document.body.appendChild( document.createElement( 'div' ) );
	root = createRoot( container );
} );

afterEach( () => {
	act( () => root.unmount() );
	container.remove();
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'names the block after its client ID, as the style of the page expects', () => {
	render();
	expect( attributes.blockId ).toBe( 'gslider-before-after-abcdef12' );
} );

it( 'asks for a middle image between the two for three images', async () => {
	attributes = {
		...attributes,
		compareType: 'three',
		items: [ { ...BOTH, middleId: 9 } ],
	};
	library = {
		9: { source_url: 'https://example.com/9.pdf', media_type: 'file' },
	};
	render();
	expect( titles() ).toEqual( [ 'Middle image' ] );
	expect(
		container.querySelectorAll( '.gslider-before-after-sides > *' )
	).toHaveLength( 3 );
	expect( mockStart ).not.toHaveBeenCalled();

	library = {
		7: { source_url: 'https://example.com/7.jpg', media_type: 'image' },
	};
	choose( 'Middle image', uploaded( 7 ) );
	expect( titles() ).toEqual( [] );
	expect(
		[ ...container.querySelectorAll( 'figure img' ) ].map( ( { src } ) =>
			src.slice( 20 )
		)
	).toEqual( [ 'before.jpg', '7.jpg', 'after.jpg' ] );
	expect( container.querySelectorAll( 'figure input' ) ).toHaveLength( 2 );
	expect( mockStart ).toHaveBeenCalled();
	expect( toolbar() ).toContain( 'Swap images' );
	expect( await replaceable() ).toEqual( [
		'Before image',
		'Middle image',
		'After image',
	] );

	// Another type keeps the image, and does not show it.
	attributes = { ...attributes, compareType: 'wipe' };
	render();
	expect( container.querySelectorAll( 'figure img' ) ).toHaveLength( 2 );
	expect( await replaceable() ).toEqual( [ 'Before image', 'After image' ] );
	expect( attributes.items[ 0 ].middleId ).toBe( 7 );
} );

it( 'has a placeholder for each missing image, then the comparison', async () => {
	render();
	expect( titles() ).toEqual( [ 'Before image', 'After image' ] );
	expect( toolbar() ).toEqual( [ 'Preset' ] );

	choose( 'After image', uploaded( 7 ) );
	expect( titles() ).toEqual( [ 'Before image' ] );
	expect( container.querySelectorAll( 'img' ) ).toHaveLength( 1 );
	expect( toolbar() ).toEqual( [
		'Replace',
		'Swap images',
		'Add case',
		'Preset',
	] );

	const { id } = attributes.items[ 0 ];
	choose( 'Before image', uploaded( 8 ) );
	expect( titles() ).toEqual( [] );
	expect( container.querySelectorAll( 'figure img' ) ).toHaveLength( 2 );
	expect( toolbar() ).toEqual( [
		'Replace an image',
		'Swap images',
		'Title and text',
		'Add case',
		'Preset',
	] );
	expect( await replaceable() ).toEqual( [ 'Before image', 'After image' ] );
	expect( attributes.items ).toEqual( [
		{
			id,
			beforeId: 8,
			beforeUrl: 'https://example.com/8.jpg',
			beforeAlt: '',
			beforeFocus: CENTER,
			beforeCredit: '',
			beforeVideoUrl: '',
			afterId: 7,
			afterUrl: 'https://example.com/7.jpg',
			afterAlt: '',
			afterFocus: CENTER,
			afterCredit: '',
			afterVideoUrl: '',
			...NO_MIDDLE,
			captionHtml: '',
			eyebrow: '',
			title: '',
			textHtml: '',
			details: [],
			buttonText: '',
			buttonUrl: '',
			buttonNewTab: false,
			buttonNofollow: false,
			buttonSponsored: false,
			categories: [],
		},
	] );
	expect( itemWrites() ).toHaveLength( 2 );
	// Each choice is an undo step of its own.
	expect( mockUndoSteps ).toHaveBeenCalledTimes( 2 );
} );

it( 'keeps an open library for its image when another image arrives', () => {
	attributes.items = [ { ...BOTH, beforeUrl: '' } ];
	render();
	let id = 20;
	// Which image each library of the toolbar sets.
	const places = () => {
		mockUploads.length = 0;
		render();
		return [ ...mockUploads ].map( ( { onSelect } ) => {
			id++;
			act( () => onSelect( uploaded( id ) ) );
			const [ { beforeId, middleId, afterId } ] = attributes.items;
			return [ beforeId, middleId, afterId ].indexOf( id );
		} );
	};
	expect( places() ).toEqual( [ 0, 1, 2 ] );
	attributes.items = [ BOTH ];
	expect( places() ).toEqual( [ 0, 1, 2 ] );
} );

it( 'replaces an image from the toolbar and keeps the rest', () => {
	attributes.items = [ BOTH ];
	render();
	const [ replaceBefore ] = mockUploads;
	expect( replaceBefore.allowedTypes ).toEqual( [ 'image' ] );
	act( () =>
		replaceBefore.onSelect( { id: 9, url: 'n.jpg', type: 'image' } )
	);
	expect( attributes.items ).toEqual( [
		{ ...BOTH, beforeId: 9, beforeUrl: 'n.jpg', beforeAlt: '' },
	] );
} );

it( 'keeps an image that was chosen while the other one was uploading', () => {
	render();
	const upload = mockPlaceholders[ 'Before image' ].onSelect;
	act( () => upload( { url: 'blob:https://example.com/1' } ) );
	expect( itemWrites() ).toEqual( [] );
	choose( 'After image', uploaded( 7 ) );
	act( () => upload( uploaded( 8 ) ) );
	expect( attributes.items[ 0 ] ).toMatchObject( {
		beforeId: 8,
		afterId: 7,
	} );
} );

it( 'refuses a file that is not an image and passes on a failed upload', () => {
	render();
	choose( 'Before image', {
		id: 5,
		url: 'https://example.com/clip.mp4',
		type: 'video',
		mime: 'video/mp4',
	} );
	// A file on its way has no ID yet. It is no reason for a notice.
	choose( 'Before image', { url: 'blob:https://example.com/1' } );
	expect( itemWrites() ).toEqual( [] );
	act( () => {
		const { onError } = mockPlaceholders[ 'Before image' ];
		onError( 'Too large.' );
		onError( new Error( 'Lost.' ) );
	} );
	expect( createErrorNotice.mock.calls.map( ( [ text ] ) => text ) ).toEqual(
		[
			'This file is not an image. Choose an image file.',
			'Too large.',
			'Lost.',
		]
	);
} );

it( 'gives the focus to the block when its placeholder is gone', () => {
	render();
	const wrapper = container.querySelector( '.gslider-before-after-wrapper' );
	wrapper.querySelector( 'button' ).focus();
	choose( 'Before image', uploaded( 8 ) );
	expect( document.activeElement ).toBe( wrapper );

	const field = document.body.appendChild(
		document.createElement( 'input' )
	);
	field.focus();
	choose( 'After image', uploaded( 7 ) );
	expect( document.activeElement ).toBe( field );
	field.remove();
} );

it( 'asks the media library for the image of the watermark, only while it shows', () => {
	attributes.items = [ BOTH ];
	attributes.watermarkImageId = 21;
	attributes.watermarkImageUrl = 'https://example.com/stored.png';
	library = {
		21: {
			source_url: 'https://example.com/logo.png',
			media_type: 'image',
			media_details: {
				width: 3000,
				height: 1500,
				sizes: {
					large: {
						source_url: 'https://example.com/logo-1024.png',
						width: 1024,
						height: 512,
					},
				},
			},
		},
	};
	const mark = () =>
		container.querySelector( '.gslider-before-after-watermark img' );
	render();
	expect( mark() ).toBeNull();

	attributes.watermarkType = 'image';
	render();
	expect( mark().getAttribute( 'src' ) ).toBe(
		'https://example.com/logo-1024.png'
	);
	expect( mark().getAttribute( 'alt' ) ).toBe( '' );

	library = {};
	attributes.watermarkImageId = 22;
	render();
	expect( mark().getAttribute( 'src' ) ).toBe(
		'https://example.com/stored.png'
	);
} );

it( 'shows what the media library has: address, text and size', () => {
	attributes.items = [
		{ ...BOTH, beforeAlt: '', beforeId: 12, afterId: 99 },
	];
	library = {
		12: {
			source_url: 'https://example.com/library.jpg',
			alt_text: 'From the library',
			media_type: 'image',
			media_details: { width: 1600, height: 900 },
		},
	};
	render();
	const [ before, after ] = container.querySelectorAll( 'figure img' );
	expect( before.getAttribute( 'src' ) ).toBe(
		'https://example.com/library.jpg'
	);
	expect( before.alt ).toBe( 'From the library' );
	expect( before.getAttribute( 'width' ) ).toBe( '1600' );
	expect( after.getAttribute( 'src' ) ).toBe( BOTH.afterUrl );
	expect( itemWrites() ).toEqual( [] );
} );

it( 'has the classes and the start position of the page on the wrapper', () => {
	attributes.items = [ BOTH ];
	attributes.globalClass = 'mine "> other';
	render();
	render();
	const wrapper = container.querySelector( '.gslider-before-after-wrapper' );
	expect( wrapper.className ).toBe(
		'gslider-before-after-wrapper gslider-before-after-abcdef12 is-preset-slider has-layout-classic is-type-wipe mine other'
	);
	expect(
		wrapper.style.getPropertyValue( '--gslider-ba-start-mobile' )
	).toBe( '50%' );
} );

it( 'shows the two sample pictures in the inserter preview', () => {
	attributes.preview = true;
	window.GSliderBlocksData = { pluginUrl: 'https://example.com/plugin/' };
	render( false );
	delete window.GSliderBlocksData;
	expect(
		[ ...container.querySelectorAll( 'figure img' ) ].map( ( image ) =>
			image.getAttribute( 'src' )
		)
	).toEqual( [
		'https://example.com/plugin/assets/images/patterns/before-after-1-before.svg',
		'https://example.com/plugin/assets/images/patterns/before-after-1-after.svg',
	] );
	expect( toolbar() ).toEqual( [] );
} );

it( 'fades the labels of every block that shows a comparison', () => {
	render( false );
	expect( mockFade ).not.toHaveBeenCalled();

	attributes.items = [ BOTH ];
	render( false );
	render( true );
	expect( mockFade.mock.calls ).toEqual( [
		[ container.querySelector( '.gslider-before-after-wrapper' ) ],
	] );
	expect( mockStopFade ).not.toHaveBeenCalled();

	attributes.items = [];
	render( false );
	expect( mockStopFade ).toHaveBeenCalledTimes( 1 );
} );

it( 'starts the comparison again for another type', () => {
	attributes.items = [ BOTH ];
	render( true );
	const wrapper = container.querySelector( '.gslider-before-after-wrapper' );
	expect( wrapper.classList ).toContain( 'is-type-wipe' );
	expect( mockFade ).toHaveBeenCalledTimes( 1 );

	attributes.compareType = 'fade';
	render( true );
	expect( wrapper.classList ).toContain( 'is-type-fade' );
	expect( mockStopFade ).toHaveBeenCalledTimes( 1 );
	expect(
		container.querySelector( '.gslider-before-after-readout' ).textContent
	).toBe( '50% before' );

	attributes.compareType = 'wipe';
	render( true );
	expect( mockFade ).toHaveBeenCalledTimes( 2 );
} );

it( 'leaves two images side by side to the editor, which can drag the block', () => {
	attributes.items = [ BOTH ];
	attributes.compareType = 'sideBySide';
	render( true );
	const wrapper = container.querySelector( '.gslider-before-after-wrapper' );
	expect( wrapper.querySelectorAll( 'figure img' ) ).toHaveLength( 2 );
	expect( mockStart ).not.toHaveBeenCalled();
	expect( mockFade ).not.toHaveBeenCalled();
	const drag = new window.Event( 'dragstart', {
		bubbles: true,
		cancelable: true,
	} );
	wrapper.dispatchEvent( drag );
	expect( drag.defaultPrevented ).toBe( false );
} );

it( 'needs one image for a filter, and brings the first one back', () => {
	attributes.compareType = 'filter';
	render();
	expect( titles() ).toEqual( [ 'After image' ] );
	choose( 'After image', uploaded( 7 ) );
	const pictures = () =>
		[ ...container.querySelectorAll( 'figure img' ) ].map( ( image ) => [
			image.getAttribute( 'src' ),
			image.alt,
		] );
	expect( pictures() ).toHaveLength( 2 );
	expect( toolbar() ).toContain( 'Replace' );
	expect( toolbar() ).not.toContain( 'Swap images' );
	expect( mockStart ).toHaveBeenCalledTimes( 1 );

	attributes.items = [ { ...BOTH, afterAlt: 'New' } ];
	render();
	expect( pictures() ).toEqual( [
		[ BOTH.afterUrl, '' ],
		[ BOTH.afterUrl, 'New' ],
	] );
	attributes.compareType = 'wipe';
	render();
	expect( pictures() ).toEqual( [
		[ BOTH.beforeUrl, 'Old' ],
		[ BOTH.afterUrl, 'New' ],
	] );
	expect( itemWrites() ).toHaveLength( 1 );
} );

it( 'loads the fonts of the caption, and of the labels while they show', () => {
	attributes.labelFontFamily = 'Lobster';
	render();
	expect( mockLoadFont ).toHaveBeenCalledWith( 'Lobster' );
	mockLoadFont.mockClear();
	attributes.showLabels = false;
	attributes.captionFontFamily = 'Oswald';
	render();
	expect( mockLoadFont ).not.toHaveBeenCalledWith( 'Lobster' );
	expect( mockLoadFont ).toHaveBeenCalledWith( 'Oswald' );
	mockLoadFont.mockClear();
	attributes.showLabels = true;
	attributes.compareType = 'spotlight';
	render();
	expect( mockLoadFont ).not.toHaveBeenCalledWith( 'Lobster' );
} );

it.each( [ 'Title', 'Text', 'Details', 'Button' ] )(
	'loads the font of a case: %s',
	( part ) => {
		attributes[ `case${ part }FontFamily` ] = `Lobster ${ part }`;
		render();
		expect( mockLoadFont ).toHaveBeenCalledWith( `Lobster ${ part }` );
		mockLoadFont.mockClear();
		attributes[ `show${ part }` ] = false;
		render();
		expect( mockLoadFont ).not.toHaveBeenCalledWith( `Lobster ${ part }` );
	}
);

it( 'shows the typed labels, or none', () => {
	attributes.items = [ BOTH ];
	attributes.beforeLabel = '2019';
	attributes.labelVisibility = 'hover';
	render( false );
	const labels = () =>
		[ ...container.querySelectorAll( 'figure span' ) ]
			.map( ( { textContent } ) => textContent )
			.filter( Boolean );
	expect( labels() ).toEqual( [ '2019', 'After' ] );
	expect( container.querySelector( '.has-labels-on-hover' ) ).not.toBeNull();
	attributes.showLabels = false;
	render( false );
	expect( labels() ).toEqual( [] );
} );

it( 'starts the comparison only in a selected block that shows one', () => {
	render( true );
	expect( mockStart ).not.toHaveBeenCalled();

	attributes.items = [ BOTH ];
	render( false );
	expect( mockStart ).not.toHaveBeenCalled();

	render( true );
	expect( mockStart ).toHaveBeenCalledTimes( 1 );
	expect( mockStart.mock.calls[ 0 ][ 0 ].className ).toContain(
		'gslider-before-after-wrapper'
	);
	expect( mockStop ).not.toHaveBeenCalled();

	render( false );
	expect( mockStop ).toHaveBeenCalledTimes( 1 );
} );

it( 'keeps both images when the second comes before the block is drawn again', () => {
	render();
	const before = mockPlaceholders[ 'Before image' ].onSelect;
	const after = mockPlaceholders[ 'After image' ].onSelect;
	act( () => {
		before( uploaded( 8 ) );
		after( uploaded( 7 ) );
	} );
	expect( attributes.items ).toHaveLength( 1 );
	expect( attributes.items[ 0 ] ).toMatchObject( {
		beforeId: 8,
		afterId: 7,
	} );
} );

it( 'does not take the focus into a block that is not selected', () => {
	render( false );
	act( () => {
		mockPlaceholders[ 'Before image' ].onSelect( uploaded( 8 ) );
	} );
	render( false );
	expect( container.querySelectorAll( 'img' ) ).toHaveLength( 1 );
	expect( document.activeElement ).toBe( document.body );
} );

it( 'stores the style of the settings and prints it in the canvas', () => {
	attributes.items = [ BOTH ];
	render();
	render();
	expect( attributes.blockStyle ).toBe( '' );
	expect( container.querySelector( 'style' ) ).toBeNull();

	attributes = {
		...attributes,
		globalPaddingTabletCssStyle: '1px 2px 3px 4px',
	};
	render();
	render();
	expect( attributes.blockStyle ).toBe(
		'@media only screen and (max-width: 1024px) { .gslider-before-after-abcdef12.gslider-before-after-wrapper { padding: 1px 2px 3px 4px; } }'
	);
	expect( container.querySelector( 'style' ).textContent ).toBe(
		attributes.blockStyle
	);
	expect( mockUndoSteps ).not.toHaveBeenCalled();
} );

it( 'swaps the images with one press, which is one undo step', () => {
	const second = { ...BOTH, id: 'second' };
	attributes.items = [ BOTH, second ];
	render();
	const press = () => {
		pressTool( 'Swap images' );
		render();
	};
	press();
	expect( attributes.items ).toEqual( [
		{
			...BOTH,
			beforeUrl: BOTH.afterUrl,
			beforeAlt: '',
			beforeFocus: CENTER,
			afterUrl: BOTH.beforeUrl,
			afterAlt: 'Old',
			afterFocus: CENTER,
		},
		second,
	] );
	expect( container.querySelector( 'img.is-before' ).src ).toBe(
		BOTH.afterUrl
	);
	expect( itemWrites() ).toHaveLength( 1 );
	expect( mockUndoSteps ).toHaveBeenCalledTimes( 1 );
	press();
	expect( attributes.items ).toEqual( [ BOTH, second ] );
} );

it( 'takes a typed address in a placeholder, and refuses one the page leaves out', () => {
	render();
	const type = ( address ) => {
		act( () => mockPlaceholders[ 'Before image' ].onSelectURL( address ) );
		render();
	};
	type( 'data:image/png;base64,AAAA' );
	expect( itemWrites() ).toEqual( [] );
	expect( createErrorNotice ).toHaveBeenCalledTimes( 1 );
	type( ' https://example.com/typed.jpg' );
	expect( attributes.items[ 0 ] ).toMatchObject( {
		beforeId: 0,
		beforeUrl: 'https://example.com/typed.jpg',
	} );
	expect( titles() ).toEqual( [ 'After image' ] );
} );

it( 'adds a class while the sides are swapped', () => {
	attributes.items = [ BOTH ];
	const classes = () =>
		container.querySelector( '.gslider-before-after-wrapper' ).className;
	attributes.swapSides = true;
	render();
	expect( classes() ).toContain( ' is-type-wipe is-swapped' );
	// PHP asks for `true` too: any other value is no setting.
	attributes.swapSides = 'false';
	render();
	expect( classes() ).not.toContain( 'is-swapped' );
} );

it( 'shows the file of the chosen size, and the full one without it', () => {
	const file = ( name ) => ( {
		source_url: `https://example.com/${ name }.jpg`,
		width: 300,
		height: 200,
	} );
	attributes.items = [ { ...BOTH, beforeId: 12, afterId: 13 } ];
	library = {
		12: {
			...file( 'full-12' ),
			media_type: 'image',
			media_details: {
				sizes: { medium: file( 'medium-12' ), old: file( 'old-12' ) },
			},
		},
		13: { ...file( 'full-13' ), media_type: 'image' },
	};
	const shown = ( size ) => {
		attributes.imageSize = size;
		render();
		return [ ...container.querySelectorAll( 'figure img' ) ].map(
			( image ) => [
				image.src.split( '/' ).pop(),
				image.getAttribute( 'width' ),
			]
		);
	};
	const FULL = [
		[ 'full-12.jpg', null ],
		[ 'full-13.jpg', null ],
	];
	expect( shown( 'medium' ) ).toEqual( [
		[ 'medium-12.jpg', '300' ],
		FULL[ 1 ],
	] );
	expect( shown( 'full' ) ).toEqual( FULL );
	// The file is still there, but the site has no such size any more.
	expect( shown( 'old' ) ).toEqual( FULL );
} );

it( 'starts again for another start position or another device', () => {
	attributes = { ...attributes, items: [ BOTH ] };
	render();
	render();
	const starts = () => mockStart.mock.calls.length;
	const set = ( startPosition ) => {
		attributes = { ...attributes, startPosition };
		render();
	};
	const before = starts();
	set( { Desktop: 50, Tablet: '', Mobile: '' } );
	expect( starts() ).toBe( before );
	set( { Desktop: '30', Tablet: '', Mobile: '' } );
	expect( starts() ).toBe( before + 1 );
	set( { Desktop: '30', Tablet: '', Mobile: '70' } );
	expect( starts() ).toBe( before + 2 );
	mockDevice = 'Mobile';
	render();
	render();
	expect( starts() ).toBe( before + 3 );
} );

describe( 'The content of the case', () => {
	const content = () =>
		[
			...container.querySelectorAll(
				'.gslider-before-after-content > *'
			),
		].map(
			( { localName, className } ) => `${ localName }.${ className }`
		);

	const FIELDS = [
		'h2.gslider-before-after-title',
		'p.gslider-before-after-text',
	];

	it( 'has empty fields in a selected block once the author asks for them', () => {
		attributes.items = [ BOTH ];
		attributes.caseTitleTag = 'h2';
		render();
		expect( content() ).toEqual( [] );
		pressTool( 'Title and text' );
		expect( content() ).toEqual( FIELDS );
		render( false );
		expect( content() ).toEqual( [] );
		render();
		pressTool( 'Title and text' );
		expect( content() ).toEqual( [] );
	} );

	it( 'starts anew with its fields in another layout', () => {
		attributes.items = [ BOTH ];
		attributes.caseTitleTag = 'h2';
		render();
		pressTool( 'Title and text' );
		pressTool( 'Title and text' );
		expect( content() ).toEqual( [] );
		attributes.contentLayout = 'split';
		render();
		expect( content() ).toEqual( FIELDS );
		pressTool( 'Title and text' );
		expect( content() ).toEqual( [] );
	} );

	it( 'has the field of a text that is there, and keeps it when it is emptied', () => {
		attributes.items = [ { ...BOTH, title: 'A' } ];
		attributes.caseTitleTag = 'h2';
		render();
		expect( content() ).toEqual( [ FIELDS[ 0 ] ] );
		act( () => mockFields.title.onChange( '' ) );
		render();
		expect( content() ).toEqual( FIELDS );
	} );

	it( 'has its fields at once in a layout with a place for them, not in a preview', () => {
		attributes.items = [ BOTH ];
		attributes.caseTitleTag = 'h2';
		attributes.contentLayout = 'split';
		render();
		expect( content() ).toEqual( FIELDS );
		attributes.preview = true;
		render();
		expect( content() ).toEqual( [] );
	} );

	it( 'has no field for a title or a text that is switched off', () => {
		attributes.items = [ { ...BOTH, title: 'A', textHtml: 'B' } ];
		attributes.caseTitleTag = 'h2';
		attributes.contentLayout = 'split';
		attributes.showTitle = false;
		render();
		expect( content() ).toEqual( [ FIELDS[ 1 ] ] );
		attributes.showTitle = true;
		attributes.showText = false;
		render();
		expect( content() ).toEqual( [ FIELDS[ 0 ] ] );
		attributes.showTitle = false;
		render();
		expect( content() ).toEqual( [] );
		expect( () => pressTool( 'Title and text' ) ).toThrow();
		expect( attributes.items[ 0 ] ).toMatchObject( {
			title: 'A',
			textHtml: 'B',
		} );
	} );

	it( 'puts the cursor in the text when only that can show', () => {
		attributes.items = [ BOTH ];
		attributes.showTitle = false;
		render();
		const focus = jest.spyOn( window.HTMLElement.prototype, 'focus' );
		pressTool( 'Title and text' );
		expect( content() ).toEqual( [ FIELDS[ 1 ] ] );
		expect( focus.mock.contexts.pop().className ).toBe(
			'gslider-before-after-text'
		);
		focus.mockRestore();
	} );

	it( 'keeps the figure when the block is selected or left', () => {
		attributes.items = [ BOTH ];
		render( false );
		const figure = container.querySelector( 'figure' );
		render();
		expect( container.querySelector( 'figure' ) ).toBe( figure );
		attributes.items = [ { ...BOTH, title: 'A' } ];
		render( false );
		expect( container.querySelector( 'figure' ) ).toBe( figure );
		attributes.contentLayout = 'split';
		attributes.splitReverse = true;
		render( false );
		expect( container.querySelector( 'figure' ) ).toBe( figure );
		expect( figure.previousElementSibling.className ).toBe(
			'gslider-before-after-content'
		);
	} );

	it( 'has the plain picture in a hero with every text switched off', () => {
		attributes.items = [ { ...BOTH, title: 'A', buttonText: 'B' } ];
		attributes.contentLayout = 'hero';
		const stage = () =>
			container.querySelector( '.gslider-before-after-stage' );
		render();
		expect( stage() ).toBeTruthy();
		attributes.showEyebrow = false;
		attributes.showTitle = false;
		attributes.showText = false;
		render();
		expect( stage() ).toBeTruthy();
		attributes.showButton = false;
		mockStart.mockClear();
		render();
		expect( stage() ).toBeNull();
		expect( container.querySelector( 'figure' ) ).toBeTruthy();
		// The picture is a new element, so the divider starts again on it.
		expect( mockStart ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'keeps the stage of a hero when the block is selected or its last text goes', () => {
		attributes.items = [ { ...BOTH, title: 'A' } ];
		attributes.contentLayout = 'hero';
		render( false );
		const stage = container.querySelector( '.gslider-before-after-stage' );
		const names = () =>
			[ ...stage.children ].map( ( { className } ) =>
				className.replace( ' swiper-no-swiping', '' )
			);
		expect( names() ).toEqual( [
			'gslider-before-after-frame',
			'gslider-before-after-content',
		] );
		const frame = stage.firstElementChild;
		render();
		attributes.items = [ BOTH ];
		render( false );
		expect( names() ).toEqual( [ 'gslider-before-after-frame' ] );
		expect( container.querySelector( '.gslider-before-after-frame' ) ).toBe(
			frame
		);
	} );

	it.each( [
		[ 'title', 'title' ],
		[ 'textHtml', 'textHtml' ],
	] )( 'stores what is typed in the field %s', ( field, key ) => {
		attributes.items = [ BOTH, { id: 'second' } ];
		render();
		pressTool( 'Title and text' );
		act( () => mockFields[ field ].onChange( 'New ' ) );
		expect( attributes.items ).toEqual( [
			{ ...BOTH, [ key ]: 'New ' },
			{ id: 'second' },
		] );
		render();
		expect( mockFields[ field ].value ).toBe( 'New ' );
	} );

	it( 'keeps a title with signs when an author saves', () => {
		attributes.items = [ BOTH ];
		render();
		pressTool( 'Title and text' );
		act( () => mockFields.title.onChange( '1 <= 2 and 3 >= 2, &amp;' ) );
		expect( attributes.items ).toEqual( [
			{ ...BOTH, title: '1 &lt;= 2 and 3 >= 2, &amp;amp;' },
		] );
		render();
		expect( mockFields.title.value ).toBe(
			'1 &lt;= 2 and 3 >= 2, &amp;amp;'
		);
	} );

	it( 'gives the field of the text back what it wrote, with signs in it', () => {
		// What the real field writes for a text with a bold word.
		const typed = '1 <= 2 and 3 >= 2, R&D &amp; <b>x</b> ';
		const value = create( { text: typed } );
		value.formats[ 7 ] = value.formats[ 8 ] = [ { type: 'strong' } ];
		const written = toHTMLString( { value } );
		expect( written ).toBe(
			'1 &lt;= 2 <strong>an</strong>d 3 >= 2, R&amp;D &amp;amp; &lt;b>x&lt;/b> '
		);
		attributes.items = [ BOTH ];
		render();
		pressTool( 'Title and text' );
		act( () => mockFields.textHtml.onChange( written ) );
		expect( attributes.items ).toEqual( [
			{ ...BOTH, textHtml: written },
		] );
		render();
		expect( mockFields.textHtml.value ).toBe( written );
	} );

	it( 'gives the field of the title its text and no markup', () => {
		attributes.items = [
			{ ...BOTH, title: '<img src="x" onerror="x()"> &amp; B ' },
		];
		render();
		expect( mockFields.title.value ).toBe(
			'&lt;img src="x" onerror="x()"> &amp; B '
		);
	} );

	it( 'gives the field of the text nothing that could run', () => {
		attributes.items = [
			{ ...BOTH, textHtml: '<b>a</b><img src="x" onerror="x()">' },
		];
		render();
		expect( mockFields.textHtml.value ).toBe( '<b>a</b>' );
	} );

	it( 'does not follow its button', async () => {
		attributes.items = [ { ...BOTH, buttonText: 'Book', buttonUrl: '/a' } ];
		render();
		const event = new window.MouseEvent( 'click', {
			bubbles: true,
			cancelable: true,
		} );
		act( () => {
			container
				.querySelector( '.gslider-before-after-button' )
				.dispatchEvent( event );
		} );
		expect( event.defaultPrevented ).toBe( true );
	} );
} );

describe( 'Several cases', () => {
	const press = ( name ) => {
		pressTool( name );
		render();
	};
	// In the menu that has the name of the selected case.
	const pick = async ( name ) => {
		await pressMenu(
			toolbar().find( ( tool ) => /^Case \d/.test( tool ) )
		);
		await act( async () =>
			menuItems()
				.find( ( { textContent } ) => textContent === name )
				.click()
		);
		render();
	};
	const useCase = ( index ) => act( () => rows()[ index ].click() );
	const rows = () => [
		...container.querySelectorAll( '.gslider-before-after-item' ),
	];
	const names = () => attributes.items.map( ( { title } ) => title );
	const THREE = [ 'One', 'Two', 'Three' ].map( ( title, index ) => ( {
		...BOTH,
		id: `case000${ index }`,
		title,
	} ) );
	const renderThree = ( changed = {} ) => {
		attributes = { ...attributes, items: THREE, ...changed };
		render();
		render();
	};

	it( 'have their buttons in the toolbar and none in the block', () => {
		const tools = () =>
			toolbar().filter( ( name ) => /case/i.test( name ) );
		render();
		expect( tools() ).toEqual( [] );
		renderThree();
		expect( tools() ).toEqual( [
			'Move case 1 up',
			'Move case 1 down',
			'Case 1 of 3',
		] );
		expect(
			container.querySelectorAll( '.gslider-before-after-item button' )
		).toHaveLength( 0 );
		attributes.preview = true;
		render();
		expect( tools() ).toEqual( [] );
	} );

	it( 'are listed in the menu, by title or place, to select one', async () => {
		renderThree( { items: [ THREE[ 0 ], BOTH, null ] } );
		await pick( 'Case 2' );
		expect( mockInspector.selectedCase ).toBe( 1 );
		await pressMenu( 'Case 2 of 3' );
		expect(
			menuItems().map( ( item ) => [
				item.textContent,
				item.getAttribute( 'aria-checked' ),
			] )
		).toEqual( [
			[ 'Add case', null ],
			[ 'Duplicate case', null ],
			[ 'Remove case', null ],
			[ 'One', 'false' ],
			[ 'Case 2', 'true' ],
			[ 'Case 3', 'false' ],
		] );
	} );

	it.each( [
		[ 'a dot', '.swiper-pagination', 0 ],
		[ 'an arrow', '.swiper-button-next', 0 ],
		[ 'a slide, at once', '.swiper-slide', 1 ],
	] )(
		'are shown as selected after the press on %s that selects the block',
		( name, selector, during ) => {
			jest.useFakeTimers();
			renderThree( { collectionLayout: 'carousel' } );
			const selected = () =>
				container.querySelectorAll( '.is-selected-case' ).length;
			const control = container.querySelector( selector );
			const send = ( type ) =>
				act( () => {
					control.dispatchEvent(
						new Event( type, { bubbles: true } )
					);
				} );
			// With the block selected, nothing goes.
			send( 'pointerdown' );
			expect( selected() ).toBe( 1 );
			send( 'pointerup' );
			act( () => jest.runAllTimers() );

			render( false );
			send( 'pointerdown' );
			render();
			expect( selected() ).toBe( during );
			send( 'pointerup' );
			act( () => jest.runAllTimers() );
			expect( selected() ).toBe( 1 );
			jest.useRealTimers();
		}
	);

	it( 'start with one more pair of placeholders, which is selected', () => {
		attributes = { ...attributes, items: [ BOTH ] };
		render();
		press( 'Add case' );
		expect( attributes.items ).toHaveLength( 2 );
		expect( rows() ).toHaveLength( 2 );
		expect( titles() ).toEqual( [ 'Before image', 'After image' ] );
		expect( mockInspector.selectedCase ).toBe( 1 );
		expect( rows()[ 1 ].textContent ).toContain(
			'This case does not show on the page until it has all its images.'
		);
		expect( rows()[ 1 ].contains( document.activeElement ) ).toBe( true );
		expect( speak ).toHaveBeenLastCalledWith( 'Case 2 added.' );
	} );

	it( 'move, and the selection goes with them', () => {
		renderThree();
		const last = rows()[ 2 ];
		useCase( 2 );
		press( 'Move case 3 up' );
		expect( names() ).toEqual( [ 'One', 'Three', 'Two' ] );
		expect( rows()[ 1 ] ).toBe( last );
		expect( mockInspector.selectedCase ).toBe( 1 );
		expect( speak ).toHaveBeenLastCalledWith(
			'Case 3 moved to place 2 of 3.'
		);
		press( 'Move case 2 up' );
		speak.mockClear();
		press( 'Move case 1 up' );
		expect( names() ).toEqual( [ 'Three', 'One', 'Two' ] );
		expect( speak ).not.toHaveBeenCalled();
		press( 'Move case 1 down' );
		expect( names() ).toEqual( [ 'One', 'Three', 'Two' ] );
	} );

	it( 'are copied and removed, down to the only one', async () => {
		renderThree();
		useCase( 1 );
		await pick( 'Duplicate case' );
		expect( names() ).toEqual( [ 'One', 'Two', 'Two', 'Three' ] );
		expect( mockInspector.selectedCase ).toBe( 2 );
		useCase( 3 );
		await pick( 'Remove case' );
		// There is no next one.
		expect( mockInspector.selectedCase ).toBe( 2 );
		expect( speak ).toHaveBeenLastCalledWith( 'Case 4 removed.' );
		useCase( 0 );
		await pick( 'Remove case' );
		await pick( 'Remove case' );
		expect( names() ).toEqual( [ 'Two' ] );
		expect( toolbar() ).toContain( 'Add case' );
	} );

	it( 'give the toolbar and the inspector the one that is used', () => {
		renderThree();
		useCase( 1 );
		expect( mockInspector.selectedCase ).toBe( 1 );
		expect( rows()[ 1 ].className ).toContain( 'is-selected-case' );
		act( () => mockUploads.at( -1 ).onSelect( uploaded( 8 ) ) );
		expect( attributes.items.map( ( { afterId } ) => afterId ) ).toEqual( [
			0, 8, 0,
		] );
		// Undo takes the case away.
		attributes = { ...attributes, items: THREE.slice( 0, 1 ) };
		render();
		expect( mockInspector.selectedCase ).toBe( 0 );
	} );

	it( 'stay selected at another place, also after undo and a drag in the panel', async () => {
		const selected = () => names()[ mockInspector.selectedCase ];
		renderThree();
		const last = rows()[ 2 ];
		useCase( 2 );
		press( 'Move case 3 up' );
		expect( selected() ).toBe( 'Three' );
		const moved = attributes.items;
		// Undo and redo change only the list.
		renderThree();
		expect( selected() ).toBe( 'Three' );
		expect( last.className ).toContain( 'is-selected-case' );
		renderThree( { items: moved } );
		expect( selected() ).toBe( 'Three' );
		// The copy goes, and comes back.
		await pick( 'Duplicate case' );
		const copied = attributes.items;
		renderThree();
		renderThree( { items: copied } );
		expect( mockInspector.selectedCase ).toBe( 2 );

		// The panel tells the place in the new list, also for a repeated ID.
		[ THREE, THREE.map( ( item ) => ( { ...item, id: 'same' } ) ) ].forEach(
			( items ) => {
				renderThree( { items } );
				useCase( 2 );
				const dragged = [ items[ 1 ], items[ 2 ], items[ 0 ] ];
				act( () => mockInspector.onSelectCase( 1, dragged ) );
				renderThree( { items: dragged } );
				expect( selected() ).toBe( 'Three' );
			}
		);
	} );

	it( 'keep the names of their fields, which the cursor follows', () => {
		const fields = () =>
			Object.fromEntries(
				mockTitles.map( ( { identifier, value } ) => [
					value,
					identifier,
				] )
			);
		const fieldsOf = ( items ) => {
			mockTitles.length = 0;
			renderThree( { items } );
			return fields();
		};
		const before = fieldsOf( THREE );
		expect( new Set( Object.values( before ) ).size ).toBe( 3 );
		expect( fieldsOf( [ THREE[ 1 ], THREE[ 2 ], THREE[ 0 ] ] ) ).toEqual(
			before
		);

		// A repeated ID, none and no item: each field has a name of its own, and
		// the ID that comes with the first change does not change it.
		const odd = [
			THREE[ 0 ],
			{ ...THREE[ 1 ], id: THREE[ 0 ].id },
			{ ...THREE[ 2 ], id: undefined },
			null,
		];
		const named = fieldsOf( odd );
		expect( new Set( Object.values( named ) ).size ).toBe( 3 );
		const row = rows()[ 2 ];
		expect(
			fieldsOf( [
				...odd.slice( 0, 2 ),
				{ ...THREE[ 2 ], id: 'new00000' },
				null,
			] )
		).toEqual( named );
		expect( rows()[ 2 ] ).toBe( row );
	} );

	it( 'keep the focus while their images are chosen', () => {
		renderThree( {
			items: [ THREE[ 0 ], { ...BOTH, beforeUrl: '', afterUrl: '' } ],
		} );
		act( () => rows()[ 1 ].querySelector( 'button' ).focus() );
		choose( 'Before image', uploaded( 8 ) );
		expect( document.activeElement.textContent ).toBe( 'After image' );
		choose( 'After image', uploaded( 9 ) );
		expect( rows()[ 1 ].contains( document.activeElement ) ).toBe( true );
	} );

	it( 'keep the editor from dragging the block while a divider moves', () => {
		renderThree();
		const drag = new window.Event( 'dragstart', {
			bubbles: true,
			cancelable: true,
		} );
		container
			.querySelector( '.gslider-before-after-wrapper' )
			.dispatchEvent( drag );
		expect( drag.defaultPrevented ).toBe( true );
		expect(
			mockStart.mock.calls.map( ( [ element ] ) => element )
		).toEqual( [
			...container.querySelectorAll( '.gslider-before-after-case' ),
		] );
	} );

	it( 'let the Tab key go on inside the block, and out of it at the end', () => {
		renderThree();
		const reaches = ( element ) => {
			let isOut = false;
			const onKeyDown = () => ( isOut = true );
			container.addEventListener( 'keydown', onKeyDown );
			element.dispatchEvent(
				new window.KeyboardEvent( 'keydown', {
					key: 'Tab',
					bubbles: true,
				} )
			);
			container.removeEventListener( 'keydown', onKeyDown );
			return isOut;
		};
		// This environment draws nothing.
		const rects = jest
			.spyOn( window.Element.prototype, 'getClientRects' )
			.mockReturnValue( [ {} ] );
		expect(
			reaches( container.querySelector( '.gslider-before-after-title' ) )
		).toBe( false );
		expect(
			reaches(
				[
					...container.querySelectorAll(
						'.gslider-before-after-title'
					),
				].at( -1 )
			)
		).toBe( true );
		rects.mockRestore();
	} );

	it( 'move earlier and later where they stand beside each other', () => {
		const labels = () =>
			toolbar().filter( ( name ) => name.startsWith( 'Move' ) );
		renderThree();
		useCase( 1 );
		expect( labels() ).toEqual( [ 'Move case 2 up', 'Move case 2 down' ] );
		[ 'grid', 'carousel' ].forEach( ( collectionLayout ) => {
			attributes = { ...attributes, collectionLayout };
			render();
			expect( labels() ).toEqual( [
				'Move case 2 earlier',
				'Move case 2 later',
			] );
		} );
		press( 'Move case 2 later' );
		expect( names() ).toEqual( [ 'One', 'Three', 'Two' ] );
	} );

	it( 'let the Tab key go on to the dots of a carousel', () => {
		renderThree( { collectionLayout: 'carousel' } );
		// This environment has no Swiper and draws nothing.
		container.querySelector( '.swiper-pagination' ).innerHTML =
			'<span role="button" tabindex="0"></span>';
		const rects = jest
			.spyOn( window.Element.prototype, 'getClientRects' )
			.mockReturnValue( [ {} ] );
		const onKeyDown = jest.fn();
		container.addEventListener( 'keydown', onKeyDown );
		const tabFrom = ( selector ) =>
			[ ...container.querySelectorAll( selector ) ]
				.at( -1 )
				.dispatchEvent(
					new window.KeyboardEvent( 'keydown', {
						key: 'Tab',
						bubbles: true,
					} )
				);
		tabFrom( '.gslider-before-after-title' );
		expect( onKeyDown ).not.toHaveBeenCalled();
		tabFrom( '.swiper-pagination span' );
		expect( onKeyDown ).toHaveBeenCalledTimes( 1 );
		container.removeEventListener( 'keydown', onKeyDown );
		rects.mockRestore();
	} );

	it( 'tell which one the page leaves out for its middle image', () => {
		const middle = { middleUrl: 'https://example.com/middle.jpg' };
		const hint = () =>
			rows().map(
				( row ) =>
					row.querySelector( '.gslider-before-after-not-shown' ) !==
					null
			);
		renderThree( {
			compareType: 'three',
			items: [ THREE[ 0 ], { ...THREE[ 1 ], ...middle } ],
		} );
		expect( hint() ).toEqual( [ true, false ] );
		// Without any, the page shows both as two images.
		renderThree( { compareType: 'three', items: THREE.slice( 0, 2 ) } );
		expect( hint() ).toEqual( [ false, false ] );
	} );
} );

it( 'has the presets as a menu in the toolbar, also before the images are there', async () => {
	attributes = { ...attributes, compareType: 'fade', beforeLabel: '2019' };
	render();
	const menu = () =>
		container.querySelector( 'nav button[aria-label="Preset"]' );
	await act( async () => menu().click() );
	const entries = [ ...document.querySelectorAll( '[role^="menuitem"]' ) ];
	expect( entries.map( ( { textContent } ) => textContent ) ).toEqual(
		BEFORE_AFTER_PRESETS.map( ( { label } ) => label )
	);
	await act( async () => entries[ 0 ].click() );
	expect( attributes ).toMatchObject( {
		compareType: 'wipe',
		beforeLabel: '2019',
		presetStyle: 'slider',
		presetLayout: 'classic',
	} );

	attributes = { ...attributes, preview: true };
	render();
	expect( menu() ).toBeNull();
} );
