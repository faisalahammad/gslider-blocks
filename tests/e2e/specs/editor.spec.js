/**
 * The blocks in the block editor.
 */
const { readFileSync } = require( 'fs' );
const path = require( 'path' );
const { test, expect } = require( '../slider' );
const { failures } = require( '../known-filtered-failures.json' );

// One after another: a site that serves two editors at once is slower than one
// that serves them in turn. In CI the workflow sees to that, with one worker, so
// that it can split the file over two machines.
if ( ! process.env.CI ) {
	test.describe.configure( { mode: 'default' } );
}

/** Name of every block a user can insert. */
const BLOCKS = [
	'base',
	'flexi-content',
	'image-slider',
	'logo-carousel',
	'news-ticker',
	'post-carousel',
	'product-carousel',
	'testimonial',
];

const signIn = async ( page, user = 'e2e' ) => {
	// The styles of WooCommerce's own blocks are some 1,400 requests. While
	// they fill the queue, the browser drops others, a save among them.
	await page.route(
		/\/woocommerce\/assets\/client\/blocks\/.*\.css/,
		( route ) => route.fulfill( { contentType: 'text/css', body: '' } )
	);
	// One of the two users that tests/e2e/site/seed.php adds. Not through the form: it moves
	// the focus to its first field after a moment, and a password typed just
	// then ends up there.
	const login = await page.request.post( '/wp-login.php', {
		form: { log: user, pwd: 'e2e-local-only' },
		maxRedirects: 0,
	} );
	expect( login.status(), 'signed in' ).toBe( 302 );
};

const openEditor = async ( page, url ) => {
	await signIn( page );
	await page.goto( url );
	await editorReady( page );
};

const editorReady = async ( page ) => {
	await page.waitForFunction(
		() =>
			window.wp?.data
				?.select( 'core/editor' )
				?.__unstableIsEditorReady?.() &&
			window.wp.blocks.getBlockType( 'gslider-blocks/base' )
	);
	await page.evaluate( () =>
		window.wp.data
			.dispatch( 'core/preferences' )
			.set( 'core/edit-post', 'welcomeGuide', false )
	);
};

for ( const block of BLOCKS ) {
	test( `${ block } can be added, saved and opened again`, async ( {
		page,
	} ) => {
		await openEditor( page, '/wp-admin/post-new.php?post_type=page' );

		await page.evaluate( ( name ) => {
			const { createBlock } = window.wp.blocks;
			window.wp.data
				.dispatch( 'core/block-editor' )
				.insertBlock( createBlock( `gslider-blocks/${ name }` ) );
		}, block );

		const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
		const inCanvas = canvas.locator(
			`[data-type="gslider-blocks/${ block }"]`
		);
		const warning = canvas.locator( '.block-editor-warning' );
		await expect( inCanvas ).toBeVisible();
		await expect( warning ).toHaveCount( 0 );

		const { id, error } = await page.evaluate( async () => {
			const { dispatch, select } = window.wp.data;
			dispatch( 'core/editor' ).editPost( {
				title: 'New slider',
				status: 'publish',
			} );
			await dispatch( 'core/editor' ).savePost();
			const postId = select( 'core/editor' ).getCurrentPostId();
			return {
				id: postId,
				error: select( 'core' ).getLastEntitySaveError(
					'postType',
					'page',
					postId
				)?.message,
			};
		} );
		expect( error, 'the page is saved' ).toBeUndefined();

		await page.goto( `/wp-admin/post.php?post=${ id }&action=edit` );
		await editorReady( page );
		await expect( inCanvas ).toBeVisible();
		await expect( warning ).toHaveCount( 0 );
	} );
}

test( 'a new testimonial has the spacing its settings show, a saved one keeps its own', async ( {
	page,
} ) => {
	// Wide enough for the canvas to use the desktop spacing.
	await page.setViewportSize( { width: 1800, height: 900 } );
	await openEditor( page, '/wp-admin/post-new.php?post_type=page' );

	// A testimonial from before: it was saved without the default spacing.
	await page.evaluate( async () => {
		const [ saved ] = await window.wp.apiFetch( {
			path: '/wp/v2/pages?slug=testimonial&context=edit&_fields=content',
		} );
		const { createBlock, parse } = window.wp.blocks;
		window.wp.data
			.dispatch( 'core/block-editor' )
			.insertBlocks( [
				...parse( saved.content.raw ),
				createBlock( 'gslider-blocks/testimonial' ),
			] );
	} );

	const testimonials = page
		.frameLocator( 'iframe[name="editor-canvas"]' )
		.locator( '[data-type="gslider-blocks/testimonial"]' );
	await expect( testimonials ).toHaveCount( 2 );
	const content = ( index ) =>
		testimonials
			.nth( index )
			.locator( '.gslider-content-inner-wrapper' )
			.first();
	const title = ( index ) =>
		testimonials
			.nth( index )
			.locator( '.gslider-testimonial-title' )
			.first();

	await expect( content( 1 ) ).toHaveCSS( 'padding', '30px' );
	await expect( title( 1 ) ).toHaveCSS( 'margin-bottom', '12px' );

	await expect( content( 0 ) ).toHaveCSS( 'padding', '0px' );
	await expect( title( 0 ) ).not.toHaveCSS( 'margin-bottom', '12px' );
} );

test( 'a new base slider has the tablet padding its settings show, a saved one keeps its own', async ( {
	page,
} ) => {
	// At this width the canvas uses the tablet spacing.
	await page.setViewportSize( { width: 1280, height: 900 } );
	// A post: a new page can open a list of patterns that covers the settings.
	await openEditor( page, '/wp-admin/post-new.php' );

	// A slider from before: it was saved without the default padding.
	await page.evaluate( async () => {
		const [ saved ] = await window.wp.apiFetch( {
			path: '/wp/v2/pages?slug=base&context=edit&_fields=content',
		} );
		const { createBlock, parse } = window.wp.blocks;
		const { insertBlocks, insertBlock } =
			window.wp.data.dispatch( 'core/block-editor' );
		insertBlocks( parse( saved.content.raw ), 0, '', false );
		// Not selected, so its settings are not loaded.
		insertBlock( createBlock( 'gslider-blocks/base' ), 1, '', false );
	} );

	const sliders = page
		.frameLocator( 'iframe[name="editor-canvas"]' )
		.locator( '[data-type="gslider-blocks/base"]' );
	await expect( sliders ).toHaveCount( 2 );
	const content = ( index ) =>
		sliders
			.nth( index )
			.locator( '.gslider-content-inner-wrapper' )
			.first();

	await expect( content( 1 ) ).toHaveCSS( 'padding', '20px' );
	await expect( content( 0 ) ).toHaveCSS( 'padding', '30px' );

	// Loading the settings of the saved one changes nothing.
	await page.evaluate( () => {
		const { select, dispatch } = window.wp.data;
		const [ saved ] = select( 'core/block-editor' ).getBlocks();
		dispatch( 'core/block-editor' ).selectBlock( saved.clientId );
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	await expect(
		page
			.locator( '.block-editor-block-inspector' )
			.getByRole( 'button', { name: 'Slider Items', exact: true } )
	).toBeVisible();
	await expect( content( 0 ) ).toHaveCSS( 'padding', '30px' );
} );

/**
 * Parses every page of the site as the editor does when it opens one.
 *
 * @param {import('@playwright/test').Page} page An open editor.
 * @return {Promise<Object[]>} One entry per block of the plugin and per invalid
 *                             block, with the first difference between the stored
 *                             markup and what save() prints.
 */
const parseSavedPages = ( page ) =>
	page.evaluate( async () => {
		const { parse, getBlockType, getSaveContent } = window.wp.blocks;
		const pages = [];
		for ( let number = 1, total = 1; number <= total; number++ ) {
			const response = await window.wp.apiFetch( {
				path: `/wp/v2/pages?per_page=100&page=${ number }&context=edit&_fields=slug,content`,
				parse: false,
			} );
			total = Number( response.headers.get( 'X-WP-TotalPages' ) );
			pages.push( ...( await response.json() ) );
		}

		const flatten = ( blocks ) =>
			blocks.flatMap( ( block ) => [
				block,
				...flatten( block.innerBlocks ),
			] );
		const firstDifference = ( { name, attributes, originalContent } ) => {
			if ( ! getBlockType( name ) || ! originalContent ) {
				return '';
			}
			// WordPress stores `<img />`, save() prints `<img/>`; both are valid.
			const stored = originalContent.trim().replaceAll( ' />', '/>' );
			const printed = getSaveContent( name, attributes ).trim();
			let at = 0;
			while ( at < stored.length && stored[ at ] === printed[ at ] ) {
				at++;
			}
			const cut = ( text ) =>
				text.slice( Math.max( 0, at - 40 ), at + 60 );
			return `stored "${ cut( stored ) }", save() prints "${ cut(
				printed
			) }"`;
		};

		return pages.flatMap( ( { slug, content } ) =>
			flatten( parse( content.raw ) )
				.filter(
					( { name, isValid } ) =>
						! isValid || name?.startsWith( 'gslider-blocks/' )
				)
				.map( ( block ) => ( {
					slug,
					name: block.name,
					isValid: block.isValid,
					difference: block.isValid ? '' : firstDifference( block ),
				} ) )
		);
	} );

const FILTERED = 'filtered-';

test( 'saved sliders and patterns are still valid', async ( { page } ) => {
	await openEditor( page, '/wp-admin/post-new.php?post_type=page' );

	const blocks = ( await parseSavedPages( page ) ).filter(
		( { slug } ) => ! slug.startsWith( FILTERED )
	);

	expect(
		blocks
			.filter( ( { isValid } ) => ! isValid )
			.map( ( { slug, name } ) => `${ slug }: ${ name }` )
	).toEqual( [] );
	expect(
		blocks.filter( ( { name } ) => name?.startsWith( 'gslider-blocks/' ) )
			.length
	).toBeGreaterThan( 30 );
} );

/** The WordPress version of the test site, as in `site/server.mjs`. */
const WP_VERSION =
	process.env.E2E_WP ||
	require( '../../../.wp-env.json' ).core.split( '#' )[ 1 ];

/**
 * @param {string} range A range such as "<7.1".
 * @return {boolean} Whether the WordPress of the test site is in it.
 */
const isInRange = ( range ) => {
	const [ , limit ] = range.match( /^<(\d+\.\d+)$/ ) ?? [];
	if ( ! limit ) {
		throw new Error( `known-filtered-failures.json: range "${ range }"` );
	}
	// "latest" and "nightly" are newer than every limit.
	return (
		/^\d/.test( WP_VERSION ) &&
		WP_VERSION.localeCompare( limit, 'en', { numeric: true } ) < 0
	);
};

const knownFailures = failures.filter( ( { wordpress } ) =>
	isInRange( wordpress )
);

test( 'sliders saved without unfiltered_html are still valid', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php?post_type=page' );

	const blocks = ( await parseSavedPages( page ) )
		.filter( ( { slug } ) => slug.startsWith( FILTERED ) )
		.map( ( block ) => ( {
			...block,
			name: block.slug.slice( FILTERED.length ),
		} ) );

	// Every case that site/server.mjs wrote down is there, once.
	const cases = Object.keys(
		JSON.parse(
			readFileSync(
				path.join( __dirname, '../artifacts/site/filtered.json' ),
				'utf8'
			)
		)
	);
	expect( blocks.map( ( { name } ) => name ).sort() ).toEqual( cases.sort() );

	const known = knownFailures.map( ( entry ) => entry.case );
	const invalid = blocks.filter( ( { isValid } ) => ! isValid );
	expect(
		invalid
			.filter( ( { name } ) => ! known.includes( name ) )
			.map( ( { name, difference } ) => `${ name }: ${ difference }` ),
		'invalid, and not in known-filtered-failures.json'
	).toEqual( [] );
	expect(
		known.filter(
			( name ) => ! invalid.some( ( block ) => block.name === name )
		),
		'valid: take these out of known-filtered-failures.json'
	).toEqual( [] );
} );

test( 'an Author saves a filtered slider again', async ( { page } ) => {
	const failure = knownFailures.find(
		( entry ) => entry.case === 'image-slider-arrows-inside-default'
	);
	test.skip( !! failure, `Known failure: ${ failure?.issue }` );

	await signIn( page, 'e2e-author' );
	await page.goto( '/wp-admin/edit.php?s=filtered-author-draft' );
	await page
		.getByRole( 'link', { name: 'filtered-author-draft' } )
		.first()
		.click();
	await editorReady( page );

	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const slider = canvas.locator(
		'[data-type="gslider-blocks/image-slider"]'
	);
	const warning = canvas.locator( '.block-editor-warning' );
	await expect( slider ).toBeVisible();
	await expect( warning ).toHaveCount( 0 );

	const saved = await page.evaluate( async () => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/editor' ).editPost( { title: 'Saved again' } );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).didPostSaveRequestSucceed();
	} );
	expect( saved, 'the post is saved' ).toBe( true );

	await page.reload();
	await editorReady( page );
	await expect( slider ).toBeVisible();
	await expect( warning ).toHaveCount( 0 );
	expect(
		await page.evaluate( () =>
			window.wp.data
				.select( 'core/editor' )
				.getEditedPostAttribute( 'title' )
		)
	).toBe( 'Saved again' );
} );

test( 'an icon can be removed, and undo works for icons and shadows', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/testimonial', {
				showQuoteIcon: true,
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );

	const attribute = ( name ) =>
		page.evaluate(
			( key ) =>
				window.wp.data.select( 'core/block-editor' ).getSelectedBlock()
					?.attributes[ key ],
			name
		);
	const history = ( step ) =>
		page.evaluate(
			( name ) => window.wp.data.dispatch( 'core/editor' )[ name ](),
			step
		);
	const settings = page.locator( '.block-editor-block-inspector' );
	const button = ( name ) =>
		settings.getByRole( 'button', { name, exact: true } );
	await expect
		.poll( () => attribute( 'blockStyle' ), 'the block is ready' )
		.toBeTruthy();

	await button( 'Quote Icon' ).click();
	const picker = settings.locator( '.gslider_icon_picker' );
	await expect( picker.locator( '.remove' ) ).toBeVisible();
	await picker.locator( '.remove' ).click();
	await expect( page.getByText( 'Icon Library' ) ).toBeHidden();
	await expect( picker.locator( '.remove' ) ).toBeHidden();
	expect( await attribute( 'quoteIcon' ) ).toBe( '' );
	await history( 'undo' );
	await expect( picker.locator( '.remove' ) ).toBeVisible();
	expect( await attribute( 'quoteIcon' ) ).toBe( 'quote-left' );

	await settings.getByRole( 'tab', { name: 'Advanced' } ).click();
	await button( 'Border and Shadow' ).click();
	await settings
		.locator( '.gslider-box-shadow-icon-dropdown .color-ball' )
		.click();
	const blur = page.getByRole( 'spinbutton', { name: 'Blur' } );
	await blur.fill( '20' );
	const shadow = async () => [
		await attribute( 'globalBoxShadowValues' ),
		await attribute( 'globalBoxShadowCssValue' ),
	];
	const changed = [ [ 0, 0, 20 ], '0px 0px 20px' ];
	await expect.poll( shadow ).toEqual( changed );
	await history( 'undo' );
	await expect( blur ).not.toHaveValue( '20' );
	expect( await shadow() ).toEqual( [ [], '' ] );
	await history( 'redo' );
	await expect( blur ).toHaveValue( '20' );
	expect( await shadow() ).toEqual( changed );
} );

test( 'undo takes back a style change in every block', async ( { page } ) => {
	await openEditor( page, '/wp-admin/post-new.php' );

	const kept = [];
	for ( const block of [ ...BLOCKS, 'flexi-content-item' ] ) {
		const id = await page.evaluate( ( name ) => {
			const { createBlock } = window.wp.blocks;
			const { dispatch } = window.wp.data;
			const added = createBlock( `gslider-blocks/${ name }` );
			dispatch( 'core/block-editor' ).resetBlocks( [] );
			dispatch( 'core/block-editor' ).insertBlock(
				name === 'flexi-content-item'
					? createBlock( 'gslider-blocks/flexi-content', {}, [
							added,
					  ] )
					: added
			);
			return added.clientId;
		}, block );
		const color =
			block === 'flexi-content-item'
				? 'sliderItemNormalClassicColor'
				: 'globalNormalClassicColor';
		const attributes = () =>
			page.evaluate(
				( clientId ) =>
					window.wp.data
						.select( 'core/block-editor' )
						.getBlockAttributes( clientId ),
				id
			);
		const style = async () => ( await attributes() ).blockStyle;
		await expect.poll( style ).toBeTruthy();
		const before = ( await attributes() )[ color ];

		await page.evaluate(
			( [ clientId, name ] ) =>
				window.wp.data
					.dispatch( 'core/block-editor' )
					.updateBlockAttributes( clientId, { [ name ]: '#abcdef' } ),
			[ id, color ]
		);
		await expect.poll( style ).toContain( '#abcdef' );
		await page.evaluate( () =>
			window.wp.data.dispatch( 'core/editor' ).undo()
		);
		if ( ( await attributes() )[ color ] !== before ) {
			kept.push( block );
			continue;
		}
		await expect.poll( style ).not.toContain( '#abcdef' );
	}
	expect( kept, 'blocks that keep the change' ).toEqual( [] );
} );

test( 'the font control shows the stored font, the color control the right labels', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/post-carousel' )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const attribute = ( name ) =>
		page.evaluate(
			( key ) =>
				window.wp.data.select( 'core/block-editor' ).getSelectedBlock()
					?.attributes[ key ],
			name
		);
	const settings = page.locator( '.block-editor-block-inspector' );
	const panel = ( name ) =>
		settings.getByRole( 'button', { name, exact: true } );
	await expect
		.poll( () => attribute( 'blockStyle' ), 'the block is ready' )
		.toBeTruthy();
	await settings.getByRole( 'tab', { name: 'Style' } ).click();

	// The Title panel colors text, so it brings its own labels
	const labels = settings.locator(
		'.gslider-bg-tab-panel .components-base-control__label'
	);
	const hover = settings
		.locator( '.gslider-bg-tab-panel' )
		.getByRole( 'tab', {
			name: 'Hover',
		} );
	await panel( 'Title' ).click();
	await expect( labels ).toHaveText( [ 'Color Type', 'Color' ] );
	await hover.click();
	await expect( labels ).toHaveText( [ 'Color Type', 'Hover Color' ] );

	const family = page.locator( '.gslider-setting-typography-family' );
	const pick = async ( name ) => {
		await family.locator( 'input' ).first().fill( name );
		await family.getByRole( 'option', { name, exact: true } ).click();
	};
	await settings.locator( '.gslider-setting-typography button' ).click();
	await pick( 'Roboto' );
	await expect( family ).toContainText( 'Roboto' );
	expect( await attribute( 'postTitleFontFamily' ) ).toBe( 'Roboto' );
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).undo()
	);
	await expect( family ).toContainText( 'Default' );
	expect( await attribute( 'postTitleFontFamily' ) ).toBe( '' );

	await pick( 'Lato' );
	await expect.poll( () => attribute( 'blockStyle' ) ).toContain( 'Lato' );
	// Lato has no 600, the weight a new title has: it stays in the list
	const weights = page
		.locator( '.gslider-setting-typography-popup .gslider-select-control' )
		.filter( { hasText: 'Weight' } )
		.locator( 'option' );
	await expect( weights ).toHaveText( [
		'Default',
		'600',
		'100',
		'300',
		'400',
		'700',
		'900',
	] );

	// A preset can bring fonts that are not in the list
	const stack = 'Georgia, "Times New Roman", serif';
	await page.evaluate( ( postTitleFontFamily ) => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/block-editor' ).updateBlockAttributes(
			select( 'core/block-editor' ).getSelectedBlockClientId(),
			{ postTitleFontFamily }
		);
	}, stack );
	await expect( family ).toContainText( stack );
	await expect( weights ).toHaveText( [
		'Default',
		'100',
		'200',
		'300',
		'400',
		'500',
		'600',
		'700',
		'800',
		'900',
	] );
	expect( await attribute( 'postTitleFontFamily' ) ).toBe( stack );
	await pick( 'Default' );
	expect( await attribute( 'postTitleFontFamily' ) ).toBe( '' );
	await expect
		.poll( () => attribute( 'blockStyle' ) )
		.not.toMatch( /Lato|Georgia|font-family:\s*Default/ );
	await settings.locator( '.gslider-setting-typography button' ).click();

	// Everywhere else both tabs name the color alike
	await panel( 'Title' ).click();
	await panel( 'Navigation' ).click();
	await expect( labels ).toHaveText( [ 'Background Type', 'Color' ] );
	await hover.click();
	await expect( labels ).toHaveText( [ 'Background Type', 'Color' ] );
} );

test.describe( 'on a touch screen', () => {
	test.use( { hasTouch: true } );

	test( 'the typography settings stay open after a font is chosen', async ( {
		page,
	} ) => {
		await openEditor( page, '/wp-admin/post-new.php' );
		await page.evaluate( () => {
			const { createBlock } = window.wp.blocks;
			const { dispatch } = window.wp.data;
			dispatch( 'core/block-editor' ).insertBlock(
				createBlock( 'gslider-blocks/post-carousel' )
			);
			dispatch( 'core/edit-post' ).openGeneralSidebar(
				'edit-post/block'
			);
		} );
		const settings = page.locator( '.block-editor-block-inspector' );
		await settings.getByRole( 'tab', { name: 'Style' } ).click();
		await settings
			.getByRole( 'button', { name: 'Title', exact: true } )
			.click();
		await settings.locator( '.gslider-setting-typography button' ).click();

		const popup = page.locator( '.gslider-setting-typography-popup' );
		await popup.locator( 'input' ).first().fill( 'Roboto' );
		await popup
			.getByRole( 'option', { name: 'Roboto', exact: true } )
			.click();
		// Long enough for the popup to notice that the focus has left it
		await page.waitForTimeout( 500 );
		await expect(
			popup.locator( '.gslider-setting-typography-family' )
		).toContainText( 'Roboto' );

		// Its button still closes it
		await settings.locator( '.gslider-setting-typography button' ).click();
		await expect( popup ).toHaveCount( 0 );
	} );
} );

for ( const [ storage, method ] of [
	[ 'full', 'setItem' ],
	[ 'blocked', 'getItem' ],
] ) {
	test( `icons show in a browser with ${ storage } storage`, async ( {
		page,
	} ) => {
		let requests = 0;
		page.on( 'request', ( request ) => {
			requests += request.url().includes( 'font-awesome.json' ) ? 1 : 0;
		} );
		await page.addInitScript( ( name ) => {
			const original = window.Storage.prototype[ name ];
			window.Storage.prototype[ name ] = function ( key, ...rest ) {
				if ( key.startsWith( 'iconData' ) ) {
					throw new Error( 'No storage' );
				}
				return original.call( this, key, ...rest );
			};
		}, method );
		await openEditor( page, '/wp-admin/post-new.php' );
		await page.evaluate( () => {
			const { createBlock } = window.wp.blocks;
			const { dispatch } = window.wp.data;
			dispatch( 'core/block-editor' ).insertBlock(
				createBlock( 'gslider-blocks/testimonial', {
					showQuoteIcon: true,
					navigationArrowsIconSwitcher: true,
				} )
			);
			dispatch( 'core/edit-post' ).openGeneralSidebar(
				'edit-post/block'
			);
		} );

		const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
		await expect(
			canvas.locator( '.swiper-button-prev svg' )
		).toBeVisible();
		await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount(
			0
		);
		const settings = page.locator( '.block-editor-block-inspector' );
		await settings
			.getByRole( 'button', { name: 'Quote Icon', exact: true } )
			.click();
		await settings.locator( '.gslider_icon_picker' ).click();
		const library = page.locator( '.gslider_icon_picker_wrapper_modal' );
		await library.getByText( 'Brands', { exact: true } ).click();
		await expect(
			library.locator( '.gslider_icon svg' ).first()
		).toBeVisible();
		expect( requests, 'requests for the icon file' ).toBeLessThan( 3 );
	} );
}

test( 'a preset of the product carousel changes the cards and the slider at once', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/product-carousel' )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const block = page
		.frameLocator( 'iframe[name="editor-canvas"]' )
		.locator( '[data-type="gslider-blocks/product-carousel"]' );
	const slider = block.locator( '.swiper-initialized' );
	await expect( slider ).toBeVisible();

	// The preset of the wrapper each time it changes, and whether the slider is still the old one.
	await block.evaluate( ( wrapper ) => {
		const preset = () => wrapper.className.match( /is-preset-(\S+)/ )[ 1 ];
		const old = wrapper.querySelector( '.swiper' );
		const first = preset();
		window.top.gsliderPresetChange = new Promise( ( resolve ) => {
			const look = () => {
				if ( preset() === first ) {
					window.top.requestAnimationFrame( look );
					return;
				}
				const now = wrapper.querySelector( '.swiper' );
				resolve( {
					preset: preset(),
					newSlider: now !== old,
					started: now.classList.contains( 'swiper-initialized' ),
				} );
			};
			look();
		} );
	} );
	const settings = page.locator( '.block-editor-block-inspector' );
	await settings.getByText( 'Launch', { exact: true } ).click();
	expect( await page.evaluate( () => window.gsliderPresetChange ) ).toEqual( {
		preset: 'launch',
		newSlider: true,
		started: true,
	} );

	// Without an answer from the server the preset still shows.
	await page.route( /product-carousel-slider/, ( route ) => route.abort() );
	await settings.getByText( 'Noir', { exact: true } ).click();
	await expect( block ).toHaveClass( /is-preset-noir/ );
} );

test( 'a new product carousel goes from loading straight to its slider', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	// Twice: the second block finds its products already loaded.
	for ( const round of [ 'first', 'second' ] ) {
		const seen = await page.evaluate( async () => {
			const { createBlock } = window.wp.blocks;
			const { dispatch } = window.wp.data;
			dispatch( 'core/block-editor' ).resetBlocks( [
				createBlock( 'gslider-blocks/product-carousel' ),
			] );
			const looks = [];
			const end = Date.now() + 30000;
			while ( Date.now() < end && ! looks.includes( 'slider' ) ) {
				await new Promise( window.requestAnimationFrame );
				// WebKit can give the canvas a new document after it is ready.
				const canvas = document.querySelector(
					'iframe[name="editor-canvas"]'
				)?.contentDocument;
				if ( ! canvas ) {
					continue;
				}
				let look = '';
				const image = canvas.querySelector(
					'.swiper-initialized .swiper-slide img'
				);
				if ( image ) {
					look =
						image.offsetHeight > 50
							? 'slider'
							: 'slider without images';
				} else if (
					canvas.querySelector(
						'.gslider-product-carousel-placeholder'
					)
				) {
					look = 'loading';
				} else if (
					canvas.querySelector( '.gslider-product-carousel-card' )
				) {
					look = 'cards without a slider';
				}
				if ( look && look !== looks[ looks.length - 1 ] ) {
					looks.push( look );
				}
			}
			return looks;
		} );
		expect( seen, `${ round } block` ).toEqual( [ 'loading', 'slider' ] );
	}
} );

test( 'each button changes only its slide when the slides have no id', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const url =
			'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
		window.wp.data.dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/image-slider', {
				enableimageLinks: true,
				infiniteLoop: false,
				images: [ 'One', 'Two', 'Three' ].map( ( alt ) => ( {
					url,
					alt,
				} ) ),
			} )
		);
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	await expect( canvas.locator( 'img[alt="One"]' ) ).toBeVisible();

	const slides = () =>
		page.evaluate( () =>
			window.wp.data
				.select( 'core/block-editor' )
				.getBlocks()
				.find( ( { name } ) => name === 'gslider-blocks/image-slider' )
				.attributes.images.map(
					( { id, alt, caption, link, hidden } ) =>
						[ id, alt, caption, link, hidden && 'hidden' ]
							.filter( Boolean )
							.join( ' ' )
				)
		);
	// The buttons of a slide show when one of them has the focus.
	const press = async ( slide, name ) => {
		await canvas
			.locator( '.gslider-image-action-toolbar' )
			.nth( slide )
			.getByRole( 'button', { name } )
			.focus();
		// Swiper goes to the slide in the next frame, which throws when the
		// press has already started the slider again.
		await canvas
			.locator( 'body' )
			.evaluate(
				() =>
					new Promise( ( done ) =>
						window.requestAnimationFrame( () =>
							window.requestAnimationFrame( done )
						)
					)
			);
		await page.keyboard.press( 'Enter' );
	};
	const popover = page.locator( '.gslider-image-link-popover' );
	const fill = async ( text ) => {
		await popover.getByRole( 'textbox' ).first().fill( text );
		await popover.getByRole( 'button', { name: 'Save' } ).click();
		await expect( popover ).toBeHidden();
	};

	await press( 0, 'Edit Link' );
	await expect( popover ).toHaveCount( 1 );
	await fill( '/page' );
	await expect.poll( slides ).toEqual( [ 'One /page', 'Two', 'Three' ] );
	await press( 1, 'Hide slide' );
	await expect
		.poll( slides )
		.toEqual( [ 'One /page', 'Two hidden', 'Three' ] );
	await expect(
		canvas.getByRole( 'button', { name: 'Show slide' } )
	).toBeFocused();
	await press( 1, 'Edit Caption & Alt Text' );
	await expect( popover ).toHaveCount( 1 );
	await fill( 'Text' );
	await press( 2, 'Duplicate' );
	await expect
		.poll( slides )
		.toEqual( [ 'One /page', 'Two Text hidden', 'Three', 'Three' ] );
	await press( 1, 'Delete' );
	await expect.poll( slides ).toEqual( [ 'One /page', 'Three', 'Three' ] );
} );

test( 'the caption and the alt text of a slide are edited with the keyboard', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const image =
			'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
		window.wp.data.dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/image-slider', {
				showCaption: { Desktop: true, Tablet: true, Mobile: true },
				images: [ 1, 2 ].map( ( id ) => ( {
					id,
					url: image,
					alt: `Alt ${ id }`,
					caption: `Caption ${ id }`,
				} ) ),
			} )
		);
	} );
	const images = () =>
		page.evaluate(
			() =>
				window.wp.data
					.select( 'core/block-editor' )
					.getBlocks()
					.find(
						( { name } ) => name === 'gslider-blocks/image-slider'
					).attributes.images
		);
	const before = await images();

	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const open = canvas
		.getByRole( 'button', { name: 'Edit Caption & Alt Text' } )
		.first();
	const popover = page.locator( '.gslider-slide-text-popover' );
	const fields = popover.getByRole( 'textbox' );

	await open.focus();
	await page.keyboard.press( 'Enter' );
	await expect( fields.first() ).toBeFocused();
	await page.keyboard.type( 'not saved' );
	await page.keyboard.press( 'Escape' );
	await expect( popover ).toBeHidden();
	await expect( open ).toBeFocused();
	expect( await images() ).toEqual( before );

	const text = `A "B" & 'C' <b>D</b> -->`;
	await page.keyboard.press( 'Enter' );
	await expect( fields.first() ).toBeFocused();
	await page.keyboard.press( 'ControlOrMeta+a' );
	await page.keyboard.type( ` ${ text } ` );
	await popover.getByRole( 'button', { name: 'Decorative' } ).focus();
	await page.keyboard.press( 'Enter' );
	await expect( fields ).toHaveCount( 1 );
	await popover.getByRole( 'button', { name: 'Save' } ).focus();
	await page.keyboard.press( 'Enter' );
	await expect( popover ).toBeHidden();
	await expect( open ).toBeFocused();

	const after = [
		{
			...before[ 0 ],
			caption: text,
			altDecorative: true,
			textEdited: true,
		},
		before[ 1 ],
	];
	expect( await images() ).toEqual( after );
	const id = await page.evaluate( async () => {
		const { dispatch, select } = window.wp.data;
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getCurrentPostId();
	} );
	await page.goto( `/wp-admin/post.php?post=${ id }&action=edit` );
	await editorReady( page );
	await expect(
		canvas.locator( '.gslider-image-slider-caption' ).first()
	).toHaveText( text );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );
	expect( await images() ).toEqual( after );
} );

test( 'the thumbnails of an image slider are turned on in its settings', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		const image =
			'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
		dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/image-slider', {
				images: [ 1, 2, 3 ].map( ( id ) => ( {
					id,
					url: image,
					alt: `Alt ${ id }`,
					hidden: id === 2,
				} ) ),
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const strip = canvas.locator( '.gslider-post-thumbs' );
	const current = strip.locator( '[aria-current="true"]' );
	const settings = page.locator( '.block-editor-block-inspector' );
	const panel = settings.getByRole( 'button', {
		name: 'Thumbnails',
		exact: true,
	} );
	await expect( canvas.locator( '.swiper-initialized' ) ).toHaveCount( 1 );
	await expect( strip ).toHaveCount( 0 );
	await expect( panel ).toHaveCount( 0 );

	await settings
		.locator( '.gslider-responsive-toggle-control-wrapper', {
			hasText: 'Show Thumbnails',
		} )
		.getByRole( 'checkbox' )
		.click();
	await expect( panel ).toBeVisible();
	// The canvas shows a hidden slide, so the strip does too.
	await expect( strip.getByRole( 'button' ) ).toHaveCount( 3 );
	await expect( current ).toHaveText( 'Alt 1' );

	await strip.getByRole( 'button' ).nth( 2 ).click();
	await expect( current ).toHaveText( 'Alt 3' );
	await strip.getByRole( 'button' ).nth( 1 ).focus();
	await page.keyboard.press( 'Enter' );
	await expect( current ).toHaveText( 'Alt 2' );

	const { id, link } = await page.evaluate( async () => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/editor' ).editPost( {
			title: 'Thumbnails',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getCurrentPost();
	} );
	await page.goto( `/wp-admin/post.php?post=${ id }&action=edit` );
	await editorReady( page );
	await expect( strip.getByRole( 'button' ) ).toHaveCount( 3 );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );

	await page.goto( link );
	const saved = page.locator( '.gslider-post-thumbs' ).getByRole( 'button' );
	await expect( saved ).toHaveCount( 2 );
	await expect( saved.nth( 1 ) ).toHaveAccessibleName( 'Alt 3' );
} );

test( 'a mouse press on a slide or a thumbnail selects the image slider', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		const image =
			'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
		const all = { Desktop: true, Tablet: true, Mobile: true };
		dispatch( 'core/block-editor' ).resetBlocks( [
			createBlock( 'core/paragraph', { content: 'Text' } ),
			createBlock( 'gslider-blocks/image-slider', {
				showThumbnails: all,
				images: [ 1, 2, 3 ].map( ( id ) => ( {
					id,
					url: image,
					alt: `Alt ${ id }`,
				} ) ),
			} ),
		] );
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const slider = canvas.locator( '.swiper-initialized' ).first();
	const strip = canvas.locator( '.gslider-post-thumbs' );
	await expect( strip.locator( '[aria-current="true"]' ) ).toHaveText(
		'Alt 1'
	);
	const selected = () =>
		page.evaluate(
			() =>
				window.wp.data.select( 'core/block-editor' ).getSelectedBlock()
					?.name
		);
	const selectText = () =>
		page.evaluate( () => {
			const { dispatch, select } = window.wp.data;
			const [ text ] = select( 'core/block-editor' ).getBlockOrder();
			dispatch( 'core/block-editor' ).selectBlock( text );
		} );
	const place = () =>
		slider.evaluate( ( element ) => element.swiper.translate );

	await selectText();
	await slider.click();
	await expect.poll( selected ).toBe( 'gslider-blocks/image-slider' );

	// The press is over, so the slider does not follow the pointer.
	const before = await place();
	const sidebar = await page
		.locator( '.interface-interface-skeleton__sidebar' )
		.boundingBox();
	await page.mouse.move( sidebar.x + 20, sidebar.y + 300 );
	await page.mouse.move( sidebar.x + 150, sidebar.y + 300, { steps: 5 } );
	expect( await place() ).toBe( before );

	await selectText();
	await strip.getByRole( 'button' ).nth( 2 ).click();
	await expect( strip.locator( '[aria-current="true"]' ) ).toHaveText(
		'Alt 3'
	);
	await expect.poll( selected ).toBe( 'gslider-blocks/image-slider' );
} );

/**
 * Uploads the test clip and adds an Image Slider with two slides.
 *
 * @param {Object}   page     Playwright page.
 * @param {string[]} withClip Alt texts of the slides that play the clip.
 * @return {Promise<Object>} ID and address of the clip.
 */
const addSliderWithClip = async ( page, withClip = [] ) => {
	const clip = readFileSync(
		path.join( __dirname, '../site/content/clip.webm' )
	);
	return page.evaluate(
		async ( [ data, names ] ) => {
			const bytes = Uint8Array.from( window.atob( data ), ( char ) =>
				char.charCodeAt( 0 )
			);
			const body = new window.FormData();
			body.append(
				'file',
				new window.File( [ bytes ], 'film.webm', {
					type: 'video/webm',
				} )
			);
			const { id, source_url: url } = await window.wp.apiFetch( {
				path: '/wp/v2/media',
				method: 'POST',
				body,
			} );
			const image =
				'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
			window.wp.data.dispatch( 'core/block-editor' ).insertBlock(
				window.wp.blocks.createBlock( 'gslider-blocks/image-slider', {
					// Older slides have no ID.
					images: [ 'Alt 1', 'Alt 2' ].map( ( alt ) => ( {
						url: image,
						alt,
						...( names.includes( alt ) && {
							videoSource: 'file',
							videoFileUrl: url,
							videoFileId: id,
						} ),
					} ) ),
				} )
			);
			return { id, url };
		},
		[ clip.toString( 'base64' ), withClip ]
	);
};

const imagesOfSlider = ( page ) =>
	page.evaluate(
		() =>
			window.wp.data
				.select( 'core/block-editor' )
				.getBlocks()
				.find( ( { name } ) => name === 'gslider-blocks/image-slider' )
				.attributes.images
	);

/**
 * Publishes the post.
 *
 * @param {Object} page Playwright page.
 * @return {Promise<number>} Its ID.
 */
const publish = ( page ) =>
	page.evaluate( async () => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/editor' ).editPost( { status: 'publish' } );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getCurrentPostId();
	} );

test( 'a video file is chosen for a slide with the keyboard', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	const file = await addSliderWithClip( page );
	const images = () => imagesOfSlider( page );
	const before = await images();

	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const open = canvas.getByRole( 'button', { name: 'Edit Video' } ).first();
	const popover = page.locator( '.gslider-video-popover' );
	const save = popover.getByRole( 'button', { name: 'Save' } );
	const library = page.locator( '.media-modal:visible' );

	await open.focus();
	await page.keyboard.press( 'Enter' );
	const source = popover.getByRole( 'combobox' );
	await expect( source ).toBeFocused();
	await source.selectOption( 'Video file' );
	await expect( save ).toBeDisabled();

	// The library closes without a choice, and the popover is still there.
	const select = popover.getByRole( 'button', { name: 'Select video' } );
	await select.focus();
	await page.keyboard.press( 'Enter' );
	await expect( library ).toBeFocused();
	await page.keyboard.press( 'Escape' );
	await expect( library ).toHaveCount( 0 );
	await expect( select ).toBeFocused();

	await page.keyboard.press( 'Enter' );
	await library.getByRole( 'tab', { name: 'Media Library' } ).click();
	await library.getByRole( 'checkbox', { name: 'film' } ).first().click();
	await library.locator( '.media-button-select' ).click();
	await expect( popover.getByText( /^film.*\.webm$/ ) ).toBeVisible();
	await save.focus();
	await page.keyboard.press( 'Enter' );
	await expect( popover ).toBeHidden();
	await expect( open ).toBeFocused();
	await expect( canvas.locator( '.gslider-embed-video-play' ) ).toHaveCount(
		1
	);

	const after = [
		{
			...before[ 0 ],
			videoSource: 'file',
			videoExternalUrl: '',
			videoExternalId: '',
			videoFileUrl: file.url,
			videoFileId: file.id,
		},
		before[ 1 ],
	];
	expect( await images() ).toEqual( after );
	const post = await publish( page );
	await page.goto( `/wp-admin/post.php?post=${ post }&action=edit` );
	await editorReady( page );
	await expect( canvas.locator( '.gslider-embed-video-play' ) ).toHaveCount(
		1
	);
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );
	expect( await images() ).toEqual( after );

	await page.goto( `/?p=${ post }` );
	await expect( page.locator( '.gslider-embed-video-play' ) ).toHaveCount(
		1
	);
} );

test( 'a video file of a slide plays as a background loop', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await addSliderWithClip( page, [ 'Alt 2' ] );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const video = canvas.locator( '.gslider-autoplay-video' );
	const button = canvas.locator( '.gslider-play-pause' );
	const facade = canvas.locator( '.gslider-embed-video-play' );
	const popover = page.locator( '.gslider-video-popover' );
	const choose = async ( from, to ) => {
		await canvas
			.getByRole( 'button', { name: 'Edit Video' } )
			.nth( 1 )
			.evaluate( ( element ) => element.click() );
		await popover
			.getByRole( 'group', { name: `Playback: ${ from }` } )
			.getByRole( 'button', { name: to } )
			.click();
		await popover.getByRole( 'button', { name: 'Save' } ).click();
		await expect( popover ).toBeHidden();
	};
	const isPaused = ( paused ) =>
		expect( video ).toHaveJSProperty( 'paused', paused );
	const slideInView = () =>
		canvas
			.locator( '.gslider-image-slider-wrapper .swiper' )
			.first()
			.evaluate( ( track ) => {
				const { left } = track.getBoundingClientRect();
				return [ ...track.querySelectorAll( '.swiper-slide' ) ]
					.find(
						( slide ) =>
							Math.abs(
								slide.getBoundingClientRect().left - left
							) < 2
					)
					?.querySelector( 'img' ).alt;
			} );
	const before = await imagesOfSlider( page );
	await expect( facade ).toHaveCount( 1 );
	await expect( button ).toHaveCount( 0 );

	await choose( 'Click to play', 'Background loop' );
	expect( await imagesOfSlider( page ) ).toEqual( [
		before[ 0 ],
		{
			...before[ 1 ],
			videoExternalUrl: '',
			videoExternalId: '',
			videoPlayback: 'background',
		},
	] );
	await expect( facade ).toHaveCount( 0 );
	// The slider goes back to the changed slide.
	await isPaused( false );
	await expect( video ).toHaveClass( /is-playing/ );
	await expect( video ).toHaveCSS( 'opacity', '1' );

	// Autoplay is off: the button is only for the video.
	await expect.poll( slideInView ).toBe( 'Alt 2' );
	const press = () => button.evaluate( ( element ) => element.click() );
	await press();
	await isPaused( true );
	await press();
	await isPaused( false );
	await page.waitForTimeout( 1500 );
	expect( await slideInView() ).toBe( 'Alt 2' );

	// The switch tells why the button is there.
	await page.evaluate( () => {
		const { dispatch, select } = window.wp.data;
		const block = select( 'core/block-editor' )
			.getBlocks()
			.find( ( { name } ) => name === 'gslider-blocks/image-slider' );
		dispatch( 'core/block-editor' ).selectBlock( block.clientId );
	} );
	const settings = page.getByRole( 'region', { name: 'Editor settings' } );
	const panel = settings.getByRole( 'button', {
		name: 'Carousel Settings',
		exact: true,
	} );
	if ( ( await panel.getAttribute( 'aria-expanded' ) ) !== 'true' ) {
		await panel.click();
	}
	const setting = settings.getByRole( 'checkbox', {
		name: 'Play/Pause Button',
	} );
	await expect( setting ).toBeChecked();
	await expect( setting ).toBeDisabled();
	await expect( setting ).toHaveAccessibleDescription(
		/always shows this button/
	);

	await page.emulateMedia( { reducedMotion: 'reduce' } );
	await isPaused( true );
	await expect( video ).toHaveCSS( 'opacity', '0' );
	await page.emulateMedia( { reducedMotion: 'no-preference' } );
	await isPaused( false );

	// The button comes back into a slider that runs already.
	const update = ( changes ) =>
		page.evaluate( ( attributes ) => {
			const { dispatch, select } = window.wp.data;
			const { clientId } = select( 'core/block-editor' )
				.getBlocks()
				.find( ( { name } ) => name === 'gslider-blocks/image-slider' );
			dispatch( 'core/block-editor' ).updateBlockAttributes(
				clientId,
				attributes
			);
		}, changes );
	const images = await imagesOfSlider( page );
	const stays = { Desktop: 60000, Tablet: 60000, Mobile: 60000 };
	await update( {
		images: images.map( ( image ) => ( {
			...image,
			hidden: !! image.videoPlayback,
		} ) ),
		autoplay: true,
		autoplayDelay: stays,
		showPlayPause: false,
	} );
	await expect( video ).toHaveCount( 0 );
	const track = canvas
		.locator( '.gslider-image-slider-wrapper .swiper' )
		.first();
	// The slider starts again with autoplay, on its first slide.
	await expect
		.poll( () =>
			track.evaluate( ( { swiper } ) => swiper?.autoplay?.running )
		)
		.toBe( true );
	await track.evaluate( ( { swiper } ) => swiper.slideToLoop( 1, 0 ) );
	await expect.poll( slideInView ).toBe( 'Alt 2' );
	await update( { showPlayPause: true } );
	await isPaused( false );
	await update( { images, autoplay: false } );

	const post = await publish( page );
	await page.goto( `/?p=${ post }` );
	await expect( page.locator( '.gslider-autoplay-video' ) ).toHaveCount( 1 );
	await expect( page.locator( '.gslider-play-pause' ) ).toHaveCount( 1 );

	await page.goto( `/wp-admin/post.php?post=${ post }&action=edit` );
	await editorReady( page );
	await expect( video ).toHaveCount( 1 );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );
	await choose( 'Background loop', 'Click to play' );
	await expect( facade ).toHaveCount( 1 );
	await expect( button ).toHaveCount( 0 );
	expect( ( await imagesOfSlider( page ) )[ 1 ] ).not.toHaveProperty(
		'videoPlayback'
	);
} );

test( 'the slides of an image slider get the width of their image in its settings', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/image-slider', {
				images: [ 'hero-slide-1', 'product-1', 'logo-1' ].map(
					( name, index ) => ( {
						id: index + 1,
						url: `/wp-content/plugins/gslider-blocks/assets/images/patterns/${ name }.svg`,
						alt: `Alt ${ index + 1 }`,
					} )
				),
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const settings = page.locator( '.block-editor-block-inspector' );
	const columns = settings.getByText( 'Number of Columns', { exact: true } );
	const widths = async ( root ) => {
		await expect( root.locator( '.swiper-initialized' ) ).toHaveCount( 1 );
		const slides = await root
			.locator( '.gslider-image-slider-wrapper .swiper-slide' )
			.evaluateAll( ( all ) =>
				all.map( ( slide ) => Math.round( slide.offsetWidth ) )
			);
		return new Set( slides ).size;
	};
	const natural = settings
		.locator( '.gslider-responsive-toggle-control-wrapper', {
			hasText: 'Natural Image Width',
		} )
		.getByRole( 'checkbox' );
	const panel = settings.getByRole( 'button', {
		name: 'Carousel Settings',
		exact: true,
	} );
	if ( ( await panel.getAttribute( 'aria-expanded' ) ) !== 'true' ) {
		await panel.click();
	}
	await expect( columns ).toBeVisible();
	await expect.poll( () => widths( canvas ) ).toBe( 1 );

	await natural.click();
	await expect( columns ).toHaveCount( 0 );
	await expect.poll( () => widths( canvas ) ).toBeGreaterThan( 1 );

	const { id, link } = await page.evaluate( async () => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/editor' ).editPost( {
			title: 'Natural width',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getCurrentPost();
	} );
	await page.goto( `/wp-admin/post.php?post=${ id }&action=edit` );
	await editorReady( page );
	await expect.poll( () => widths( canvas ) ).toBeGreaterThan( 1 );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );

	await page.goto( link );
	await expect.poll( () => widths( page ) ).toBeGreaterThan( 1 );
	await page.setViewportSize( { width: 390, height: 844 } );
	await page.reload();
	await expect.poll( () => widths( page ) ).toBe( 1 );
} );

test( 'an image slider gets two rows in its settings', async ( { page } ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		const all = ( value ) => ( {
			Desktop: value,
			Tablet: value,
			Mobile: value,
		} );
		dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/image-slider', {
				images: [ 1, 2, 3, 4, 5, 6, 7, 8 ].map( ( number ) => ( {
					id: number,
					url: '/wp-content/plugins/gslider-blocks/assets/images/patterns/product-1.svg',
					alt: `Alt ${ number }`,
				} ) ),
				carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
				carouselPerColumnGap: all( 20 ),
				layoutHeight: all( 150 ),
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const settings = page.locator( '.block-editor-block-inspector' );
	// The slides in view, and the slider's height.
	const layout = async ( root ) => {
		await expect( root.locator( '.swiper-initialized' ) ).toHaveCount( 1 );
		return root
			.locator( '.gslider-image-slider-wrapper > .swiper' )
			.evaluate( ( slider ) => {
				const frame = slider.getBoundingClientRect();
				const inView = [
					...slider.querySelectorAll( '.swiper-slide' ),
				].filter( ( slide ) => {
					const box = slide.getBoundingClientRect();
					return (
						box.left >= frame.left - 2 &&
						box.right <= frame.right + 2 &&
						box.bottom <= frame.bottom + 2
					);
				} );
				return [ inView.length, slider.offsetHeight ];
			} );
	};
	const panel = settings.getByRole( 'button', {
		name: 'Carousel Settings',
		exact: true,
	} );
	if ( ( await panel.getAttribute( 'aria-expanded' ) ) !== 'true' ) {
		await panel.click();
	}
	const rows = settings
		.locator( '.components-base-control', { hasText: /^Rows/ } )
		.getByRole( 'spinbutton' )
		.first();
	// Seven of the eight slides can move on. With rows the next place can be
	// below, so the buttons name no side.
	const movesOn = ( name ) =>
		canvas.locator( `.gslider-image-move-btn[aria-label="${ name }"]` );
	await expect.poll( () => layout( canvas ) ).toEqual( [ 3, 150 ] );
	await expect( movesOn( 'Move Right' ) ).toHaveCount( 7 );
	await rows.fill( '2' );
	await expect.poll( () => layout( canvas ) ).toEqual( [ 6, 320 ] );
	await expect( movesOn( 'Move Later' ) ).toHaveCount( 7 );
	await expect( movesOn( 'Move Right' ) ).toHaveCount( 0 );
	// A canvas narrower than a desktop takes the zoom of a desktop too: none
	// with two rows.
	const zoom = ( attributes ) =>
		page.evaluate( ( values ) => {
			const { dispatch, select } = window.wp.data;
			const [ block ] = select( 'core/block-editor' ).getBlocks();
			dispatch( 'core/block-editor' ).updateBlockAttributes(
				block.clientId,
				values
			);
		}, attributes );
	await zoom( {
		kenBurnsEffect: 'out',
		carouselPerColumn: { Desktop: 1, Tablet: 1, Mobile: 1 },
		carouselRows: { Desktop: 2, Tablet: 1, Mobile: 1 },
	} );
	expect(
		await canvas.locator( 'html' ).evaluate( ( html ) => html.clientWidth )
	).toBeLessThan( 1025 );
	const resting = canvas
		.locator( '.swiper-slide .gslider-image-item img' )
		.last();
	await expect( resting ).toHaveCSS( 'transform', 'none' );
	await zoom( { carouselRows: { Desktop: 1, Tablet: 1, Mobile: 1 } } );
	await expect( resting ).toHaveCSS( 'transform', /^matrix\(1\.15/ );
	await zoom( {
		kenBurnsEffect: 'none',
		carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
		carouselRows: { Desktop: 2, Tablet: 1, Mobile: 1 },
	} );
	await expect.poll( () => layout( canvas ) ).toEqual( [ 6, 320 ] );
	// Back to one row leaves no height behind.
	await rows.fill( '1' );
	await expect.poll( () => layout( canvas ) ).toEqual( [ 3, 150 ] );
	await rows.fill( '2' );
	await expect.poll( () => layout( canvas ) ).toEqual( [ 6, 320 ] );

	const { id, link } = await page.evaluate( async () => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/editor' ).editPost( {
			title: 'Rows',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getCurrentPost();
	} );
	await page.goto( `/wp-admin/post.php?post=${ id }&action=edit` );
	await editorReady( page );
	await expect.poll( () => layout( canvas ) ).toEqual( [ 6, 320 ] );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );

	await page.goto( link );
	await expect.poll( () => layout( page ) ).toEqual( [ 6, 320 ] );
	await page.setViewportSize( { width: 390, height: 844 } );
	await expect.poll( () => layout( page ) ).toEqual( [ 1, 150 ] );
} );

test( 'the thumbnails of an image slider move beside it in the settings', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		const all = ( value ) => ( {
			Desktop: value,
			Tablet: value,
			Mobile: value,
		} );
		dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/image-slider', {
				images: [ 1, 2, 3, 4, 5, 6 ].map( ( number ) => ( {
					id: number,
					url: '/wp-content/plugins/gslider-blocks/assets/images/patterns/product-1.svg',
					alt: `Alt ${ number }`,
				} ) ),
				carouselPerColumn: all( 1 ),
				showThumbnails: all( true ),
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const settings = page.locator( '.block-editor-block-inspector' );
	// Where the strip is, once both sliders run.
	const place = async ( root ) => {
		await expect( root.locator( '.swiper-initialized' ) ).toHaveCount( 2 );
		return root
			.locator( '.gslider-image-slider-wrapper' )
			.evaluate( ( wrapper ) => {
				const [ slider, strip ] = [
					'.swiper',
					'.gslider-post-thumbs',
				].map( ( name ) =>
					wrapper.querySelector( name ).getBoundingClientRect()
				);
				if ( strip.top >= slider.bottom ) {
					return 'below';
				}
				const sameHeight =
					Math.abs( strip.top - slider.top ) <= 1 &&
					Math.abs( strip.height - slider.height ) <= 1;
				if ( sameHeight && strip.right <= slider.left ) {
					return 'left';
				}
				return sameHeight && strip.left >= slider.right
					? 'right'
					: 'somewhere else';
			} );
	};
	const previewOn = ( device ) =>
		page.evaluate( ( deviceType ) => {
			const { dispatch, select } = window.wp.data;
			const { clientId } = select( 'core/block-editor' ).getBlocks()[ 0 ];
			dispatch( 'core/block-editor' ).updateBlockAttributes( clientId, {
				deviceType,
			} );
		}, device );

	await expect.poll( () => place( canvas ) ).toBe( 'below' );
	await settings
		.getByRole( 'button', { name: 'Thumbnails', exact: true } )
		.click();
	const option = ( name ) =>
		settings.getByRole( 'button', { name, exact: true } );
	await option( 'Right' ).click();
	await expect.poll( () => place( canvas ) ).toBe( 'right' );
	await option( 'Below' ).focus();
	await page.keyboard.press( 'Shift+Tab' );
	await expect( option( 'Left' ) ).toBeFocused();
	await expect( option( 'Left' ) ).toHaveCSS( 'outline-style', 'solid' );
	await page.keyboard.press( 'Enter' );
	await expect.poll( () => place( canvas ) ).toBe( 'left' );
	await expect( settings.getByText( 'Strip Width (px)' ) ).toBeVisible();

	// The previewed device counts, not the width of the canvas.
	await previewOn( 'Mobile' );
	await expect.poll( () => place( canvas ) ).toBe( 'below' );
	await expect( option( 'Left' ) ).toHaveCount( 0 );
	await expect( settings.getByText( 'Strip Width (px)' ) ).toHaveCount( 0 );
	await previewOn( 'Desktop' );
	await expect.poll( () => place( canvas ) ).toBe( 'left' );

	const { id, link } = await page.evaluate( async () => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/editor' ).editPost( {
			title: 'Thumbnails',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getCurrentPost();
	} );
	await page.goto( `/wp-admin/post.php?post=${ id }&action=edit` );
	await editorReady( page );
	await expect.poll( () => place( canvas ) ).toBe( 'left' );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );

	await page.setViewportSize( { width: 1280, height: 844 } );
	await page.goto( link );
	await expect.poll( () => place( page ) ).toBe( 'left' );
	await page.setViewportSize( { width: 390, height: 844 } );
	await expect.poll( () => place( page ) ).toBe( 'below' );
} );

test( 'an image slider is made vertical in its settings', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/image-slider', {
				images: [ 'hero-slide-1', 'product-1', 'logo-1' ].map(
					( name, index ) => ( {
						id: index + 1,
						url: `/wp-content/plugins/gslider-blocks/assets/images/patterns/${ name }.svg`,
						alt: `Alt ${ index + 1 }`,
					} )
				),
				infiniteLoop: false,
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const settings = page.locator( '.block-editor-block-inspector' );
	// How far the second slide is from the first one, and the slider's height.
	const layout = async ( root ) => {
		await expect( root.locator( '.swiper-initialized' ) ).toHaveCount( 1 );
		return root
			.locator( '.gslider-image-slider-wrapper > .swiper' )
			.evaluate( ( slider ) => {
				const [ first, second ] = [
					...slider.querySelectorAll( '.swiper-slide' ),
				].map( ( slide ) => slide.getBoundingClientRect() );
				return [
					slider.offsetHeight,
					Math.round( second.top - first.top ),
				];
			} );
	};
	const ratio = settings.getByText( 'Aspect Ratio', { exact: true } );
	const panel = settings.getByRole( 'button', {
		name: 'Layout & Content Setting',
		exact: true,
	} );
	if ( ( await panel.getAttribute( 'aria-expanded' ) ) !== 'true' ) {
		await panel.click();
	}
	await expect( ratio ).toBeVisible();

	await settings.getByRole( 'button', { name: 'Vertical' } ).click();
	await expect( ratio ).toHaveCount( 0 );
	await settings
		.locator( '.components-base-control', { hasText: 'Slider Height' } )
		.getByRole( 'spinbutton' )
		.first()
		.fill( '400' );
	await expect.poll( () => layout( canvas ) ).toEqual( [ 400, 400 ] );

	const { id, link } = await page.evaluate( async () => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/editor' ).editPost( {
			title: 'Vertical',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getCurrentPost();
	} );
	await page.goto( `/wp-admin/post.php?post=${ id }&action=edit` );
	await editorReady( page );
	await expect.poll( () => layout( canvas ) ).toEqual( [ 400, 400 ] );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );

	await page.goto( link );
	await expect.poll( () => layout( page ) ).toEqual( [ 400, 400 ] );
	// How far a slide is below the top edge of the slider.
	const offset = ( index ) =>
		page
			.locator( '.gslider-image-slider-wrapper > .swiper' )
			.evaluate( ( slider, number ) => {
				const slide =
					slider.querySelectorAll( '.swiper-slide' )[ number ];
				return Math.round(
					slide.getBoundingClientRect().top -
						slider.getBoundingClientRect().top
				);
			}, index );
	expect( await offset( 1 ) ).toBe( 400 );
	await page.locator( '.swiper-button-next' ).click();
	await expect.poll( () => offset( 1 ) ).toBe( 0 );
} );

test( 'a slide gets a button with the keyboard, and loses it again', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { dispatch } = window.wp.data;
		const url =
			'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
		dispatch( 'core/block-editor' ).insertBlock(
			window.wp.blocks.createBlock( 'gslider-blocks/image-slider', {
				infiniteLoop: false,
				showCaption: { Desktop: true, Tablet: false, Mobile: true },
				// Older slides have no ID.
				images: [ 1, 2 ].map( ( number ) => ( {
					url,
					alt: `Alt ${ number }`,
					caption: `Caption ${ number }`,
				} ) ),
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const images = () => imagesOfSlider( page );
	const before = await images();
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const open = canvas.getByRole( 'button', { name: 'Edit Button' } ).nth( 1 );
	const popover = page.locator( '.gslider-slide-button-popover' );
	const fields = popover.getByRole( 'textbox' );
	const save = popover.getByRole( 'button', { name: 'Save' } );
	const rel = popover.locator(
		'.gslider-url-control-dropdown-wrapper button'
	);
	const options = page.locator( '.gslider-url-control-dropdown-content' );
	const link = canvas.locator( 'a.gslider-image-slider-button' );
	const caption = canvas.locator( '.gslider-image-slider-caption' ).nth( 1 );

	// Swiper does not follow the focus in the first moment after it starts.
	const focusOpen = () =>
		expect( async () => {
			await open.blur();
			await open.focus();
			await expect(
				canvas.locator( '.swiper-slide' ).nth( 1 )
			).toHaveClass( /swiper-slide-active/, { timeout: 500 } );
		} ).toPass();

	await expect( caption ).toHaveText( 'Caption 2' );
	await expect( open ).toHaveCount( 0 );
	const setting = page.getByRole( 'checkbox', {
		name: 'Enable Slide Buttons',
	} );
	await setting.focus();
	await page.keyboard.press( 'Space' );
	await expect( open ).toHaveCount( 1 );

	await focusOpen();
	await page.keyboard.press( 'Enter' );
	await expect( fields.first() ).toBeFocused();
	await page.keyboard.type( 'not saved' );
	await expect( save ).toBeDisabled();
	await page.keyboard.press( 'Escape' );
	await expect( popover ).toBeHidden();
	await expect( open ).toBeFocused();
	expect( await images() ).toEqual( before );

	await page.keyboard.press( 'Enter' );
	await expect( fields.first() ).toBeFocused();
	await page.keyboard.type( ' Shop "now" ' );
	await page.keyboard.press( 'Tab' );
	await expect( fields.nth( 1 ) ).toBeFocused();
	await page.keyboard.type( ' /shop?a=1&b=2 ' );

	// The options open in a popover of their own. The first one stays.
	await rel.focus();
	await page.keyboard.press( 'Enter' );
	const newTab = options.getByRole( 'checkbox', { name: 'Open in new tab' } );
	const nofollow = options.getByRole( 'checkbox', { name: 'Nofollow' } );
	// A popover takes the focus a moment after it opens.
	await expect( newTab ).toBeFocused();
	await page.keyboard.press( 'Space' );
	await expect( newTab ).toBeChecked();
	await nofollow.focus();
	await page.keyboard.press( 'Space' );
	await expect( nofollow ).toBeChecked();
	await page.keyboard.press( 'Escape' );
	await expect( options ).toBeHidden();
	await expect( rel ).toBeFocused();
	await expect( fields.first() ).toHaveValue( ' Shop "now" ' );
	await expect( fields.nth( 1 ) ).toHaveValue( ' /shop?a=1&b=2 ' );

	await save.focus();
	await page.keyboard.press( 'Enter' );
	await expect( popover ).toBeHidden();
	await expect( open ).toBeFocused();
	const after = [
		before[ 0 ],
		{
			...before[ 1 ],
			buttonText: 'Shop "now"',
			buttonLink: '/shop?a=1&b=2',
			buttonTargetLink: true,
			buttonNofollow: true,
			buttonSponsored: false,
		},
	];
	expect( await images() ).toEqual( after );
	await expect( link ).toHaveText( 'Shop "now"' );
	await expect( caption ).toHaveText( 'Caption 2Shop "now"' );

	// A press on it stays in the editor.
	const address = page.url();
	await link.focus();
	await page.keyboard.press( 'Enter' );
	expect( page.url() ).toBe( address );
	expect( page.context().pages() ).toHaveLength( 1 );
	await expect( link ).toHaveCount( 1 );

	const post = await publish( page );
	await page.goto( `/?p=${ post }` );
	const saved = page.locator( 'a.gslider-image-slider-button' );
	await expect( saved ).toHaveCount( 1 );
	await expect( saved ).toHaveAttribute( 'href', '/shop?a=1&b=2' );
	await expect( saved ).toHaveAttribute( 'target', '_blank' );
	await expect( saved ).toHaveAttribute( 'rel', /nofollow/ );

	await page.goto( `/wp-admin/post.php?post=${ post }&action=edit` );
	await editorReady( page );
	await expect( link ).toHaveText( 'Shop "now"' );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );
	expect( await images() ).toEqual( after );

	await focusOpen();
	await page.keyboard.press( 'Enter' );
	await expect( fields.first() ).toBeFocused();
	await popover.getByRole( 'button', { name: 'Remove Button' } ).focus();
	await page.keyboard.press( 'Enter' );
	await expect( popover ).toBeHidden();
	await expect( open ).toBeFocused();
	await expect( link ).toHaveCount( 0 );
	await expect( caption ).toHaveText( 'Caption 2' );
	expect( await images() ).toEqual( before );
	await publish( page );
	await page.goto( `/wp-admin/post.php?post=${ post }&action=edit` );
	await editorReady( page );
	await expect( caption ).toHaveText( 'Caption 2' );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );
	expect( await images() ).toEqual( before );
} );

test( 'a slide gets its own overlay color with the keyboard, and keeps it when moved', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const url =
			'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
		window.wp.data.dispatch( 'core/block-editor' ).insertBlock(
			window.wp.blocks.createBlock( 'gslider-blocks/image-slider', {
				infiniteLoop: false,
				carouselPerColumn: { Desktop: 3, Tablet: 3, Mobile: 3 },
				// Older slides have no ID.
				images: [ 1, 2, 3 ].map( ( number ) => ( {
					url,
					alt: `Alt ${ number }`,
				} ) ),
			} )
		);
	} );
	const images = () => imagesOfSlider( page );
	const before = await images();
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const press = async ( name, n ) => {
		await canvas
			.getByRole( 'button', { name, exact: true } )
			.nth( n )
			.focus();
		await page.keyboard.press( 'Enter' );
	};
	const open = canvas.getByRole( 'button', { name: 'Slide Overlay' } );
	const popover = page.locator( '.gslider-slide-overlay-popover' );
	const reset = popover.locator( '.gslider-reset-button' );
	const ball = popover.locator( '.color-ball' );
	const picker = page.locator( '.gslider-setting-panel-icon-popup' );
	const choose = async ( name ) => {
		await popover.getByRole( 'button', { name } ).focus();
		await page.keyboard.press( 'Enter' );
		await expect( popover ).toBeHidden();
	};
	/**
	 * The color over each image, null without a layer.
	 *
	 * @param {Object} root The page or the canvas.
	 * @return {Promise<string[]>} The colors.
	 */
	const layers = ( root ) =>
		root.locator( '.gslider-image-item' ).evaluateAll( ( items ) =>
			items.map( ( item ) => {
				const { content, backgroundColor } =
					item.ownerDocument.defaultView.getComputedStyle(
						item,
						'::after'
					);
				return content === 'none' ? null : backgroundColor;
			} )
		);
	const RED = 'rgba(255, 0, 0, 0.5)';
	const NONE = 'rgba(0, 0, 0, 0)';

	await expect( open ).toHaveCount( 3 );
	await press( 'Slide Overlay', 1 );
	await expect( popover ).toBeVisible();
	await expect(
		popover.getByRole( 'button', { name: 'Use Block Setting' } )
	).toHaveCount( 0 );
	await page.keyboard.press( 'Escape' );
	await expect( popover ).toBeHidden();
	await expect( open.nth( 1 ) ).toBeFocused();
	expect( await images() ).toEqual( before );

	// The picker opens in a popover of its own. The first one stays.
	await page.keyboard.press( 'Enter' );
	// A popover takes the focus a moment after it opens.
	await expect( reset ).toBeFocused();
	await ball.focus();
	await page.keyboard.press( 'Enter' );
	const hex = picker.getByRole( 'textbox' ).first();
	await hex.fill( 'ff000080' );
	await page.keyboard.press( 'Enter' );
	// The picker reports a color a moment later, and not once it is closed.
	await expect( ball ).toHaveCSS( 'background-color', RED );
	await page.keyboard.press( 'Escape' );
	await expect( picker ).toBeHidden();
	await expect( ball ).toBeFocused();
	expect( await images() ).toEqual( before );
	await choose( 'Save' );
	await expect( open.nth( 1 ) ).toBeFocused();
	expect( await images() ).toEqual( [
		before[ 0 ],
		{ ...before[ 1 ], overlayColor: '#ff000080' },
		before[ 2 ],
	] );
	await expect.poll( () => layers( canvas ) ).toEqual( [ NONE, RED, NONE ] );

	await press( 'Move Right', 1 );
	await expect.poll( () => layers( canvas ) ).toEqual( [ NONE, NONE, RED ] );
	// The first slide has no such button.
	await press( 'Move Left', 1 );
	await expect.poll( () => layers( canvas ) ).toEqual( [ NONE, RED, NONE ] );
	await press( 'Duplicate', 1 );
	await expect
		.poll( () => layers( canvas ) )
		.toEqual( [ NONE, RED, RED, NONE ] );
	await press( 'Slide Overlay', 1 );
	await expect( reset ).toBeFocused();
	await choose( 'Use Block Setting' );
	await expect
		.poll( () => layers( canvas ) )
		.toEqual( [ NONE, NONE, RED, NONE ] );

	const post = await publish( page );
	await page.goto( `/?p=${ post }` );
	expect( await layers( page ) ).toEqual( [ NONE, NONE, RED, NONE ] );

	await page.goto( `/wp-admin/post.php?post=${ post }&action=edit` );
	await editorReady( page );
	await expect
		.poll( () => layers( canvas ) )
		.toEqual( [ NONE, NONE, RED, NONE ] );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );
} );

test( 'an image slider becomes a marquee in its settings, held while selected', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		const image =
			'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
		dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/image-slider', {
				images: [ 1, 2, 3, 4, 5, 6 ].map( ( id ) => ( {
					id,
					url: image,
					alt: `Alt ${ id }`,
				} ) ),
				carouselPerColumn: { Desktop: 4, Tablet: 2, Mobile: 1 },
				layoutHeight: { Desktop: 200, Tablet: 200, Mobile: 200 },
				// The play/pause button is not there for the videos.
				enableBackgroundVideo: {
					Desktop: false,
					Tablet: false,
					Mobile: false,
				},
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const settings = page.locator( '.block-editor-block-inspector' );
	const row = ( root ) =>
		root.locator(
			'.is-mode-marquee .swiper-initialized > .swiper-wrapper'
		);
	// Whether the row moves within half a second.
	const moves = async ( root ) =>
		row( root ).evaluate( async ( wrapper ) => {
			const left = () => wrapper.getBoundingClientRect().left;
			const before = left();
			await new Promise( ( resolve ) => setTimeout( resolve, 500 ) );
			return Math.abs( left() - before ) > 1;
		} );
	const select = ( isSelected ) =>
		page.evaluate( ( on ) => {
			const { dispatch, select: from } = window.wp.data;
			const { selectBlock, clearSelectedBlock } =
				dispatch( 'core/block-editor' );
			if ( on ) {
				selectBlock(
					from( 'core/block-editor' )
						.getBlocks()
						.find( ( { name } ) => name.endsWith( 'image-slider' ) )
						.clientId
				);
			} else {
				clearSelectedBlock();
			}
		}, isSelected );
	const panel = settings.getByRole( 'button', {
		name: 'Carousel Settings',
		exact: true,
	} );
	if ( ( await panel.getAttribute( 'aria-expanded' ) ) !== 'true' ) {
		await panel.click();
	}
	await expect( row( canvas ) ).toHaveCount( 0 );

	const mode = settings
		.locator( '.gslider-select-control', { hasText: 'Carousel Mode' } )
		.getByRole( 'combobox' );
	await mode.selectOption( 'marquee' );
	await expect( row( canvas ) ).toHaveCount( 1 );
	await expect(
		settings.getByRole( 'button', { name: 'Carousel Effect', exact: true } )
	).toHaveCount( 0 );
	await expect(
		canvas.getByRole( 'button', { name: 'Play carousel' } )
	).toBeVisible();
	expect( await moves( canvas ) ).toBe( false );

	// A setting starts the preview again. It is still held.
	await settings.getByLabel( 'Reverse Autoplay Direction' ).click();
	await expect( row( canvas ) ).toHaveCount( 1 );
	expect( await moves( canvas ) ).toBe( false );

	await select( false );
	await expect.poll( () => moves( canvas ) ).toBe( true );
	await select( true );
	await expect.poll( () => moves( canvas ) ).toBe( false );

	const { id, link } = await page.evaluate( async () => {
		const { dispatch, select: from } = window.wp.data;
		dispatch( 'core/editor' ).editPost( {
			title: 'Marquee',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return from( 'core/editor' ).getCurrentPost();
	} );
	await page.goto( `/wp-admin/post.php?post=${ id }&action=edit` );
	await editorReady( page );
	await expect( row( canvas ) ).toHaveCount( 1 );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );

	await page.goto( link );
	await row( page ).scrollIntoViewIfNeeded();
	await expect.poll( () => moves( page ) ).toBe( true );
	await expect(
		page.getByRole( 'button', { name: 'Pause carousel' } )
	).toBeVisible();
} );
