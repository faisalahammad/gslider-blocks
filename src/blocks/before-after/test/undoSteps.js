/**
 * What one Undo takes back, asked from the store of the block editor: it makes
 * a new step for each change it calls persistent.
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
import metadata from '../block.json';
import deprecated from '../deprecated';
import { addItem, duplicateItem, moveItem, removeItem } from '../items';
import save from '../save';
import useChangeImage from '../useChangeImage';
import { registerForTest } from '../../../test/helpers/savedContent';

let change;
/** A second control with the same hook, as the toolbar beside the panel. */
let toolbar;
let root;
let clientId;

const stored = () => select( blockEditorStore ).getBlockAttributes( clientId );

const Control = () => {
	const props = {
		attributes: stored(),
		setAttributes: ( changed ) =>
			dispatch( blockEditorStore ).updateBlockAttributes(
				clientId,
				changed
			),
	};
	change = useChangeImage( props );
	toolbar = useChangeImage( props );
	return null;
};

const render = () =>
	act( () => root.render( createElement( Control, { key: 'control' } ) ) );

/**
 * Makes one change and tells whether it is an undo step of its own.
 *
 * @param {Function} action The change.
 * @return {boolean} True for a step of its own.
 */
const isStep = ( action ) => {
	act( () => {
		action();
	} );
	render();
	return select( blockEditorStore ).isLastBlockChangePersistent();
};

const image = ( id ) => ( {
	id,
	url: `https://example.com/${ id }.jpg`,
	type: 'image',
} );

beforeEach( () => {
	global.IS_REACT_ACT_ENVIRONMENT = true;
	registerForTest( { metadata, attributes, save, deprecated } );
	const block = createBlock( metadata.name );
	clientId = block.clientId;
	dispatch( blockEditorStore ).resetBlocks( [ block ] );
	root = createRoot( document.createElement( 'div' ) );
	render();
} );

afterEach( () => {
	act( () => root.unmount() );
	delete global.IS_REACT_ACT_ENVIRONMENT;
} );

it( 'takes back one choice, one removal, one address and one swap at a time', () => {
	expect( [
		isStep( () => change.chooseImage( 'before', image( 1 ) ) ),
		isStep( () => change.chooseImage( 'before', image( 2 ) ) ),
		isStep( () => change.chooseAddress( 'after', '/a.jpg' ) ),
		isStep( () => change.swapImages() ),
		isStep( () => change.swapImages() ),
		isStep( () => change.storeImage( 'before', null, null ) ),
	] ).toEqual( [ true, true, true, true, true, true ] );
} );

it( 'takes back a whole alt text, and not the change before it', () => {
	isStep( () => change.chooseImage( 'before', image( 1 ) ) );
	expect( [
		isStep( () => change.storeAlt( 'before', 'O' ) ),
		isStep( () => change.storeAlt( 'before', 'Ol' ) ),
		isStep( () => change.storeAlt( 'before', 'Old' ) ),
		isStep( () => change.storeAlt( 'after', 'N' ) ),
		isStep( () => change.storeAlt( 'after', 'Ne' ) ),
		isStep( () => change.swapImages() ),
	] ).toEqual( [ true, false, false, true, false, true ] );
	expect( stored().items[ 0 ] ).toMatchObject( {
		beforeAlt: 'Ne',
		afterAlt: 'Old',
		afterId: 1,
	} );
} );

it( 'ends the typing when another control changes the images', () => {
	isStep( () => change.chooseImage( 'before', image( 1 ) ) );
	expect( [
		isStep( () => change.storeAlt( 'before', 'O' ) ),
		isStep( () => change.storeAlt( 'before', 'Ol' ) ),
		isStep( () => toolbar.swapImages() ),
		isStep( () => change.storeAlt( 'before', 'N' ) ),
		isStep( () => change.storeAlt( 'before', 'Ne' ) ),
	] ).toEqual( [ true, false, true, true, false ] );
} );

it( 'takes back a caption and each credit on its own', () => {
	isStep( () => change.chooseImage( 'before', image( 1 ) ) );
	expect( [
		isStep( () => change.storeText( 'captionHtml', 'A' ) ),
		isStep( () => change.storeText( 'captionHtml', 'A s' ) ),
		isStep( () => change.storeText( 'beforeCredit', 'A' ) ),
		isStep( () => change.storeText( 'beforeCredit', 'An' ) ),
		isStep( () => change.storeText( 'afterCredit', 'B' ) ),
		isStep( () => change.swapImages() ),
	] ).toEqual( [ true, false, true, false, true, true ] );
	expect( stored().items[ 0 ] ).toMatchObject( {
		captionHtml: 'A s',
		beforeCredit: 'B',
		afterCredit: 'An',
	} );
} );

it( 'takes back the way of one handle of a focus point', () => {
	isStep( () => change.chooseImage( 'before', image( 1 ) ) );
	expect( [
		isStep( () => change.storeFocus( 'before', { x: 51, y: 50 }, 'X' ) ),
		isStep( () => change.storeFocus( 'before', { x: 52, y: 50 }, 'X' ) ),
		isStep( () => change.storeFocus( 'before', { x: 52, y: 51 }, 'Y' ) ),
		isStep( () => change.storeFocus( 'before', { x: 52, y: 52 }, 'Y' ) ),
	] ).toEqual( [ true, false, true, false ] );
} );

it( 'takes back each text of the case, each switch and each row of the details on its own', () => {
	isStep( () => change.chooseImage( 'before', image( 1 ) ) );
	const steps = [
		[ () => change.storeText( 'title', 'A' ), true ],
		[ () => change.storeText( 'title', 'A b' ), false ],
		[ () => toolbar.storeText( 'eyebrow', 'C' ), true ],
		[ () => change.storeText( 'textHtml', 'D' ), true ],
		[ () => change.storeText( 'textHtml', '<b>D</b>' ), false ],
		[ () => change.addDetail(), true ],
		[ () => change.addDetail(), true ],
		[ () => change.storeDetail( 1, 'label', 'E' ), true ],
		[ () => change.storeDetail( 1, 'label', 'Ef' ), false ],
		[ () => change.storeDetail( 1, 'value', 'G' ), true ],
		[ () => change.storeDetail( 0, 'value', 'H' ), true ],
		[ () => change.removeDetail( 0 ), true ],
		[ () => change.storeText( 'buttonUrl', '/' ), true ],
		[ () => change.storeText( 'buttonUrl', '/a' ), false ],
		[ () => change.storeSwitch( 'buttonNewTab', true ), true ],
		[ () => change.storeSwitch( 'buttonNewTab', false ), true ],
		[ () => change.storeSwitch( 'buttonNofollow', true ), true ],
		[ () => change.swapImages(), true ],
	];
	expect( steps.map( ( [ action ] ) => isStep( action ) ) ).toEqual(
		steps.map( ( [ , expected ] ) => expected )
	);
	expect( stored().items[ 0 ] ).toMatchObject( {
		afterId: 1,
		eyebrow: 'C',
		title: 'A b',
		textHtml: '<b>D</b>',
		details: [ { label: 'Ef', value: 'G' } ],
		buttonUrl: '/a',
		buttonNewTab: false,
		buttonNofollow: true,
	} );
} );

it( 'takes back one change of the list at a time, and the letters of another case on their own', () => {
	isStep( () => change.chooseImage( 'before', image( 1 ) ) );
	expect( [
		isStep( () => change.storeItems( addItem( stored().items ) ) ),
		isStep( () => change.storeItems( duplicateItem( stored().items, 0 ) ) ),
		isStep( () => change.storeItems( removeItem( stored().items, 1 ) ) ),
		isStep( () => change.changesFor( 0 ).storeText( 'title', 'A' ) ),
		isStep( () => change.changesFor( 1 ).storeText( 'title', 'B' ) ),
		isStep( () => change.changesFor( 1 ).storeText( 'title', 'Bc' ) ),
	] ).toEqual( [ true, true, true, true, true, false ] );
	expect( stored().items.map( ( { title } ) => title ) ).toEqual( [
		'A',
		'Bc',
	] );
} );

it( 'gives an upload to its case after a move, and to nobody after its removal', () => {
	isStep( () => change.chooseImage( 'before', image( 1 ) ) );
	isStep( () => change.storeItems( addItem( stored().items ) ) );
	const { chooseImage } = change.changesFor( 1 );
	isStep( () => change.storeItems( moveItem( stored().items, 1, 0 ) ) );
	isStep( () => chooseImage( 'after', image( 5 ) ) );
	expect( stored().items.map( ( { afterId } ) => afterId ) ).toEqual( [
		5, 0,
	] );
	isStep( () => change.storeItems( removeItem( stored().items, 0 ) ) );
	const left = stored().items;
	isStep( () => chooseImage( 'after', image( 6 ) ) );
	expect( stored().items ).toEqual( left );
} );
