/**
 * Opens old content the way the editor does. A site can hold markup of every
 * version since 1.1.6, the first one with an Image Slider.
 *
 * Where the files in fixtures/content come from, see `origin` in its manifest:
 *
 * - `post`: made for this test, no page of a customer. The release from
 *   WordPress.org ran on a new, throwaway WordPress site. The slider was set up
 *   in its block editor and saved once. No later version had opened the page.
 *   The address of that site is replaced by example.com, nothing else.
 * - `pattern`: the slider of a pattern file, as it was in the tag of that
 *   version, with fixed addresses in place of the PHP ones.
 * - `synthetic`: printed once from the save() of a deprecated version. It
 *   protects that version from later edits. It does not prove that a release
 *   wrote it like that.
 * - `filtered`: what WordPress 6.6 stored when an Author saved a case of
 *   fixtures/save or a `post`. Its filter took attributes and icons out. It
 *   changed the links of every user, `links-administrator` shows that.
 *
 * How to add a deprecation:
 *
 * a) Before save.tsx changes, copy every file of fixtures/save to
 *    fixtures/content as `<label>-<case>.html`, with `savedWith` set to the last
 *    version that prints the old markup. Set `expects` to `deprecated` for these
 *    and for each older entry that still says `current`. The copy may come in
 *    an earlier pull request, with `current`. The change to `deprecated` belongs
 *    to the pull request that changes save.tsx.
 * b) Add the new version at the front of `versions` in the deprecated file. When
 *    the change gives an attribute another type, the version gets a copy of the
 *    attributes it needs. The copy without icons is added by itself.
 * c) Delete the files in fixtures/save and in fixtures/content/resaved. The
 *    tests write them again from the new save(). Read each change in review.
 * d) Never edit a file of old content, only its entry in the manifest.
 */

/**
 * External dependencies
 */
const fs = require( 'fs' );
const path = require( 'path' );

/**
 * WordPress dependencies
 */
import { getBlockType, getSaveContent } from '@wordpress/blocks';

/**
 * Internal dependencies
 */
import iconLibrary from '../../../../assets/icon-library/font-awesome.json';
import attributes from '../attributes';
import metadata from '../block.json';
import deprecated from '../deprecated';
import save from '../save';
import manifest from './fixtures/content/manifest.json';
import { expectFrozenFile } from '../../../test/helpers/frozenFile';
import {
	openSavedContent,
	registerForTest,
	serializedBlock,
} from '../../../test/helpers/savedContent';

const FOLDER = path.join( __dirname, 'fixtures', 'content' );

const read = ( file ) =>
	fs.readFileSync( path.join( FOLDER, file ), 'utf8' ).trim();

/**
 * The HTML between the comments of a block. A space at the end of a class
 * makes no difference to the editor, and older versions wrote one.
 *
 * @param {string} content A serialized block.
 * @return {string} Its HTML.
 */
const markupOf = ( content ) =>
	content
		.replace( /^<!-- wp:.*? -->\n/, '' )
		.replace( /\n<!-- \/wp:.*? -->$/, '' )
		.replace( /(class="[^"]*?) +"/g, '$1"' );

/**
 * The settings the page starts the slider with.
 *
 * @param {string} content A serialized block.
 * @return {Object} Settings.
 */
const sliderSettingsOf = ( content ) => {
	const element = document.createElement( 'div' );
	element.innerHTML = markupOf( content );
	return JSON.parse( element.firstElementChild.dataset.swiperSettings );
};

describe( 'Old content of the Image Slider', () => {
	beforeAll( () => {
		// Where save() looks for the icons.
		window.gsliderSavedIcons = { library: iconLibrary, hasRequested: true };
		registerForTest( { metadata, attributes, save, deprecated } );
	} );

	afterAll( () => {
		delete window.gsliderSavedIcons;
	} );

	it( 'has an entry for each file', () => {
		expect( manifest.map( ( { file } ) => file ).sort() ).toEqual(
			fs
				.readdirSync( FOLDER )
				.filter( ( file ) => file.endsWith( '.html' ) )
				.sort()
		);
	} );

	it.each( manifest )( 'opens $file', ( { file } ) => {
		const { isValid, issues } = openSavedContent( read( file ) );
		expect( { isValid, issues: isValid ? [] : issues } ).toEqual( {
			isValid: true,
			issues: [],
		} );
	} );

	it.each( manifest.filter( ( { expects } ) => expects === 'current' ) )(
		'prints $file as it is',
		( { file } ) => {
			const content = read( file );
			expect( markupOf( openSavedContent( content ).resaved ) ).toBe(
				markupOf( content )
			);
		}
	);

	const old = manifest.filter( ( { expects } ) => expects === 'deprecated' );

	it.each( old )(
		'migrates $file to the frozen content, with the same slider settings',
		( { file } ) => {
			const content = read( file );
			const { resaved } = openSavedContent( content );
			expect( sliderSettingsOf( resaved ) ).toEqual(
				sliderSettingsOf( content )
			);
			expectFrozenFile( path.join( FOLDER, 'resaved', file ), resaved );
		}
	);

	it.each( [
		[ '1.1.9-lightbox.html', true ],
		[ '1.1.9-lightbox-no-images.html', true ],
		[ '1.1.9-icon-arrows.html', false ],
		[ 'synthetic-no-images-lightbox.html', true ],
		[ 'synthetic-v1_2_1.html', true ],
		[ 'synthetic-v1_2_0.html', false ],
	] )( 'gives %s a lightbox setting for each device', ( file, isOn ) => {
		expect(
			openSavedContent( read( file ) ).attributes.enableLightbox
		).toEqual( { Desktop: isOn, Tablet: isOn, Mobile: isOn } );
	} );

	// Up to 1.2.0 a gap of 0, the default, was shown as 20 on desktops and
	// tablets. From 1.2.1 on a 0 is a 0.
	it.each( [
		[ '1.1.6-default.html', 20, 20, 0 ],
		[ '1.1.9-default.html', 20, 20, 0 ],
		[ '1.1.9-gap.html', 30, 25, 15 ],
		[ '1.2.0-default.html', 20, 20, 0 ],
		[ '1.2.1-default.html', 0, 0, 0 ],
		[ '1.2.3-default.html', 0, 0, 0 ],
		[ 'synthetic-v1_1_5-gap-0.html', 20, 20, 0 ],
		[ 'synthetic-v1_1_6-gap-desktop-0.html', 20, 25, 15 ],
		[ 'synthetic-v1_1_6-gap-tablet-0.html', 30, 20, 15 ],
		[ 'synthetic-v1_1_6-gap-no-desktop.html', 20, 20, 5 ],
		[ 'synthetic-v1_1_6-gap-no-tablet.html', 20, 20, 5 ],
		[ 'synthetic-v1_1_6-gap-set.html', 30, 25, 15 ],
		[ 'synthetic-v1_2_0-gap-0.html', 0, 0, 0 ],
	] )( 'gives %s the gap its page has shown', ( file, ...gap ) => {
		const [ Desktop, Tablet, Mobile ] = gap;
		expect(
			openSavedContent( read( file ) ).attributes.carouselPerColumnGap
		).toEqual( { Desktop, Tablet, Mobile } );
	} );

	it.each( manifest )(
		'puts only what the user typed into the class field of $file',
		( { file } ) => {
			expect(
				openSavedContent( read( file ) ).attributes.className
			).toBe( file === '1.2.1-typed.html' ? 'my-class' : undefined );
		}
	);

	// 1.2.0 had no field for it, so the class was added to the HTML.
	it.each( [
		'1.1.9-default.html',
		'1.2.0-no-dots.html',
		'1.2.0-gap-no-dots.html',
		'synthetic-v1_1_7.html',
		'synthetic-v1_2_0.html',
	] )( 'keeps a class that was added to %s', ( file ) => {
		const content = read( file ).replace(
			'<div class="',
			'<div class="my-class '
		);
		const { isValid, attributes: opened } = openSavedContent( content );
		expect( isValid ).toBe( true );
		expect( opened.className ).toBe( 'my-class' );
	} );

	it( 'leaves a class alone that is already in the field', () => {
		const content = read( '1.2.0-gap-no-dots.html' ).replace(
			'{"blockId"',
			'{"className":"has-pagination","blockId"'
		);
		const {
			isValid,
			attributes: opened,
			resaved,
		} = openSavedContent( content );
		expect( content ).toContain( '"className"' );
		expect( isValid ).toBe( true );
		expect( opened.className ).toBe( 'has-pagination' );
		expect( openSavedContent( resaved ).attributes.className ).toBe(
			'has-pagination'
		);
	} );

	it.each( [
		[ '1.1.6-wide.html', 'wide' ],
		[ '1.1.6-gap-wide.html', 'full' ],
		[ '1.2.0-wide.html', 'wide' ],
		[ '1.2.1-wide.html', 'wide' ],
	] )( 'keeps the width of %s', ( file, align ) => {
		expect( openSavedContent( read( file ) ).attributes.align ).toBe(
			align
		);
	} );

	// WordPress before 7.1 takes this out of what an Author saves. The `filtered`
	// files show that a real one does.
	it.each( manifest.filter( ( { origin } ) => origin !== 'filtered' ) )(
		'reads $file the same after WordPress filtered it',
		( { file } ) => {
			const content = read( file );
			const filtered = content
				.replaceAll( ' tabindex="0"', '' )
				.replace( /<svg.*?<\/svg>/gs, '' );
			const opened = openSavedContent( filtered );
			expect( opened.isValid ).toBe( true );
			expect( opened.attributes ).toEqual(
				openSavedContent( content ).attributes
			);
		}
	);

	it( 'stays valid when the same user saves it again and again', () => {
		const file = 'filtered-wp66-arrows-inside-default.html';
		const { resaved } = openSavedContent( read( file ) );
		expect( resaved ).toContain( ' tabindex="0"' );
		const again = openSavedContent(
			resaved.replaceAll( ' tabindex="0"', '' )
		);
		expect( again.isValid ).toBe( true );
		expect( again.resaved ).toBe( resaved );
	} );

	it.each( [ 'slow-zoom-in', 'slow-zoom-out-autoplay' ] )(
		'keeps the zoom of %s when WordPress filtered it',
		( name ) => {
			const content = fs
				.readFileSync(
					path.join( __dirname, 'fixtures/save', `${ name }.html` ),
					'utf8'
				)
				.trim();
			const opened = openSavedContent(
				content.replaceAll( ' tabindex="0"', '' )
			);
			expect( opened.isValid ).toBe( true );
			expect( opened.attributes.kenBurnsEffect ).toMatch( /^(in|out)$/ );
			expect( opened.resaved ).toBe( content );
		}
	);

	it.each( [ 'play-pause', 'play-pause-with-arrows' ] )(
		'keeps the button of %s when WordPress filtered it',
		( name ) => {
			const content = fs
				.readFileSync(
					path.join( __dirname, 'fixtures/save', `${ name }.html` ),
					'utf8'
				)
				.trim();
			const opened = openSavedContent(
				content
					.replaceAll( ' tabindex="0"', '' )
					.replace( /<svg.*?<\/svg>/gs, '' )
			);
			expect( opened.isValid ).toBe( true );
			expect( opened.attributes.showPlayPause ).toBe( true );
			expect( opened.resaved ).toBe( content );
		}
	);

	// WordPress 6.6 and older add noopener to each link with a target.
	it.each(
		[
			[ 'nofollow', 'nofollow noopener' ],
			[ '', 'noopener' ],
			[ 'noreferrer', 'noreferrer noopener' ],
			[ 'noopener noreferrer', 'noopener noreferrer' ],
			[ ' nofollow  sponsored nofollow ', 'nofollow sponsored noopener' ],
		].flatMap( ( rels ) => [
			[ ...rels, '_blank' ],
			[ ...rels, '_self' ],
		] )
	)(
		'keeps the rel "%s" when it is stored as "%s", target %s',
		( ...link ) => {
			const [ imageLinkRel, stored, imageLinkTarget ] = link;
			const content = serializedBlock( metadata.name, {
				blockId: 'gslider-image-slider-test0001',
				images: [
					{
						id: 1,
						url: 'https://example.com/one.jpg',
						alt: 'One',
						link: 'https://example.com/page',
					},
				],
				enableimageLinks: true,
				imageLinkRel,
				imageLinkTarget,
			} );
			const changed = content.replace(
				/ rel="[^"]*"/,
				` rel="${ stored }"`
			);
			expect( changed ).toContain( ` rel="${ stored }"` );

			const opened = openSavedContent( changed );
			expect( opened.isValid ).toBe( true );
			expect( opened.attributes.imageLinkRel ).toBe( imageLinkRel );
			expect( opened.resaved ).toBe( content );
		}
	);

	it( 'has a version with noopener for each one that prints links', () => {
		const attributesWithLink = {
			...Object.fromEntries(
				Object.entries( attributes ).map( ( [ name, schema ] ) => [
					name,
					schema.default,
				] )
			),
			enableLightbox: false,
			enableimageLinks: true,
			imageLinkRel: 'nofollow',
			images: [ { id: 1, url: 'a.jpg', link: 'https://example.com' } ],
		};
		const printed = [ { save }, ...deprecated ].map( ( version ) =>
			getSaveContent(
				{ ...getBlockType( metadata.name ), ...version },
				attributesWithLink
			)
		);
		const without = printed.filter( ( html ) =>
			html.includes( ' rel="nofollow"' )
		);
		expect( without ).toHaveLength( printed.length / 2 );
		expect( printed.slice( without.length ) ).toEqual(
			without.map( ( html ) =>
				html.replace( ' rel="nofollow"', ' rel="nofollow noopener"' )
			)
		);
	} );
} );
