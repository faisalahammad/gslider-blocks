/**
 * The presets and their layouts: what each one sets, and how the panel and the
 * wrapper use them.
 */

/**
 * External dependencies
 */
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';

/**
 * WordPress dependencies
 */
import { store as blockEditorStore } from '@wordpress/block-editor';
import { createBlock } from '@wordpress/blocks';
import { dispatch, select } from '@wordpress/data';

/**
 * Internal dependencies
 */
import attributes from '../attributes';
import casesCarouselAttributes from '../attributes/casesCarouselAttributes';
import metadata from '../block.json';
import deprecated from '../deprecated';
import LayoutControls, {
	layoutUpdates,
} from '../inspector/general/LayoutControls';
import PresetPanel from '../inspector/general/PresetPanel';
import { BEFORE_AFTER_PRESETS, DEFAULT_PRESET, presetStyles } from '../preset';
import { baseStyles, box } from '../presets/baseStyles';
import save from '../save';
import getCustomCss from '../styling';
import variations from '../variations';
import wrapperProps from '../wrapperProps';
import carouselAttributes from '../../../carousel/attributes/carouselAttributes';
import cases from './fixtures/markup/cases.json';
import { registerForTest } from '../../../test/helpers/savedContent';

const defaults = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, definition ] ) => [
		name,
		definition.default,
	] )
);

const layouts = BEFORE_AFTER_PRESETS.flatMap( ( preset ) =>
	preset.layouts.map( ( layout ) => [
		`${ preset.value } ${ layout.value }`,
		preset,
		layout,
	] )
);

const keySet = Object.keys( presetStyles[ DEFAULT_PRESET ] ).sort();

const apply = ( current, layout ) => ( {
	...current,
	...layoutUpdates( [ layout ], layout.value, current ),
} );

/** Two layouts with other values than the defaults, as the later presets have. */
const MADE_UP = [
	{
		value: 'one',
		label: 'One',
		styles: {
			...baseStyles,
			presetStyle: 'made-up',
			presetLayout: 'one',
			compareType: 'fade',
			frameBorderRadiusDesktop: box( '16' ),
		},
	},
	{
		value: 'two',
		label: 'Two',
		styles: {
			...baseStyles,
			presetStyle: 'made-up',
			presetLayout: 'two',
			labelColor: '#111111',
			caseCardPaddingMobile: box( '8' ),
		},
	},
];

describe( 'The list of presets', () => {
	it( 'has the default first, and marks it alone', () => {
		expect( BEFORE_AFTER_PRESETS[ 0 ].value ).toBe( DEFAULT_PRESET );
		expect(
			BEFORE_AFTER_PRESETS.filter( ( { isDefault } ) => isDefault )
		).toEqual( [ BEFORE_AFTER_PRESETS[ 0 ] ] );
	} );

	it( 'has everything the picker shows and sets, and each name once', () => {
		expect( Object.keys( presetStyles ) ).toHaveLength(
			BEFORE_AFTER_PRESETS.length
		);
		BEFORE_AFTER_PRESETS.forEach( ( preset ) => {
			expect( preset.value ).toMatch( /^[a-z0-9-]+$/ );
			expect( preset.label ).toBeTruthy();
			expect( preset.description ).toBeTruthy();
			expect( preset.preview ).toBeTruthy();
			expect( preset.layouts[ 0 ].styles ).toBe( preset.styles );
			expect(
				Object.fromEntries(
					preset.attributes.map( ( { label, value } ) => [
						label,
						value,
					] )
				)
			).toEqual( preset.styles );
			expect(
				new Set( preset.layouts.map( ( { value } ) => value ) ).size
			).toBe( preset.layouts.length );
		} );
	} );
} );

describe( 'A layout', () => {
	it.each( layouts )( 'holds its two names: %s', ( _, preset, layout ) => {
		expect( layout.value ).toMatch( /^[a-z0-9-]+$/ );
		expect( layout.label ).toBeTruthy();
		expect( layout.styles.presetStyle ).toBe( preset.value );
		expect( layout.styles.presetLayout ).toBe( layout.value );
	} );

	it.each( layouts )(
		'sets the one key set, with the types of the defaults: %s',
		( _, preset, { styles } ) => {
			expect( Object.keys( styles ).sort() ).toEqual( keySet );
			keySet.forEach( ( name ) => {
				expect( attributes ).toHaveProperty( name );
				expect( [ name, typeof styles[ name ] ] ).toEqual( [
					name,
					typeof defaults[ name ],
				] );
				expect( [ name, Array.isArray( styles[ name ] ) ] ).toEqual( [
					name,
					Array.isArray( defaults[ name ] ),
				] );
			} );
		}
	);

	it.each( layouts )(
		'has a button to stop its own movement: %s',
		( _, preset, { styles } ) =>
			expect( ! styles.autoSweep || styles.showPauseButton ).toBe( true )
	);

	it.each( [
		...layouts,
		...MADE_UP.map( ( layout ) => [ layout.value, null, layout ] ),
	] )( 'looks the same whatever came before: %s', ( _, preset, layout ) => {
		const alone = apply( defaults, layout );
		[ ...layouts.map( ( entry ) => entry[ 2 ] ), ...MADE_UP ].forEach(
			( before ) =>
				expect( apply( apply( defaults, before ), layout ) ).toEqual(
					alone
				)
		);
	} );

	it( 'starts from the defaults', () => {
		// A post leaves out a value that reads the same as the default.
		Object.entries( baseStyles ).forEach( ( [ name, value ] ) =>
			expect( [ name, JSON.stringify( value ) ] ).toEqual( [
				name,
				JSON.stringify( defaults[ name ] ),
			] )
		);
	} );
} );

describe( 'A block from the inserter', () => {
	const picked = apply( defaults, BEFORE_AFTER_PRESETS[ 0 ].layouts[ 0 ] );

	it( 'is one with the default preset picked, and is named as the block', () => {
		expect( variations ).toHaveLength( 1 );
		const [ { isDefault, title, attributes: values } ] = variations;
		expect( isDefault ).toBe( true );
		expect( title ).toBe( metadata.title );
		expect( { ...defaults, ...values } ).toEqual( picked );
	} );
} );

describe( 'The markup cases of the presets', () => {
	// The browser tests take their pages from the same cases.
	it.each( layouts )(
		'have the values of the layout: %s',
		( name, preset, layout ) => {
			const { blockId, items, ...values } = cases.find(
				( markupCase ) =>
					markupCase.name === `preset-${ name.replace( ' ', '-' ) }`
			).attributes;
			expect( { ...defaults, ...values } ).toEqual(
				apply( defaults, layout )
			);
		}
	);
} );

/**
 * What a preset leaves alone: the author's own, and what no preset may write.
 * Every other attribute is look or layout, and is in `presets/baseStyles.ts`.
 */
const STAYS = [
	// The block and its content.
	/^(blockId|blockStyle|deviceType|preview|items)$/,
	/^(before|middle|after|categoryAll)Label$/,
	/^swapSides$/,
	/^show(Caption|Credits|Eyebrow|Title|Text|Details|Button)$/,
	/^watermark/,
	/^global/,
	// How the two files play depends on what they show.
	/^video(Autoplay|Loop)$/,
	// Which file loads is about speed, and the tag follows the headings of the page.
	/^(imageSize|caseTitleTag)$/,
	// The editor writes it from `handleIcon`, when that changes. A preset that
	// emptied it for an icon that stays would leave the page without the icon.
	/^handleIconHtml$/,
	// Made from the spacing boxes, or the state of a control.
	/(CssStyle|Switcher|Link)$/,
];
/** The shared carousel has many settings: those that no preset needs stay. */
const carousel = { ...carouselAttributes, ...casesCarouselAttributes };
const stays = ( name ) =>
	( name in carousel && ! ( name in baseStyles ) ) ||
	STAYS.some( ( pattern ) => pattern.test( name ) );

describe( 'Every attribute', () => {
	it( 'is set by the presets or stays, so a new one has to choose', () => {
		const undecided = Object.keys( attributes ).filter(
			( name ) => ! keySet.includes( name ) && ! stays( name )
		);
		// Look or layout: add it to `baseStyles`. The author's own: to STAYS.
		expect( undecided ).toEqual( [] );
	} );

	it( 'is not in both', () => {
		expect( keySet.filter( stays ) ).toEqual( [] );
	} );
} );

describe( 'The wrapper', () => {
	const classes = ( names ) =>
		wrapperProps( { ...defaults, blockId: 'one', ...names } ).className;

	// BeforeAfterRendererTest::test_preset() asks PHP for the same names.
	it( 'has the class of the preset and of the layout, as PHP prints them', () => {
		const start = 'gslider-before-after-wrapper one ';
		const slider = `${ start }is-preset-slider has-layout-classic is-type-wipe`;
		expect( classes() ).toBe( slider );
		expect(
			classes( { presetStyle: 'side-by-side', presetLayout: 'cards-2' } )
		).toBe(
			`${ start }is-preset-side-by-side has-layout-cards-2 is-type-wipe`
		);
		[ undefined, '', 'Case', 'a b', 'fade\n', 'x" onclick="y', '%41' ].map(
			( name ) =>
				expect(
					classes( { presetStyle: name, presetLayout: name } )
				).toBe( slider )
		);
		expect( classes( { presetStyle: 'A', presetLayout: 'track' } ) ).toBe(
			`${ start }is-preset-slider has-layout-track is-type-wipe`
		);
	} );
} );

describe( 'The panel', () => {
	let root;
	let container;
	let clientId;
	let writes;
	const stored = () =>
		select( blockEditorStore ).getBlockAttributes( clientId );

	const render = ( Component = PresetPanel, props = {} ) =>
		act( () =>
			root.render(
				createElement( Component, {
					attributes: stored(),
					setAttributes: ( changed ) => {
						dispatch( blockEditorStore ).updateBlockAttributes(
							clientId,
							changed
						);
						writes++;
					},
					openPanel: 'presets',
					onTogglePanel: () => {},
					...props,
				} )
			)
		);

	/** Whether one Undo takes back the last change alone. */
	const isStep = () =>
		select( blockEditorStore ).isLastBlockChangePersistent();

	const change = ( changed ) =>
		dispatch( blockEditorStore ).updateBlockAttributes( clientId, changed );

	const pressed = () =>
		[ ...container.querySelectorAll( '[aria-pressed="true"]' ) ].map(
			( { textContent } ) => textContent
		);

	const options = () =>
		[ ...container.querySelectorAll( 'option' ) ].map(
			( { value } ) => value
		);

	const choose = ( value ) =>
		act( () => {
			const field = container.querySelector( 'select' );
			field.value = value;
			field.dispatchEvent(
				new window.Event( 'change', { bubbles: true } )
			);
		} );

	beforeEach( () => {
		global.IS_REACT_ACT_ENVIRONMENT = true;
		registerForTest( { metadata, attributes, save, deprecated } );
		const block = createBlock( metadata.name );
		clientId = block.clientId;
		dispatch( blockEditorStore ).resetBlocks( [ block ] );
		writes = 0;
		container = document.createElement( 'div' );
		document.body.append( container );
		root = createRoot( container );
	} );

	afterEach( () => {
		act( () => root.unmount() );
		container.remove();
		delete global.IS_REACT_ACT_ENVIRONMENT;
	} );

	it( 'marks Slider with Classic in a new block, and writes nothing', () => {
		render();
		expect( pressed() ).toEqual( [ expect.stringContaining( 'Slider' ) ] );
		expect( options() ).toEqual( [ 'classic', 'editorial' ] );
		expect( writes ).toBe( 0 );
	} );

	it( 'marks none for a preset that left the list, and keeps its values', () => {
		change( { presetStyle: 'gone', compareType: 'fade' } );
		render();
		expect( pressed() ).toEqual( [] );
		expect( writes ).toBe( 0 );
	} );

	it( 'sets a preset in one step, and keeps what is the author’s own', () => {
		const own = {
			items: [ { id: 'a', beforeUrl: '/a.jpg' } ],
			beforeLabel: '2019',
			swapSides: true,
			imageSize: 'large',
			caseTitleTag: 'h2',
			watermarkType: 'text',
			globalClass: 'mine',
		};
		change( {
			...own,
			presetLayout: 'gone',
			compareType: 'filter',
			frameBorderRadiusDesktop: box( '9' ),
			frameBorderRadiusDesktopCssStyle: '9px 9px 9px 9px',
		} );
		render();
		act( () =>
			container.querySelector( '.gslider-preset-selector-card' ).click()
		);
		expect( [ writes, isStep() ] ).toEqual( [ 1, true ] );
		expect( stored() ).toEqual( {
			...apply( defaults, BEFORE_AFTER_PRESETS[ 0 ].layouts[ 0 ] ),
			...own,
		} );
		render();
		expect( writes ).toBe( 1 );
	} );

	it( 'writes the string of a spacing box without an undo step', () => {
		change( { frameBorderRadiusDesktop: box( '9' ) } );
		render();
		expect( stored().frameBorderRadiusDesktopCssStyle ).toBe(
			'9px 9px 9px 9px'
		);
		expect( [ writes, isStep() ] ).toEqual( [ 1, false ] );
	} );

	it( 'lists two layouts, and sets the chosen one in one step', () => {
		change( { ...layoutUpdates( MADE_UP, 'one', stored() ) } );
		expect( stored().frameBorderRadiusDesktopCssStyle ).toBe(
			'16px 16px 16px 16px'
		);
		render( LayoutControls, { layouts: MADE_UP } );
		expect( options() ).toEqual( [ 'one', 'two' ] );
		// It sets the same attributes as the choice before it.
		choose( 'two' );
		expect( [ writes, isStep() ] ).toEqual( [ 1, true ] );
		expect( stored() ).toMatchObject( {
			presetStyle: 'made-up',
			presetLayout: 'two',
			compareType: 'wipe',
			labelColor: '#111111',
			frameBorderRadiusDesktopCssStyle: '',
			caseCardPaddingMobileCssStyle: '8px 8px 8px 8px',
		} );
	} );

	it( 'changes nothing for a layout the preset has not, until one is chosen', () => {
		change( { presetStyle: 'made-up', presetLayout: 'gone' } );
		render( LayoutControls, { layouts: MADE_UP } );
		expect( options() ).toEqual( [ '', 'one', 'two' ] );
		expect( container.querySelector( 'select' ).value ).toBe( '' );
		expect( writes ).toBe( 0 );
		choose( 'one' );
		expect( stored().presetLayout ).toBe( 'one' );
	} );

	it( 'has no control for one layout, or for none', () => {
		render( LayoutControls, { layouts: MADE_UP.slice( 0, 1 ) } );
		expect( container.innerHTML ).toBe( '' );
		render( LayoutControls, { layouts: undefined } );
		expect( container.innerHTML ).toBe( '' );
	} );
} );

describe( 'The open frame of Editorial', () => {
	const css = ( values ) =>
		getCustomCss( {
			...defaults,
			...BEFORE_AFTER_PRESETS[ 0 ].layouts[ 1 ].styles,
			blockId: 'gslider-before-after-test0001',
			...values,
		} );
	const same = ( value ) => ( {
		Desktop: value,
		Tablet: value,
		Mobile: value,
	} );

	it( 'has room for the text the author chose', () => {
		expect(
			css( {
				labelFontSize: same( '30' ),
				labelLineHeight: same( '2' ),
				labelLineHeightUnits: same( 'em' ),
				labelBackgroundColor: '#ffd54a',
			} )
		).toContain(
			'{ --gslider-ba-label-size: 30px; --gslider-ba-label-line: calc(var(--gslider-ba-label-size, 12px) * 2); --gslider-ba-label-pad: 4px; }'
		);
	} );

	it( 'has smaller corners inside of a border', () => {
		const border = {
			frameBorderRadiusDesktopCssStyle: '24px 24px 24px 24px',
			frameBorderDesktopCssStyle: '10px 0 10px 4px',
		};
		expect( css( border ) ).not.toContain( 'inner-corners' );
		expect( css( { ...border, frameBorder: 'solid' } ) ).toContain(
			'--gslider-ba-inner-corners: max(0px, 24px - 4px) max(0px, 24px - 0px) max(0px, 24px - 0px) max(0px, 24px - 4px) / max(0px, 24px - 10px)'
		);
	} );

	it( 'has its row below the border, which can differ at the top', () => {
		const border = { frameBorderDesktopCssStyle: '4px 0 40px 0' };
		expect( css( border ) ).not.toContain( 'border-below' );
		expect( css( { ...border, frameBorder: 'solid' } ) ).toContain(
			'--gslider-ba-border-below: 40px;'
		);
	} );

	it( 'gives the switch of Fade the border it stands above', () => {
		const values = {
			...BEFORE_AFTER_PRESETS[ 1 ].layouts[ 1 ].styles,
			frameBorderDesktopCssStyle: '4px 0 40px 0',
		};
		expect( css( values ) ).not.toContain( 'border-below' );
		expect( css( { ...values, frameBorder: 'solid' } ) ).toContain(
			'--gslider-ba-border-below: 40px;'
		);
	} );

	it( 'keeps the switch of Fade inside of a frame with a largest width', () => {
		expect(
			css( {
				...BEFORE_AFTER_PRESETS[ 1 ].layouts[ 1 ].styles,
				frameMaxWidth: same( '60' ),
				frameMaxWidthUnits: same( '%' ),
			} )
		).toContain( '--gslider-ba-frame-width: min(100%, 60%);' );
	} );

	it.each( [
		{ compareType: 'curve' },
		{ compareType: 'filter' },
		{ labelPosition: 'start' },
		{ contentLayout: 'hero' },
		{ presetLayout: 'classic' },
	] )( 'is closed with %j', ( values ) => {
		expect( css( values ) ).not.toContain( '--gslider-ba-label-size' );
	} );
} );
