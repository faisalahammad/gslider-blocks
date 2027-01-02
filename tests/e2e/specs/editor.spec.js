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
	'before-after',
	'flexi-content',
	'image-slider',
	'logo-carousel',
	'news-ticker',
	'post-carousel',
	'product-carousel',
	'testimonial',
];

const sameOnAll = ( value ) => ( {
	Desktop: value,
	Tablet: value,
	Mobile: value,
} );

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

/**
 * Names of the blocks of the plugin that the inserter offers.
 *
 * @param {Object} page Playwright page.
 * @return {Promise<string[]>} The names without the prefix.
 */
const offered = ( page ) =>
	page.evaluate( () =>
		window.wp.data
			.select( 'core/block-editor' )
			.getInserterItems()
			.map( ( { name } ) => name.split( '/' ) )
			.filter( ( [ prefix ] ) => prefix === 'gslider-blocks' )
			.map( ( [ , name ] ) => name )
	);

test( 'the inserter offers every block', async ( { page } ) => {
	await openEditor( page, '/wp-admin/post-new.php?post_type=page' );
	expect( await offered( page ) ).toEqual( expect.arrayContaining( BLOCKS ) );
} );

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
	// In Safari a request of WordPress that the click cuts off is an error.
	await page.goto( '/wp-admin/edit.php?s=filtered-author-draft', {
		waitUntil: 'networkidle',
	} );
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

	// The next browser looks for the same draft, and saves only a change.
	const title = `filtered-author-draft ${ Date.now() }`;
	const saved = await page.evaluate( async ( newTitle ) => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/editor' ).editPost( { title: newTitle } );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).didPostSaveRequestSucceed();
	}, title );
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
	).toBe( title );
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
		const blockId = async () => ( await attributes() ).blockId;
		// A comparison without a setting has no CSS of its own.
		await expect
			.poll( block === 'before-after' ? blockId : style )
			.toBeTruthy();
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

/*
 * One entry per preset of the image slider. A row is a selector in the slider, a
 * CSS property, and its value at 1280, 820 and 390 px, or one value for all.
 * `within` is an element and the one it stands on. `count` is the number of
 * pictures.
 */
const LIGHT_TEXT = 'rgb(250, 250, 250)';
const IMAGE_SLIDER_PRESETS = {
	Hero: {
		look: [
			[ '.gslider-image-slider-content-wrapper', 'z-index', '1' ],
			[ '.gslider-image-slider-caption', 'text-align', 'start' ],
			[
				'.gslider-image-slider-caption',
				'font-size',
				'88px',
				'64px',
				'46px',
			],
			[ '.gslider-image-slider-button', 'font-size', '16px' ],
			[
				'.gslider-image-slider-button',
				'text-decoration-line',
				'underline',
			],
			// The button stands beside the arrows, at the top on a phone.
			[ '.gslider-play-pause', 'right', '172px', '152px', '120px' ],
			[ '.gslider-play-pause', 'width', '48px', '48px', '44px' ],
			// The names have the line with the time.
			[ '.swiper-pagination', 'margin-bottom', '54px', '54px', '44px' ],
			[ '.gslider-autoplay-progress', 'display', 'none' ],
		],
		changes: {
			imageCaptionColor: '#ff0000',
			imageCaptionFontSize: sameOnAll( '30' ),
			imageButtonColor: '#00ff00',
			navigationArrowGap: sameOnAll( '20' ),
			paginationFractionColor: '#0000ff',
		},
		changed: [
			[ '.gslider-image-slider-caption', 'color', 'rgb(255, 0, 0)' ],
			[ '.gslider-image-slider-caption', 'font-size', '30px' ],
			[ '.gslider-image-slider-button', 'color', 'rgb(0, 255, 0)' ],
			[
				'.gslider-navigation-default-icon-wrapper',
				'column-gap',
				'20px',
			],
			[ '.swiper-pagination', 'color', 'rgb(0, 0, 255)' ],
		],
	},
	Orbit: {
		look: [
			[ '', '--gslider-per-view', '4', '3', '1.8' ],
			[ '.gslider-image-item', 'aspect-ratio', '3 / 4' ],
			[ '.gslider-image-item', 'border-radius', '14px' ],
			[ '.swiper-wrapper', 'transform-style', 'preserve-3d' ],
			[ '.swiper-slide-active', 'opacity', '1' ],
			[ '.gslider-image-slider-caption', 'color', LIGHT_TEXT ],
			[ '.gslider-image-slider-caption', 'text-align', 'center' ],
			[
				'.gslider-image-slider-caption',
				'font-size',
				'24px',
				'22px',
				'18px',
			],
			[ '.swiper-button-next', 'color', LIGHT_TEXT ],
			[ '.swiper-button-next', 'width', '44px' ],
		],
		changes: {
			imageCaptionColor: '#ff0000',
			navigationArrowColor: '#00ff00',
			navigationArrowGap: sameOnAll( '20' ),
		},
		changed: [
			[ '.gslider-image-slider-caption', 'color', 'rgb(255, 0, 0)' ],
			[ '.swiper-button-next', 'color', 'rgb(0, 255, 0)' ],
			[
				'.gslider-navigation-default-icon-wrapper',
				'column-gap',
				'20px',
			],
		],
	},
	Thumbnails: {
		look: [
			[ '.gslider-image-slider-caption', 'color', 'rgb(23, 33, 43)' ],
			[ '.gslider-image-slider-caption', 'font-weight', '600' ],
			[ '.gslider-image-slider-caption', 'min-height', '64px' ],
			[ '', 'background-color', 'rgb(233, 237, 241)' ],
			[ '', 'padding-top', '16px', '16px', '8px' ],
			[ '.swiper-button-next', 'width', '44px' ],
			[ '.swiper-button-next', 'background-color', 'rgb(23, 33, 43)' ],
			// A column, and a strip below on a phone.
			[
				'.gslider-post-thumbs .swiper-wrapper',
				'flex-direction',
				'column',
				'column',
				'row',
			],
		],
		within: [ '.swiper-button-prev', '.gslider-image-slider-caption' ],
		changes: {
			imageCaptionColor: '#ff0000',
			imageCaptionNormalClassicColor: '#00ff00',
			globalNormalClassicColor: '#0000ff',
			navigationArrowWidth: sameOnAll( '30' ),
			thumbnailSideWidth: sameOnAll( 150 ),
		},
		changed: [
			[ '.gslider-image-slider-caption', 'color', 'rgb(255, 0, 0)' ],
			[
				'.gslider-image-slider-caption',
				'background-color',
				'rgb(0, 255, 0)',
			],
			[ '', 'background-color', 'rgb(0, 0, 255)' ],
			[ '.swiper-button-next', 'width', '30px' ],
			[ '.gslider-post-thumbs', 'width', '150px' ],
		],
	},
	'Gallery Grid': {
		// Two pages on a desktop.
		count: 9,
		look: [
			[ '.gslider-image-item img', 'filter', 'grayscale(1)' ],
			[ '.gslider-image-slider-caption', 'font-weight', '600' ],
			[
				'.gslider-image-slider-caption',
				'background-color',
				'rgb(11, 11, 11)',
			],
			[ '.swiper-button-next', 'width', '64px', '64px', '56px' ],
			[ '.swiper-button-next', 'border-radius', '0px' ],
			[ '.swiper-pagination', 'font-size', '44px', '44px', '34px' ],
			[ '.swiper-pagination', 'left', '0px' ],
			// The last of nine pictures stands in both rows.
			[ '', '--gslider-fill-last', '100%' ],
		],
		changes: {
			imageCaptionColor: '#ff0000',
			paginationFractionColor: '#0000ff',
			paginationFractionFontSize: sameOnAll( '20' ),
			navigationArrowWidth: sameOnAll( '40' ),
			carouselPerColumnGap: sameOnAll( 20 ),
			carouselPerColumn: sameOnAll( 3 ),
			imageLinkHoverEffect: 'none',
		},
		changed: [
			[ '.gslider-image-slider-caption', 'color', 'rgb(255, 0, 0)' ],
			[ '.swiper-pagination', 'color', 'rgb(0, 0, 255)' ],
			[ '.swiper-pagination', 'font-size', '20px' ],
			[ '.swiper-button-next', 'width', '40px' ],
			[ '.swiper-slide', 'margin-right', '20px' ],
			[ '.gslider-image-item img', 'filter', 'none' ],
		],
	},
	Arches: {
		look: [
			// The middle picture at full size, its neighbors smaller.
			[ '.swiper-slide-active .gslider-image-item', 'scale', 'none' ],
			[
				'.swiper-slide-active + .swiper-slide .gslider-image-item',
				'scale',
				'0.76',
			],
			[
				'.swiper-slide-active .gslider-image-item img',
				'border-radius',
				'999px 999px 0px 0px',
			],
			[
				'.swiper-slide-active .gslider-image-slider-caption',
				'opacity',
				'1',
			],
			[
				'.swiper-slide-active + .swiper-slide .gslider-image-slider-caption',
				'opacity',
				'0',
			],
			[
				'.gslider-image-slider-caption',
				'font-size',
				'23px',
				'23px',
				'20px',
			],
			[ '.gslider-image-slider-caption', 'color', 'rgb(65, 64, 31)' ],
			[ '.swiper-button-next', 'width', '44px' ],
			[ '', 'background-color', 'rgb(248, 240, 226)' ],
			[ '', 'padding-top', '66px', '66px', '48px' ],
		],
		changes: {
			imageCaptionColor: '#ff0000',
			imageCaptionFontSize: sameOnAll( '30' ),
			navigationArrowGap: sameOnAll( '20' ),
			globalNormalClassicColor: '#00ff00',
			carouselPerColumnGap: sameOnAll( 40 ),
		},
		changed: [
			[ '.gslider-image-slider-caption', 'color', 'rgb(255, 0, 0)' ],
			[ '.gslider-image-slider-caption', 'font-size', '30px' ],
			[ '.gslider-navigation-custom-icon-wrapper', 'column-gap', '20px' ],
			[ '', 'background-color', 'rgb(0, 255, 0)' ],
			[ '.swiper-slide', 'margin-right', '40px' ],
		],
	},
	Framed: {
		look: [
			// Three sizes of one Height.
			[ '.gslider-image-slider-content-wrapper', 'zoom', '1' ],
			[
				'.swiper-slide:nth-child(2) .gslider-image-slider-content-wrapper',
				'zoom',
				'0.7',
			],
			[
				'.swiper-slide:nth-child(3) .gslider-image-slider-content-wrapper',
				'zoom',
				'0.86',
			],
			[ '.gslider-image-item', 'border-top-width', '7px', '7px', '6px' ],
			[ '.gslider-image-item', 'padding-top', '30px', '30px', '18px' ],
			[ '.gslider-image-item img', 'object-fit', 'contain' ],
			[
				'.gslider-image-slider-caption',
				'background-color',
				'rgb(255, 255, 255)',
			],
			[ '.swiper-button-next', 'width', '56px' ],
			[ '', 'background-color', 'rgb(183, 195, 173)' ],
			[ '', 'padding-top', '118px', '118px', '104px' ],
		],
		changes: {
			imageCaptionColor: '#ff0000',
			imageCaptionFontSize: sameOnAll( '30' ),
			navigationArrowGap: sameOnAll( '20' ),
			globalNormalClassicColor: '#00ff00',
			carouselPerColumnGap: sameOnAll( 40 ),
			layoutHeight: sameOnAll( '200' ),
		},
		changed: [
			[ '.gslider-image-slider-caption', 'color', 'rgb(255, 0, 0)' ],
			[ '.gslider-image-slider-caption', 'font-size', '30px' ],
			[ '.gslider-navigation-custom-icon-wrapper', 'column-gap', '20px' ],
			[ '', 'background-color', 'rgb(0, 255, 0)' ],
			[ '.swiper-slide', 'margin-right', '40px' ],
			[ '', '--gslider-framed-height', '200px' ],
		],
	},
	Stack: {
		look: [
			[ '', 'background-color', 'rgb(243, 205, 91)' ],
			[ '', 'padding-bottom', '120px', '120px', '112px' ],
			[
				'.swiper-slide-active .gslider-image-slider-content-wrapper',
				'padding-top',
				'16px',
				'16px',
				'11px',
			],
			// Two lines of text, also for a short one.
			[
				'.gslider-image-slider-caption',
				'height',
				'48px',
				'48px',
				'42px',
			],
			[ '.gslider-image-slider-caption', 'font-style', 'italic' ],
			[ '.swiper-button-next', 'width', '52px' ],
			[
				'.gslider-navigation-default-icon-wrapper',
				'bottom',
				'34px',
				'34px',
				'26px',
			],
			// The number is on the line of the arrows.
			[ '.swiper-pagination', 'line-height', '52px' ],
			[ '.swiper-pagination', 'padding-bottom', '34px', '34px', '26px' ],
		],
		changes: {
			globalNormalClassicColor: '#ff0000',
			imageNormalClassicColor: '#00ff00',
			imageCaptionFontSize: sameOnAll( '15' ),
			navigationArrowGap: sameOnAll( '120' ),
			paginationFractionColor: '#0000ff',
			paginationFractionLineHeight: sameOnAll( '30' ),
		},
		changed: [
			[ '', 'background-color', 'rgb(255, 0, 0)' ],
			[
				'.gslider-image-slider-content-wrapper',
				'background-color',
				'rgb(0, 255, 0)',
			],
			[ '.gslider-image-slider-caption', 'font-size', '15px' ],
			[
				'.gslider-navigation-default-icon-wrapper',
				'column-gap',
				'120px',
			],
			[ '.swiper-pagination', 'color', 'rgb(0, 0, 255)' ],
			[ '.swiper-pagination', 'line-height', '30px' ],
		],
	},
	Coverflow: {
		look: [
			[
				'',
				'background-image',
				'radial-gradient(at 50% 38%, rgb(53, 58, 99) 0%, rgb(20, 22, 43) 58%, rgb(11, 12, 24) 100%)',
			],
			[ '', 'padding-top', '46px', '46px', '34px' ],
			// The mirror needs a cover that does not cut what is below it.
			[ '.gslider-image-item', 'overflow', 'visible' ],
			// Only the title of the middle cover shows.
			[
				'.swiper-slide-active .gslider-image-slider-caption',
				'opacity',
				'1',
			],
			[
				'.swiper-slide:not(.swiper-slide-active) .gslider-image-slider-caption',
				'opacity',
				'0',
			],
			[
				'.swiper-slide-active .gslider-image-slider-caption',
				'padding-top',
				'92px',
				'92px',
				'70px',
			],
			[ '.swiper-pagination', 'width', '210px', '210px', '160px' ],
			[ '.swiper-button-next', 'width', '44px' ],
		],
		changes: {
			globalNormalGradientColor:
				'linear-gradient(90deg, #ff0000 0%, #0000ff 100%)',
			imageCaptionFontSize: sameOnAll( '30' ),
			paginationProgressbarHeight: sameOnAll( '6' ),
			navigationArrowGap: sameOnAll( '300' ),
		},
		changed: [
			[
				'',
				'background-image',
				'linear-gradient(90deg, rgb(255, 0, 0) 0%, rgb(0, 0, 255) 100%)',
			],
			[ '.gslider-image-slider-caption', 'font-size', '30px' ],
			[ '.swiper-pagination', 'height', '6px' ],
			[
				'.gslider-navigation-default-icon-wrapper',
				'column-gap',
				'300px',
			],
		],
	},
	Panorama: {
		press: '.gslider-play-pause',
		look: [
			[ '', 'overflow-x', 'clip' ],
			[ '.swiper-slide', 'margin-right', '6px', '4px', '3px' ],
			[ '.gslider-image-item img', 'object-fit', 'cover' ],
			[ '.gslider-play-pause', 'width', '44px' ],
			[ '.gslider-play-pause', 'background-color', 'rgb(255, 255, 255)' ],
			[ '.gslider-play-pause', 'color', 'rgb(22, 24, 29)' ],
			[ '.swiper-button-next', 'color', 'rgb(22, 24, 29)' ],
		],
		changes: {
			carouselPerColumnGap: sameOnAll( 40 ),
			navigationArrowColor: '#ff0000',
			globalNormalClassicColor: '#00ff00',
		},
		changed: [
			[ '.swiper-slide', 'margin-right', '40px' ],
			[ '.swiper-button-next', 'color', 'rgb(255, 0, 0)' ],
			[ '', 'background-color', 'rgb(0, 255, 0)' ],
		],
	},
	'Next Up': {
		look: [
			[
				'.gslider-image-slider-caption',
				'font-size',
				'48px',
				'40px',
				'30px',
			],
			[ '.gslider-image-slider-caption', 'top', '0px' ],
			[ '.gslider-image-slider-caption', 'text-align', 'start' ],
			// The next picture, small and above the current one.
			[ '.swiper-slide-active + .swiper-slide', 'z-index', '9999' ],
			[ '.swiper-slide-active + .swiper-slide', 'border-radius', '80px' ],
			[ '.swiper-button-next', 'width', '56px', '56px', '48px' ],
			[
				'.gslider-navigation-default-icon-wrapper',
				'left',
				'44px',
				'32px',
				'18px',
			],
			// The number stands beside the arrows. A phone has none.
			[ '.swiper-pagination', 'left', '186px', '174px', 'auto' ],
			[ '.swiper-pagination', 'bottom', '40px', '30px', 'auto' ],
		],
		changes: {
			imageCaptionColor: '#ff0000',
			imageCaptionFontSize: sameOnAll( '30' ),
			navigationArrowNormalClassicColor: '#00ff00',
			navigationArrowGap: sameOnAll( '20' ),
			paginationFractionColor: '#0000ff',
		},
		changed: [
			[ '.gslider-image-slider-caption', 'color', 'rgb(255, 0, 0)' ],
			[ '.gslider-image-slider-caption', 'font-size', '30px' ],
			[ '.swiper-button-next', 'background-color', 'rgb(0, 255, 0)' ],
			[
				'.gslider-navigation-default-icon-wrapper',
				'column-gap',
				'20px',
			],
			[ '.swiper-pagination', 'color', 'rgb(0, 0, 255)' ],
		],
	},
	Unfold: {
		look: [
			[
				'.gslider-image-slider-caption',
				'font-size',
				'34px',
				'28px',
				'26px',
			],
			[ '.gslider-image-slider-caption', 'text-align', 'start' ],
			[ '.gslider-image-slider-door-name', 'font-size', '17px' ],
			[
				'.gslider-image-slider-door-name',
				'writing-mode',
				'vertical-rl',
				'vertical-rl',
				'horizontal-tb',
			],
			// Upright doors, that lie on a phone.
			[ '.swiper-wrapper', 'flex-direction', 'row', 'row', 'column' ],
			[ '.swiper-slide-active', 'height', '560px', '470px', '340px' ],
			[ '.swiper-slide-active', 'border-radius', '20px', '20px', '16px' ],
			[ '.swiper-slide-next', 'visibility', 'visible' ],
		],
		changes: {
			imageCaptionColor: '#ff0000',
			imageCaptionFontSize: sameOnAll( '20' ),
			carouselPerColumnGap: sameOnAll( 30 ),
			layoutHeight: sameOnAll( '400' ),
			unfoldDoors: sameOnAll( 3 ),
			unfoldClosedSize: sameOnAll( 50 ),
		},
		changed: [
			[ '.gslider-image-slider-caption', 'color', 'rgb(255, 0, 0)' ],
			[ '.gslider-image-slider-caption', 'font-size', '20px' ],
			[ '.swiper-slide-active', 'margin-right', '30px' ],
			[ '.swiper-slide-active', 'height', '400px' ],
			[ '.swiper-slide-next', 'width', '50px' ],
			[ '.swiper-slide:nth-child(4)', 'visibility', 'hidden' ],
		],
	},
};

for ( const [
	name,
	{ look, within, press, changes, changed, count = 5 },
] of Object.entries( IMAGE_SLIDER_PRESETS ) ) {
	test( `the preset ${ name } of the image slider is the same in the editor and on the page`, async ( {
		page,
	} ) => {
		// The canvas beside the sidebar is as wide as a desktop.
		await page.setViewportSize( { width: 1600, height: 900 } );
		await openEditor( page, '/wp-admin/post-new.php' );
		const id = await page.evaluate( ( length ) => {
			const { createBlock } = window.wp.blocks;
			const { dispatch } = window.wp.data;
			const slider = createBlock( 'gslider-blocks/image-slider', {
				images: Array.from( { length }, ( _, index ) => index + 1 ).map(
					( number ) => ( {
						id: number,
						url: `/wp-content/plugins/gslider-blocks/assets/images/patterns/product-${
							( ( number - 1 ) % 5 ) + 1
						}.svg`,
						alt: `Alt ${ number }`,
						caption: `Caption ${ number }`,
						buttonText: 'More',
						buttonLink: '/ready/',
					} )
				),
			} );
			// A dark part of the page with light text.
			const color = { background: '#101010', text: '#fafafa' };
			dispatch( 'core/block-editor' ).insertBlock(
				createBlock( 'core/group', { style: { color } }, [ slider ] )
			);
			dispatch( 'core/block-editor' ).selectBlock( slider.clientId );
			dispatch( 'core/edit-post' ).openGeneralSidebar(
				'edit-post/block'
			);
			return slider.clientId;
		}, count );
		const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
		const settings = page.locator( '.block-editor-block-inspector' );
		const wrapper = '.gslider-image-slider-wrapper';
		const attributes = () =>
			page.evaluate(
				( block ) =>
					window.wp.data
						.select( 'core/block-editor' )
						.getBlockAttributes( block ),
				id
			);
		const expectLook = async ( root, rows, column = 0 ) => {
			await expect(
				root.locator( '.swiper-initialized:not(.gslider-post-thumbs)' )
			).toHaveCount( 1 );
			await expect
				.poll( () =>
					root
						.locator( wrapper )
						.evaluate(
							( element, wanted ) =>
								wanted.map( ( [ selector, property ] ) => [
									selector,
									property,
									element.ownerDocument.defaultView
										.getComputedStyle(
											selector
												? element.querySelector(
														selector
												  )
												: element
										)
										.getPropertyValue( property ),
								] ),
							rows
						)
				)
				.toEqual(
					rows.map( ( [ selector, property, ...values ] ) => [
						selector,
						property,
						values[ column ] ?? values[ 0 ],
					] )
				);
		};
		const expectWithin = async ( root ) => {
			if ( ! within ) {
				return;
			}
			const [ inner, outer ] = await Promise.all(
				within.map( ( selector ) =>
					root.locator( selector ).first().boundingBox()
				)
			);
			expect( inner.x ).toBeGreaterThanOrEqual( outer.x );
			expect( inner.y ).toBeGreaterThanOrEqual( outer.y );
		};
		// The arrow takes a press. In a preset without arrows it is a closed door,
		// the second bullet, or the button of a row that never stops.
		const expectPress = async ( root ) => {
			if ( press ) {
				const button = root.locator( press );
				const label = await button.getAttribute( 'aria-label' );
				await button.click( { timeout: 5000 } );
				await expect( button ).not.toHaveAttribute(
					'aria-label',
					label
				);
				return;
			}
			const activeImage = root.locator( '.swiper-slide-active img' );
			const arrow = root.locator( '.swiper-button-next' );
			const door = root.locator( '.gslider-image-slider-door:visible' );
			const alt = await activeImage.first().getAttribute( 'alt' );
			let control = root.locator( '.swiper-pagination-bullet' ).nth( 1 );
			if ( await arrow.count() ) {
				control = arrow;
			} else if ( await door.count() ) {
				control = door.first();
			}
			await control.click( { timeout: 5000 } );
			await expect( activeImage.first() ).not.toHaveAttribute(
				'alt',
				alt,
				{ timeout: 3000 }
			);
		};
		const publish = () =>
			page.evaluate( async () => {
				const { dispatch, select } = window.wp.data;
				// Private, so it is not in the post sliders of the other tests.
				dispatch( 'core/editor' ).editPost( {
					title: 'Preset',
					status: 'private',
				} );
				await dispatch( 'core/editor' ).savePost();
				return select( 'core/editor' ).getCurrentPost();
			} );

		// One click, and one step back.
		await expect( canvas.locator( '.swiper-initialized' ) ).toHaveCount(
			1
		);
		// The panel is open from the start.
		await expect(
			settings.getByRole( 'button', { name: 'Presets', exact: true } )
		).toHaveAttribute( 'aria-expanded', 'true' );
		const before = await attributes();
		const preset = settings.getByText( name, { exact: true } );
		await preset.click();
		await expect( canvas.locator( wrapper ) ).toHaveClass( /is-preset-/ );
		await page.getByRole( 'button', { name: 'Undo', exact: true } ).click();
		await expect( canvas.locator( wrapper ) ).not.toHaveClass(
			/is-preset-/
		);
		await expect.poll( attributes ).toEqual( before );
		await preset.click();
		await expectLook( canvas, look );
		await expectWithin( canvas );
		for ( const device of [ 'Desktop', 'Tablet', 'Mobile' ] ) {
			await page.evaluate(
				( type ) =>
					window.wp.data
						.dispatch( 'core/editor' )
						.setDeviceType( type ),
				device
			);
			// The slider starts anew with the device.
			await expect( () => expectPress( canvas ) ).toPass( {
				timeout: 20000,
			} );
		}

		const post = await publish();
		for ( const [ column, width ] of [ 1280, 820, 390 ].entries() ) {
			await page.setViewportSize( { width, height: 900 } );
			await page.goto( post.link );
			await expectLook( page, look, column );
			await expectWithin( page );
			await expectPress( page );
			expect(
				await page.evaluate(
					() =>
						document.documentElement.scrollWidth -
						document.documentElement.clientWidth
				)
			).toBe( 0 );
		}

		// What the sidebar sets afterwards wins.
		await page.setViewportSize( { width: 1600, height: 900 } );
		await page.goto( `/wp-admin/post.php?post=${ post.id }&action=edit` );
		await editorReady( page );
		await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount(
			0
		);
		await page.evaluate( ( values ) => {
			const { dispatch, select } = window.wp.data;
			const [ group ] = select( 'core/block-editor' ).getBlocks();
			dispatch( 'core/block-editor' ).updateBlockAttributes(
				group.innerBlocks[ 0 ].clientId,
				values
			);
		}, changes );
		await expectLook( canvas, changed );
		await publish();
		await page.goto( post.link );
		await expectLook( page, changed );
	} );
}

test( 'a print of the preset Stack shows the focus of its link, and keeps its margin without a text', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	const block = await page.evaluate( () => {
		const { dispatch } = window.wp.data;
		const slider = window.wp.blocks.createBlock(
			'gslider-blocks/image-slider',
			{
				images: [ 1, 2, 3 ].map( ( number ) => ( {
					id: number,
					url: `/wp-content/plugins/gslider-blocks/assets/images/patterns/product-${ number }.svg`,
					alt: `Alt ${ number }`,
					caption: `Caption ${ number }`,
				} ) ),
			}
		);
		dispatch( 'core/block-editor' ).insertBlock( slider );
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
		return slider.clientId;
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const settings = page.locator( '.block-editor-block-inspector' );
	// The panel is open from the start.
	await expect(
		settings.getByRole( 'button', { name: 'Presets', exact: true } )
	).toHaveAttribute( 'aria-expanded', 'true' );
	await settings.getByText( 'Stack', { exact: true } ).click();
	await expect( canvas.locator( '.is-preset-stack' ) ).toHaveCount( 1 );
	await page.evaluate(
		( id ) =>
			window.wp.data
				.dispatch( 'core/block-editor' )
				.updateBlockAttributes( id, {
					enableLightbox: {
						Desktop: true,
						Tablet: true,
						Mobile: true,
					},
					showCaption: { Desktop: true, Tablet: true, Mobile: false },
				} ),
		block
	);
	// The style of the changed settings is ready.
	await expect
		.poll( () =>
			page.evaluate(
				( id ) =>
					window.wp.data
						.select( 'core/block-editor' )
						.getBlockAttributes( id )
						.blockStyle.includes( 'display: none' ),
				block
			)
		)
		.toBe( true );
	const post = await publish( page );

	for ( const [ width, margin ] of [
		[ 1280, 0 ],
		[ 390, 11 ],
	] ) {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( `/?p=${ post }` );
		await expect( page.locator( '.swiper-initialized' ) ).toHaveCount( 1 );
		// A key before it, so the focus counts as one from the keyboard.
		await page.keyboard.press( 'Tab' );
		const print = page.locator(
			'.swiper-slide-active .gslider-image-slider-content-wrapper'
		);
		await print.locator( '.gslider-image-link' ).focus();
		const look = await print.evaluate( ( element ) => {
			const ring = window.getComputedStyle( element, '::after' );
			const last =
				element.querySelector( '.gslider-image-slider-caption' )
					?.offsetHeight > 0
					? '.gslider-image-slider-caption'
					: '.gslider-image-item';
			const { offsetTop, offsetHeight } = element.querySelector( last );
			return {
				outline: ring.outlineStyle,
				ringHeight: Math.round( parseFloat( ring.height ) ),
				height: element.clientHeight,
				margin: element.clientHeight - offsetTop - offsetHeight,
			};
		} );
		expect( look ).toEqual( {
			outline: 'solid',
			ringHeight: look.height,
			height: look.height,
			margin,
		} );
	}
} );

test( 'every image slider follows the preview of the editor, without a change to the post', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const preview = ( device ) =>
		page.evaluate(
			( type ) =>
				window.wp.data.dispatch( 'core/editor' ).setDeviceType( type ),
			device
		);
	const select = ( index ) =>
		page.evaluate( ( n ) => {
			const editor = window.wp.data.select( 'core/block-editor' );
			const { selectBlock, clearSelectedBlock } =
				window.wp.data.dispatch( 'core/block-editor' );
			return n === null
				? clearSelectedBlock()
				: selectBlock( editor.getBlocks()[ n ].clientId );
		}, index );
	const history = () =>
		page.evaluate( () => ( {
			changed: window.wp.data.select( 'core/editor' ).isEditedPostDirty(),
			undo: window.wp.data.select( 'core' ).hasUndo(),
		} ) );
	const untouched = { changed: false, undo: false };
	const arrows = ( root ) =>
		root
			.locator( '.gslider-image-slider-wrapper' )
			.evaluateAll( ( sliders ) =>
				sliders.map(
					( slider ) =>
						[
							...slider.querySelectorAll(
								'.swiper-button-prev, .swiper-button-next'
							),
						].filter( ( { offsetWidth } ) => offsetWidth ).length
				)
			);
	const expectArrows = ( root, count ) =>
		expect.poll( () => arrows( root ) ).toEqual( [ count, count ] );

	// Slider one was saved by an older version, in the phone preview.
	await page.evaluate( () => {
		const image =
			'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
		window.wp.data.dispatch( 'core/block-editor' ).insertBlocks(
			[ { deviceType: 'Mobile' }, {} ].map( ( device ) =>
				window.wp.blocks.createBlock( 'gslider-blocks/image-slider', {
					images: [ 'Alt 1', 'Alt 2', 'Alt 3' ].map( ( alt ) => ( {
						url: image,
						alt,
					} ) ),
					showNavigation: {
						Desktop: true,
						Tablet: true,
						Mobile: false,
					},
					...device,
				} )
			)
		);
	} );
	await expectArrows( canvas, 2 );
	await select( 1 );
	await preview( 'Mobile' );
	await expectArrows( canvas, 0 );
	const post = await publish( page );

	await page.goto( `/wp-admin/post.php?post=${ post }&action=edit` );
	await editorReady( page );
	await expectArrows( canvas, 2 );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );
	for ( const selected of [ null, 0, 1 ] ) {
		await select( selected );
		for ( const [ device, count ] of [
			[ 'Mobile', 0 ],
			[ 'Tablet', 2 ],
			[ 'Mobile', 0 ],
			[ 'Desktop', 2 ],
		] ) {
			await preview( device );
			await expectArrows( canvas, count );
		}
		expect( await history() ).toEqual( untouched );
	}

	for ( const [ width, count ] of [
		[ 1280, 2 ],
		[ 820, 2 ],
		[ 390, 0 ],
	] ) {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( `/?p=${ post }` );
		await expectArrows( page, count );
	}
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
	await settings
		.getByRole( 'button', { name: 'Show / Hide Elements', exact: true } )
		.click();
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
 * The comparison in the editor that is open.
 *
 * @param {Object} page Playwright page.
 * @return {Promise<Object>} Its frame, and what the editor says.
 */
const comparisonIn = async ( page ) => {
	const frame = page
		.frameLocator( 'iframe[name="editor-canvas"]' )
		.locator( '.gslider-before-after-frame' );
	const handle = frame.locator( '.gslider-before-after-handle' );
	await expect( handle ).toBeVisible();
	await frame.scrollIntoViewIfNeeded();
	return {
		frame,
		/** Place of the handle, in percent of the width. */
		place: async () => {
			const outer = await frame.boundingBox();
			const inner = await handle.boundingBox();
			return Math.round(
				( ( inner.x + inner.width / 2 - outer.x ) / outer.width ) * 100
			);
		},
		selected: () =>
			page.evaluate(
				() =>
					window.wp.data
						.select( 'core/block-editor' )
						.getSelectedBlock()?.name
			),
		isChanged: () =>
			page.evaluate( () =>
				window.wp.data.select( 'core/editor' ).isEditedPostDirty()
			),
	};
};

// Opens the page "before-after" in the editor.
const openComparison = async ( page ) => {
	await signIn( page );
	const response = await page.request.get(
		'/wp-json/wp/v2/pages?slug=before-after'
	);
	const [ { id } ] = await response.json();
	await page.goto( `/wp-admin/post.php?post=${ id }&action=edit` );
	await editorReady( page );
	return comparisonIn( page );
};

// Puts a comparison into a new post.
const newComparison = async ( page ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const images = '/wp-content/plugins/gslider-blocks/assets/images';
		window.wp.data.dispatch( 'core/block-editor' ).insertBlock(
			window.wp.blocks.createBlock( 'gslider-blocks/before-after', {
				items: [
					{
						id: 'k3v9x2pq',
						beforeUrl: `${ images }/patterns/before-after-1-before.svg`,
						afterUrl: `${ images }/patterns/before-after-1-after.svg`,
					},
				],
			} )
		);
	} );
	return comparisonIn( page );
};

test( 'the first click on a comparison only selects the block', async ( {
	page,
} ) => {
	const { frame, place, selected } = await openComparison( page );
	expect( await selected() ).toBeUndefined();
	const { width } = await frame.boundingBox();
	const position = { x: width / 4, y: 20 };

	await frame.click( { position } );
	await expect.poll( selected ).toBe( 'gslider-blocks/before-after' );
	expect( await place() ).toBe( 50 );
	// The handle glides, so it has hardly moved yet. The input changes at once.
	expect(
		await frame.locator( '.gslider-before-after-range' ).inputValue()
	).toBe( '50' );

	// The second one shows that the first could have moved the divider.
	await frame.click( { position } );
	await expect.poll( place ).toBe( 25 );
} );

test( 'a drag on a comparison does not mark the post as changed', async ( {
	page,
} ) => {
	const { frame, place, selected, isChanged } = await openComparison( page );
	await frame.click( { position: { x: 20, y: 20 } } );
	await expect.poll( selected ).toBe( 'gslider-blocks/before-after' );

	const box = await frame.boundingBox();
	const y = box.y + box.height / 2;
	await page.mouse.move( box.x + box.width / 2, y );
	await page.mouse.down();
	await page.mouse.move( box.x + box.width * 0.3, y, { steps: 8 } );
	await page.mouse.up();
	await expect.poll( place ).toBe( 30 );
	expect( await isChanged() ).toBe( false );
} );

test( 'a comparison takes an alternative text and swaps its images', async ( {
	page,
} ) => {
	const { frame, selected } = await openComparison( page );
	await frame.click( { position: { x: 20, y: 20 } } );
	await expect.poll( selected ).toBe( 'gslider-blocks/before-after' );
	await page.evaluate( () =>
		window.wp.data
			.dispatch( 'core/edit-post' )
			.openGeneralSidebar( 'edit-post/block' )
	);
	const images = () =>
		frame
			.locator( '.gslider-before-after-image' )
			.evaluateAll( ( all ) =>
				all.map( ( { src, alt } ) => [ src.split( '/' ).pop(), alt ] )
			);

	await page
		.getByRole( 'group', { name: 'Before Alt Text' } )
		.getByRole( 'textbox' )
		.fill( 'Kitchen in 2019' );
	const typed = [
		[ 'before-after-1-before.svg', 'Kitchen in 2019' ],
		[ 'before-after-1-after.svg', 'New kitchen' ],
	];
	await expect.poll( images ).toEqual( typed );

	// The text goes with its image, and one undo takes both back.
	await page.getByRole( 'button', { name: 'Swap images' } ).click();
	await expect.poll( images ).toEqual( [ ...typed ].reverse() );
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).undo()
	);
	await expect.poll( images ).toEqual( typed );
} );

test( 'a comparison lists its presets in the panel and in the toolbar', async ( {
	page,
} ) => {
	const { frame, selected } = await newComparison( page );
	await frame.click( { position: { x: 20, y: 20 } } );
	await expect.poll( selected ).toBe( 'gslider-blocks/before-after' );
	await page.evaluate( () =>
		window.wp.data
			.dispatch( 'core/edit-post' )
			.openGeneralSidebar( 'edit-post/block' )
	);
	const settings = page.getByRole( 'region', { name: 'Editor settings' } );
	await settings
		.getByRole( 'button', { name: 'Presets', exact: true } )
		.click();
	const cards = settings.locator( '.gslider-preset-selector-card' );
	await expect( cards.first() ).toHaveAttribute( 'aria-pressed', 'true' );
	const names = await settings
		.locator( '.gslider-preset-selector-label' )
		.allTextContents();
	expect( names[ 0 ] ).toBe( 'Slider' );
	// The label of a select is not tied to it.
	const layout = settings
		.locator( '.gslider-select-control' )
		.filter( { hasText: 'Layout' } )
		.locator( 'select' );
	await expect( layout ).toHaveValue( 'classic' );
	await layout.selectOption( 'editorial' );
	const wrapper = frame.locator(
		'xpath=ancestor::*[contains(@class, "gslider-before-after-wrapper")]'
	);
	await expect( wrapper ).toHaveClass( /has-layout-editorial/ );
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).undo()
	);
	await expect( wrapper ).toHaveClass( /has-layout-classic/ );

	// A setting that is no longer the one of the preset, then the preset again.
	const type = () =>
		page.evaluate(
			() =>
				window.wp.data.select( 'core/block-editor' ).getSelectedBlock()
					.attributes.compareType
		);
	await page.evaluate( () => {
		const { select, dispatch } = window.wp.data;
		dispatch( 'core/block-editor' ).updateBlockAttributes(
			select( 'core/block-editor' ).getSelectedBlockClientId(),
			{ compareType: 'fade' }
		);
	} );
	await page
		.getByRole( 'toolbar', { name: 'Block tools' } )
		.getByRole( 'button', { name: 'Preset', exact: true } )
		.click();
	const entries = page
		.getByRole( 'menu', { name: 'Preset', exact: true } )
		.getByRole( 'menuitem' );
	expect( await entries.allTextContents() ).toEqual( names );
	await entries.first().click();
	await expect.poll( type ).toBe( 'wipe' );
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).undo()
	);
	await expect.poll( type ).toBe( 'fade' );
} );

test( 'the preset Collection puts the cases in a carousel, and one undo takes them back', async ( {
	page,
} ) => {
	const { frame } = await newComparison( page );
	const change = ( attributes ) =>
		page.evaluate( ( changed ) => {
			const { select, dispatch } = window.wp.data;
			const [ block ] = select( 'core/block-editor' )
				.getBlocks()
				.filter(
					( { name } ) => name === 'gslider-blocks/before-after'
				);
			dispatch( 'core/block-editor' ).selectBlock( block.clientId );
			if ( changed ) {
				dispatch( 'core/block-editor' ).updateBlockAttributes(
					block.clientId,
					{
						...changed,
						items: [ 'One', 'Two', 'Three' ].map(
							( title, index ) => ( {
								...block.attributes.items[ 0 ],
								id: `case${ index }`,
								title,
							} )
						),
					}
				);
			}
			return select( 'core/block-editor' ).getBlock( block.clientId )
				.attributes;
		}, attributes );
	await change( {
		showNavigation: { Desktop: false, Tablet: false, Mobile: false },
	} );
	await expect( frame ).toHaveCount( 3 );
	const first = await change();
	const pick = async ( name ) => {
		await page
			.getByRole( 'toolbar', { name: 'Block tools' } )
			.getByRole( 'button', { name: 'Preset', exact: true } )
			.click();
		await page
			.getByRole( 'menu', { name: 'Preset', exact: true } )
			.getByRole( 'menuitem', { name } )
			.click();
	};
	await pick( 'Collection' );
	const wrapper = frame
		.first()
		.locator(
			'xpath=ancestor::*[contains(@class, "gslider-before-after-wrapper")]'
		);
	await expect( wrapper ).toHaveClass( /has-layout-carousel/ );
	const track = wrapper.locator( '.swiper.swiper-initialized' );
	await expect( track ).toBeVisible();
	const count = wrapper.locator( '.gslider-before-after-count' );
	await expect( count ).toHaveText( '01 / 03' );
	// What shows of each case.
	const widths = () =>
		track.evaluate( ( element ) => {
			const frameBox = element.getBoundingClientRect();
			return [ ...element.querySelectorAll( '.swiper-slide' ) ].map(
				( slide ) => {
					const box = slide.getBoundingClientRect();
					return Math.max(
						0,
						Math.round(
							Math.min( box.right, frameBox.right ) -
								Math.max( box.left, frameBox.left )
						)
					);
				}
			);
		} );
	const whole =
		( await track.evaluate( ( { clientWidth } ) => clientWidth ) ) - 36;
	await expect.poll( widths ).toEqual( [ whole, 24, 0 ] );
	// The canvas does not go around: the last case has the one before it.
	await wrapper.locator( '.swiper-pagination-bullet' ).nth( 2 ).click();
	await expect( count ).toHaveText( '03 / 03' );
	await expect.poll( widths ).toEqual( [ 0, 24, whole ] );

	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).undo()
	);
	await expect( wrapper ).not.toHaveClass( /is-cases-carousel/ );
	expect( await change() ).toEqual( first );

	// The default preset leaves nothing of the carousel behind.
	await pick( 'Collection' );
	await expect( track ).toBeVisible();
	await pick( 'Slider' );
	await expect( wrapper ).toHaveClass( /is-cases-stack/ );
	expect( await change() ).toMatchObject( {
		collectionLayout: 'stack',
		infiniteLoop: false,
		showCaseCount: false,
		showNavigation: { Desktop: true, Tablet: true, Mobile: false },
		navigationArrowPosition: 'center',
	} );
} );

test( 'a comparison from the inserter has the look of the default preset, an older one keeps its own', async ( {
	page,
} ) => {
	const { frame, isChanged } = await newComparison( page );
	// The older one is saved, and opened again.
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).savePost()
	);
	await page.reload();
	await editorReady( page );
	await expect( frame ).toHaveCSS( 'border-radius', '0px' );
	expect( await isChanged() ).toBe( false );
	const comparisons = () =>
		page.evaluate( () =>
			window.wp.data
				.select( 'core/block-editor' )
				.getBlocks()
				.filter(
					( { name } ) => name === 'gslider-blocks/before-after'
				)
				.map( ( { clientId, attributes } ) => ( {
					clientId,
					attributes,
				} ) )
		);
	const [ older ] = await comparisons();

	await page
		.getByRole( 'button', { name: 'Block Inserter', exact: true } )
		.click();
	const library = page.getByRole( 'region', { name: 'Block Library' } );
	await library.getByRole( 'searchbox' ).fill( 'before after' );
	await library
		.getByRole( 'option', { name: 'Before/After', exact: true } )
		.first()
		.click();
	await expect.poll( async () => ( await comparisons() ).length ).toBe( 2 );
	await page.evaluate(
		( [ from, to ] ) =>
			window.wp.data
				.dispatch( 'core/block-editor' )
				.updateBlockAttributes( to.clientId, {
					items: from.attributes.items,
				} ),
		[
			older,
			( await comparisons() ).find(
				( { clientId } ) => clientId !== older.clientId
			),
		]
	);
	await expect( frame ).toHaveCount( 2 );
	const corners = () =>
		frame.evaluateAll( ( all ) =>
			all.map(
				( element ) =>
					element.ownerDocument.defaultView.getComputedStyle(
						element
					).borderRadius
			)
		);
	await expect
		.poll( async () => ( await corners() ).sort() )
		.toEqual( [ '0px', '16px' ] );
	expect(
		( await comparisons() ).find(
			( { clientId } ) => clientId === older.clientId
		)
	).toEqual( older );
} );

test( 'the images of a comparison can be changed in a locked pattern', async ( {
	page,
} ) => {
	const { frame } = await openComparison( page );
	const images = () =>
		frame
			.locator( '.gslider-before-after-image' )
			.evaluateAll( ( all ) =>
				all.map( ( { src } ) => src.split( '/' ).pop() )
			);
	const [ before, after ] = await images();
	await page.evaluate( () => {
		const { createBlock, cloneBlock } = window.wp.blocks;
		const { select, dispatch } = window.wp.data;
		const comparison = select( 'core/block-editor' )
			.getBlocks()
			.find( ( { name } ) => name === 'gslider-blocks/before-after' );
		dispatch( 'core/block-editor' ).resetBlocks( [
			createBlock( 'core/group', { templateLock: 'contentOnly' }, [
				cloneBlock( comparison ),
			] ),
		] );
	} );
	await expect.poll( images ).toEqual( [ before, after ] );

	await frame.click( { position: { x: 20, y: 20 } } );
	await page.getByRole( 'button', { name: 'Swap images' } ).click();
	await expect.poll( images ).toEqual( [ after, before ] );
} );

test( 'a text of a comparison is switched off for every case and comes back as it was', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const images =
			'/wp-content/plugins/gslider-blocks/assets/images/patterns';
		const { dispatch } = window.wp.data;
		dispatch( 'core/block-editor' ).insertBlock(
			window.wp.blocks.createBlock( 'gslider-blocks/before-after', {
				items: [ 'One', 'Two' ].map( ( title, index ) => ( {
					id: `case000${ index }`,
					beforeUrl: `${ images }/before-after-1-before.svg`,
					afterUrl: `${ images }/before-after-1-after.svg`,
					title,
					captionHtml: `Street ${ title }`,
				} ) ),
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const sidebar = page.getByRole( 'region', { name: 'Editor settings' } );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const title = ( scope ) => scope.locator( '.gslider-before-after-title' );
	const caption = ( scope ) =>
		scope.locator( '.gslider-before-after-caption' );
	const save = () =>
		page.evaluate( async () => {
			const { select, dispatch } = window.wp.data;
			await dispatch( 'core/editor' ).editPost( {
				title: 'Comparison with switches',
				status: 'publish',
			} );
			await dispatch( 'core/editor' ).savePost();
			return select( 'core/editor' ).getPermalink();
		} );

	await expect( title( canvas ) ).toHaveText( [ 'One', 'Two' ] );
	await sidebar
		.locator( 'h2' )
		.getByRole( 'button', { name: 'Texts', exact: true } )
		.click();
	await sidebar.getByLabel( 'Show Title' ).uncheck();
	await expect( title( canvas ) ).toHaveCount( 0 );
	await expect( caption( canvas ) ).toHaveText( [
		'Street One',
		'Street Two',
	] );

	const link = await save();
	const visitor = await page.context().newPage();
	await visitor.goto( link );
	await expect( caption( visitor ) ).toHaveText( [
		'Street One',
		'Street Two',
	] );
	await expect( title( visitor ) ).toHaveCount( 0 );

	await sidebar.getByLabel( 'Show Title' ).check();
	await expect( title( canvas ) ).toHaveText( [ 'One', 'Two' ] );
	await save();
	await visitor.reload();
	await expect( title( visitor ) ).toHaveText( [ 'One', 'Two' ] );
	await visitor.close();
} );

test( 'the cases of a carousel are chosen with its arrows and changed in their slides', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const images =
			'/wp-content/plugins/gslider-blocks/assets/images/patterns';
		window.wp.data.dispatch( 'core/block-editor' ).insertBlock(
			window.wp.blocks.createBlock( 'gslider-blocks/before-after', {
				collectionLayout: 'carousel',
				items: [ 'One', 'Two', 'Three' ].map( ( title, index ) => ( {
					id: `case000${ index }`,
					beforeUrl: `${ images }/before-after-1-before.svg`,
					afterUrl: `${ images }/before-after-1-after.svg`,
					title,
				} ) ),
			} )
		);
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const cases = canvas.locator( '.gslider-before-after-item' );
	const button = ( name ) =>
		canvas.getByRole( 'button', { name, exact: true } );
	const tool = ( name ) =>
		page
			.getByRole( 'toolbar', { name: 'Block tools' } )
			.getByRole( 'button', { name, exact: true } );
	// One case is in the slider, and it is the selected one.
	const expectShown = async ( index ) => {
		await expect( cases.nth( index ) ).toHaveClass( /is-selected-case/ );
		await expect
			.poll( () =>
				cases.evaluateAll( ( slides ) => {
					const { left } = slides[ 0 ]
						.closest( '.swiper' )
						.getBoundingClientRect();
					return slides.findIndex(
						( slide ) =>
							Math.abs(
								slide.getBoundingClientRect().left - left
							) < 1
					);
				} )
			)
			.toBe( index );
	};
	await expectShown( 0 );
	await button( 'Next case' ).click();
	await expectShown( 1 );

	// The first press on a dot selects the block too, and the dot stays there.
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/block-editor' ).clearSelectedBlock()
	);
	await expect( tool( 'Move case 2 earlier' ) ).toBeHidden();
	const dots = canvas.locator( '.swiper-pagination-bullet' );
	await dots.nth( 2 ).click();
	await expectShown( 2 );
	await expect( tool( 'Move case 3 earlier' ) ).toBeVisible();
	await dots.nth( 1 ).click();
	await expectShown( 1 );

	const title = cases.nth( 1 ).locator( '.gslider-before-after-title' );
	await title.click();
	await page.keyboard.press( 'End' );
	await page.keyboard.type( ' new' );
	// The key stays in the text.
	await page.keyboard.press( 'ArrowLeft' );
	await expect( title ).toHaveText( 'Two new' );
	await expectShown( 1 );

	const frame = cases.nth( 1 ).locator( '.gslider-before-after-frame' );
	await frame.scrollIntoViewIfNeeded();
	const box = await frame.boundingBox();
	const y = box.y + box.height / 2;
	await page.mouse.move( box.x + box.width / 2, y );
	await page.mouse.down();
	await page.mouse.move( box.x + box.width * 0.2, y, { steps: 8 } );
	await page.mouse.up();
	await expect( cases.nth( 1 ).getByRole( 'slider' ) ).toHaveValue( '20' );
	await expectShown( 1 );

	// The slide goes with the case, and comes back with undo.
	await tool( 'Move case 2 earlier' ).focus();
	await page.keyboard.press( 'Enter' );
	await expect( tool( 'Move case 1 earlier' ) ).toBeFocused();
	await expectShown( 0 );
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).undo()
	);
	await expectShown( 1 );
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).redo()
	);
	await expectShown( 0 );

	// The count is level with the arrows at the bottom, also when their height
	// follows the text. An offset in percent moves the arrows alone.
	const set = ( value, units, name ) =>
		page.evaluate(
			( [ number, unit, key ] ) => {
				const { select, dispatch } = window.wp.data;
				const all = ( item ) => ( {
					Desktop: item,
					Tablet: item,
					Mobile: item,
				} );
				dispatch( 'core/block-editor' ).updateBlockAttributes(
					select( 'core/block-editor' ).getSelectedBlockClientId(),
					{
						showCaseCount: true,
						navigationArrowPosition: 'bottom-right',
						[ key ]: all( number ),
						[ `${ key }Units` ]: all( unit ),
					}
				);
			},
			[ value, units, name ]
		);
	const countRow = async () => {
		const [ count, arrow, slider ] = await Promise.all(
			[
				'.gslider-before-after-count',
				'.swiper-button-next',
				'.swiper',
			].map( ( selector ) => canvas.locator( selector ).boundingBox() )
		);
		const offset = count.y + count.height / 2 - arrow.y - arrow.height / 2;
		return {
			isLevel: Math.abs( offset ) <= 2,
			isUnder: count.y >= slider.y + slider.height - 1,
		};
	};
	await set( '3', 'em', 'navigationArrowHeight' );
	await expect.poll( countRow ).toEqual( { isLevel: true, isUnder: true } );
	await set( '10', '%', 'navigationArrowPositionBottomOffset' );
	await expect.poll( countRow ).toEqual( { isLevel: false, isUnder: true } );
	// An arrow counts with the press that selects the block, as a dot does.
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/block-editor' ).clearSelectedBlock()
	);
	await button( 'Next case' ).click();
	await expectShown( 1 );

	// A thumbnail does too, and the strip stays in step with the cases.
	const thumbs = canvas.locator( '.gslider-post-thumbs [role="button"]' );
	await page.evaluate( () => {
		const { select, dispatch } = window.wp.data;
		const { selectBlock, updateBlockAttributes, clearSelectedBlock } =
			dispatch( 'core/block-editor' );
		const [ id ] = select( 'core/block-editor' )
			.getBlockOrder()
			.slice( -1 );
		selectBlock( id );
		updateBlockAttributes( id, { showThumbsNav: true } );
		clearSelectedBlock();
	} );
	await expect( thumbs ).toHaveText( [ 'Two new', 'One', 'Three' ] );
	const isMarked = /swiper-slide-thumb-active/;
	await expect( thumbs.nth( 1 ) ).toHaveClass( isMarked );
	await thumbs.nth( 2 ).click();
	await expectShown( 2 );
	await expect( thumbs.nth( 2 ) ).toHaveClass( isMarked );
	await thumbs.nth( 0 ).focus();
	await page.keyboard.press( 'Enter' );
	await expectShown( 0 );
	await expect( thumbs.nth( 0 ) ).toHaveClass( isMarked );
	await tool( 'Move case 1 later' ).click();
	await expect( thumbs ).toHaveText( [ 'One', 'Two new', 'Three' ] );
	await expectShown( 1 );
	await expect( thumbs.nth( 1 ) ).toHaveClass( isMarked );
	await expect( thumbs.nth( 0 ) ).not.toHaveClass( isMarked );
	await tool( 'Move case 2 earlier' ).click();
	await expectShown( 0 );

	const link = await page.evaluate( async () => {
		const { select, dispatch } = window.wp.data;
		await dispatch( 'core/editor' ).editPost( {
			title: 'Carousel of cases',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getPermalink();
	} );
	await page.goto( link );
	await expect(
		page.locator( '.swiper-slide .gslider-before-after-title' )
	).toHaveText( [ 'Two new', 'One', 'Three' ] );
} );

test( 'the carousel of a comparison is chosen and set in the sidebar, and the page has it', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const images =
			'/wp-content/plugins/gslider-blocks/assets/images/patterns';
		const all = ( value ) => ( {
			Desktop: value,
			Tablet: value,
			Mobile: value,
		} );
		const { dispatch } = window.wp.data;
		dispatch( 'core/block-editor' ).insertBlock(
			window.wp.blocks.createBlock( 'gslider-blocks/before-after', {
				items: [ 'One', 'Two', 'Three' ].map( ( title, index ) => ( {
					id: `case000${ index }`,
					beforeUrl: `${ images }/before-after-1-before.svg`,
					afterUrl: `${ images }/before-after-1-after.svg`,
					title,
				} ) ),
				paginationNormalDotsHeight: all( '6' ),
				paginationActiveDotsHeight: all( '6' ),
				paginationOutsideOffset: all( '50' ),
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const sidebar = page.getByRole( 'region', { name: 'Editor settings' } );
	const panel = ( name ) =>
		sidebar.locator( 'h2' ).getByRole( 'button', { name, exact: true } );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const preview = ( device ) =>
		page.evaluate(
			( type ) =>
				window.wp.data.dispatch( 'core/editor' ).setDeviceType( type ),
			device
		);
	const toggle = ( name ) =>
		sidebar
			.locator( '.gslider-responsive-toggle-control-wrapper' )
			.filter( { hasText: name } )
			.getByRole( 'checkbox' );
	// What a visitor or the author sees of the carousel.
	const shown = ( scope ) =>
		scope
			.locator( '.gslider-before-after-wrapper' )
			.evaluate( ( wrapper ) => {
				const { swiper } = wrapper.querySelector( '.swiper' );
				const dot = wrapper.querySelector(
					'.swiper-pagination-bullet'
				);
				const isDrawn = ( selector ) =>
					wrapper.querySelector( selector ).getClientRects().length >
					0;
				return {
					perView: swiper?.params.slidesPerView,
					arrows: isDrawn( '.swiper-button-next' ),
					dots: isDrawn( '.swiper-pagination-bullet' ),
					// The stylesheet of the block has a size and a room as well.
					dotHeight: dot?.offsetHeight,
					room: window.getComputedStyle( wrapper ).marginBottom,
				};
			} );
	const DOTS = { dots: true, dotHeight: 6, room: '50px' };
	const DESKTOP = { perView: 2, arrows: false, ...DOTS };
	const PHONE = { perView: 1, arrows: true, ...DOTS };

	await panel( 'Cases' ).click();
	await sidebar
		.locator( '.gslider-setting-switcher-panel-btn-switcher' )
		.filter( { hasText: 'Carousel' } )
		.click();
	await panel( 'Carousel' ).click();
	await sidebar.getByRole( 'spinbutton' ).first().fill( '2' );
	await expect( panel( 'Navigation' ) ).toBeVisible();
	await toggle( 'Show Arrows' ).uncheck();
	await expect( panel( 'Navigation' ) ).toBeHidden();
	await expect.poll( () => shown( canvas ) ).toEqual( DESKTOP );

	// A phone has no arrows until the author wants them.
	await preview( 'Mobile' );
	await toggle( 'Show Arrows' ).check();
	await expect( panel( 'Navigation' ) ).toBeVisible();
	await expect.poll( () => shown( canvas ) ).toEqual( PHONE );
	await preview( 'Desktop' );

	const link = await page.evaluate( async () => {
		const { select, dispatch } = window.wp.data;
		await dispatch( 'core/editor' ).editPost( {
			title: 'Carousel with settings',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getPermalink();
	} );
	for ( const [ width, expected ] of [
		[ 1280, DESKTOP ],
		[ 390, PHONE ],
	] ) {
		await page.setViewportSize( { width, height: 900 } );
		await page.goto( link );
		await expect.poll( () => shown( page ) ).toEqual( expected );
	}
} );

test( 'the cases of a comparison are added, copied, moved and removed with the keyboard', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const images =
			'/wp-content/plugins/gslider-blocks/assets/images/patterns';
		window.wp.data.dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/before-after', {
				items: [ 'One', 'Two' ].map( ( title, index ) => ( {
					id: `case000${ index }`,
					beforeUrl: `${ images }/before-after-1-before.svg`,
					afterUrl: `${ images }/before-after-1-after.svg`,
					title,
				} ) ),
			} )
		);
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const cases = canvas.locator( '.gslider-before-after-item' );
	const tool = ( name ) =>
		page
			.getByRole( 'toolbar', { name: 'Block tools' } )
			.getByRole( 'button', { name, exact: true } );
	// The menu has the name of the selected case. Escape and arrows are its own.
	const pick = async ( menu, name ) => {
		await tool( menu ).focus();
		await page.keyboard.press( 'Enter' );
		const entry = page
			.getByRole( 'menu' )
			.getByText( name, { exact: true } )
			.locator( 'xpath=ancestor-or-self::button' );
		for ( let presses = 0; presses < 10; presses++ ) {
			if (
				await entry.evaluate(
					( element ) =>
						element === element.ownerDocument.activeElement
				)
			) {
				break;
			}
			await page.keyboard.press( 'ArrowDown' );
		}
		await expect( entry ).toBeFocused();
		await page.keyboard.press( 'Enter' );
	};
	const said = page.locator( '#a11y-speak-polite' );
	const titles = () =>
		page.evaluate( () =>
			window.wp.data
				.select( 'core/block-editor' )
				.getBlocks()
				.at( -1 )
				.attributes.items.map( ( { title } ) => title )
		);

	await pick( 'Case 1 of 2', 'Two' );
	await expect( cases.nth( 1 ) ).toHaveClass( /is-selected-case/ );
	await tool( 'Move case 2 up' ).focus();
	await page.keyboard.press( 'Enter' );
	await expect( tool( 'Move case 1 up' ) ).toBeFocused();
	await expect( said ).toHaveText( 'Case 2 moved to place 1 of 2.' );
	expect( await titles() ).toEqual( [ 'Two', 'One' ] );

	await pick( 'Case 1 of 2', 'One' );
	await pick( 'Case 2 of 2', 'Duplicate case' );
	await expect( tool( 'Case 3 of 3' ) ).toBeFocused();
	expect( await titles() ).toEqual( [ 'Two', 'One', 'One' ] );

	// A new case starts with its images.
	await pick( 'Case 3 of 3', 'Add case' );
	await expect( said ).toHaveText( 'Case 4 added.' );
	await expect(
		canvas.getByText( 'This case does not show on the page' )
	).toBeVisible();
	await expect( cases.nth( 3 ).getByRole( 'button' ).first() ).toBeFocused();
	await pick( 'Case 4 of 4', 'Remove case' );
	await expect( tool( 'Case 3 of 3' ) ).toBeFocused();
	await expect( said ).toHaveText( 'Case 4 removed.' );

	const link = await page.evaluate( async () => {
		const { select, dispatch } = window.wp.data;
		await dispatch( 'core/editor' ).editPost( {
			title: 'Cases',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getPermalink();
	} );
	await page.goto( link );
	await expect( page.locator( '.gslider-before-after-title' ) ).toHaveText( [
		'Two',
		'One',
		'One',
	] );
} );

test( 'a comparison that is switched off leaves the inserter and stays on its page', async ( {
	page,
	baseURL,
} ) => {
	// The switch is off for this browser only: site/filters.php reads the cookie.
	await page
		.context()
		.addCookies( [
			{ name: 'e2e_disabled_block', value: 'before-after', url: baseURL },
		] );
	const { frame } = await openComparison( page );
	const names = await offered( page );
	expect( names ).toContain( 'base' );
	expect( names ).not.toContain( 'before-after' );
	await expect(
		page
			.frameLocator( 'iframe[name="editor-canvas"]' )
			.locator( '.block-editor-warning' )
	).toHaveCount( 0 );
	await expect( frame.locator( '.gslider-before-after-image' ) ).toHaveCount(
		2
	);

	const response = await page.request.get( '/before-after/' );
	expect( await response.text() ).toContain(
		'class="gslider-before-after-frame'
	);
} );

test( 'two Image blocks become a comparison and two Image blocks again', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	const files = [ 'before-after-1-before.svg', 'before-after-1-after.svg' ];
	await page.evaluate( ( names ) => {
		const { createBlock } = window.wp.blocks;
		const { insertBlocks, multiSelect } =
			window.wp.data.dispatch( 'core/block-editor' );
		const images = names.map( ( name ) =>
			createBlock( 'core/image', {
				url: `${ window.location.origin }/wp-content/plugins/gslider-blocks/assets/images/patterns/${ name }`,
			} )
		);
		insertBlocks( images );
		multiSelect( images[ 0 ].clientId, images[ 1 ].clientId );
	}, files );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const shown = ( selector ) =>
		canvas
			.locator( selector )
			.evaluateAll( ( all ) =>
				all.map( ( { src } ) => src.split( '/' ).pop() )
			);
	const turnInto = async ( button, name ) => {
		await page
			.getByRole( 'toolbar', { name: 'Block tools' } )
			.getByRole( 'button', { name: button } )
			.click();
		await page.getByRole( 'menuitem', { name, exact: true } ).click();
	};

	await turnInto( 'Multiple blocks selected', 'Before/After' );
	await expect
		.poll( () => shown( '.gslider-before-after-image' ) )
		.toEqual( files );

	await turnInto( 'Before/After', 'Image' );
	await expect
		.poll( () => shown( '[data-type="core/image"] img' ) )
		.toEqual( files );
	await expect( canvas.locator( '.gslider-before-after-frame' ) ).toHaveCount(
		0
	);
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

test( 'images uploaded in the empty image slider become its slides', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const images = () => imagesOfSlider( page );
	await page.evaluate( () =>
		window.wp.data
			.dispatch( 'core/block-editor' )
			.insertBlock(
				window.wp.blocks.createBlock( 'gslider-blocks/image-slider' )
			)
	);

	// Real pictures: WordPress refuses a file that is not what it says.
	const files = await page.evaluate( () =>
		[ 'red', 'blue' ].map( ( color ) => {
			const picture = document.createElement( 'canvas' );
			picture.width = 60;
			picture.height = 40;
			const context = picture.getContext( '2d' );
			context.fillStyle = color;
			context.fillRect( 0, 0, 60, 40 );
			return {
				name: `upload-${ color }.png`,
				data: picture.toDataURL().split( ',' )[ 1 ],
			};
		} )
	);
	await canvas
		.locator( '.components-placeholder input[type="file"]' )
		.setInputFiles(
			files.map( ( { name, data } ) => ( {
				name,
				mimeType: 'image/png',
				buffer: Buffer.from( data, 'base64' ),
			} ) )
		);

	await expect
		.poll( async () => ( await images() ).map( ( { alt } ) => alt ).sort() )
		.toEqual( [ 'upload-blue', 'upload-red' ] );
	for ( const { id, url } of await images() ) {
		expect( id ).toBeGreaterThan( 0 );
		expect( url ).toMatch( /^http.*\.png$/ );
	}
	// Set with the pictures: the preset Standard, whose shape on a phone leaves
	// no empty room around them.
	const look = () =>
		page.evaluate( () => {
			const { attributes } = window.wp.data
				.select( 'core/block-editor' )
				.getBlocks()
				.find( ( { name } ) => name.endsWith( '/image-slider' ) );
			return [
				attributes.presetStyle,
				attributes.imageAspectRatio.Mobile,
			];
		} );
	expect( await look() ).toEqual( [ 'standard', '4/3' ] );
	await expect(
		canvas.locator( '.gslider-image-slider-wrapper img[alt^="upload-"]' )
	).not.toHaveCount( 0 );

	// One Undo takes back the upload, and Redo brings it again.
	await page.evaluate( () => window.wp.data.dispatch( 'core' ).undo() );
	await expect.poll( async () => ( await images() ).length ).toBe( 0 );
	expect( await look() ).toEqual( [ '', '' ] );
	await page.evaluate( () => window.wp.data.dispatch( 'core' ).redo() );
	await expect.poll( async () => ( await images() ).length ).toBe( 2 );
	// The style follows the settings, a moment later.
	await expect
		.poll( () =>
			page.evaluate(
				() =>
					window.wp.data
						.select( 'core/block-editor' )
						.getBlocks()
						.find( ( { name } ) =>
							name.endsWith( '/image-slider' )
						).attributes.blockStyle
			)
		)
		.toMatch( /aspect-ratio: ?4 ?\/ ?3/ );

	const post = await publish( page );
	await page.setViewportSize( { width: 390, height: 844 } );
	await page.goto( `/?p=${ post }` );
	await expect(
		page.locator( '.gslider-image-slider-content-wrapper' ).first()
	).toHaveCSS( 'aspect-ratio', '4 / 3' );
	await expect(
		page.locator( '.gslider-image-slider-wrapper img[alt^="upload-"]' )
	).not.toHaveCount( 0 );
} );

test( 'a caption of the media library is plain text in the image slider', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( async () => {
		const picture = document.createElement( 'canvas' );
		picture.width = 60;
		picture.height = 40;
		const blob = await new Promise( ( done ) => picture.toBlob( done ) );
		const body = new window.FormData();
		body.append(
			'file',
			new window.File( [ blob ], 'captioned.png', { type: 'image/png' } )
		);
		body.append(
			'caption',
			'Photo by <a href="https://example.com">Ann</a> &amp; <em>Bob</em>'
		);
		await window.wp.apiFetch( {
			path: '/wp/v2/media',
			method: 'POST',
			body,
		} );
		window.wp.data.dispatch( 'core/block-editor' ).insertBlock(
			window.wp.blocks.createBlock( 'gslider-blocks/image-slider', {
				showCaption: { Desktop: true, Tablet: true, Mobile: true },
			} )
		);
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	await canvas
		.locator( '.components-placeholder' )
		.getByRole( 'button', { name: 'Media Library' } )
		.click();
	const library = page.locator( '.media-modal:visible' );
	const choose = async ( add ) => {
		await library.getByRole( 'tab', { name: 'Media Library' } ).click();
		await library
			.getByRole( 'checkbox', { name: 'captioned' } )
			.first()
			.click();
		await library.getByRole( 'button', { name: add } ).click();
		await library
			.getByRole( 'button', { name: /^(Insert|Update) gallery$/ } )
			.click();
	};
	const caption = '.swiper-slide-active .gslider-image-slider-caption';
	const phoneShape = () =>
		page.evaluate(
			() =>
				window.wp.data
					.select( 'core/block-editor' )
					.getBlocks()
					.find( ( { name } ) => name.endsWith( '/image-slider' ) )
					.attributes.imageAspectRatio.Mobile
		);
	await choose( 'Create a new gallery' );
	await expect( canvas.locator( caption ) ).toHaveText(
		'Photo by Ann & Bob'
	);
	expect( await phoneShape() ).toBe( '4/3' );

	// The button of the toolbar gives an empty slider the same.
	await page.evaluate( () => window.wp.data.dispatch( 'core' ).undo() );
	await expect.poll( phoneShape ).toBe( '' );
	await page.evaluate( () => {
		const { select, dispatch } = window.wp.data;
		const slider = select( 'core/block-editor' )
			.getBlocks()
			.find( ( { name } ) => name.endsWith( '/image-slider' ) );
		dispatch( 'core/block-editor' ).selectBlock( slider.clientId );
	} );
	await page.getByRole( 'button', { name: 'Edit images' } ).click();
	await choose( 'Add to gallery' );
	await expect( canvas.locator( caption ) ).toHaveText(
		'Photo by Ann & Bob'
	);
	expect( await phoneShape() ).toBe( '4/3' );
	const post = await publish( page );
	await page.goto( `/?p=${ post }` );
	await expect( page.locator( caption ) ).toHaveText( 'Photo by Ann & Bob' );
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

test( 'a video file of a slide gets captions with the keyboard', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await addSliderWithClip( page, [ 'Alt 1' ] );
	const file = await page.evaluate( async () => {
		const body = new window.FormData();
		body.append(
			'file',
			new window.File(
				[ 'WEBVTT\n\n00:00.000 --> 01:00.000\nA caption\n' ],
				'talk.vtt',
				{ type: 'text/vtt' }
			)
		);
		const { id, source_url: url } = await window.wp.apiFetch( {
			path: '/wp/v2/media',
			method: 'POST',
			body,
		} );
		return { videoCaptionsId: id, videoCaptionsUrl: url };
	} );
	const [ before ] = await imagesOfSlider( page );

	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const open = canvas.getByRole( 'button', { name: 'Edit Video' } ).first();
	const popover = page.locator( '.gslider-video-popover' );
	const library = page.locator( '.media-modal:visible' );
	const select = popover.getByRole( 'button', { name: 'Select captions' } );
	const field = ( name ) =>
		popover.getByRole( 'group', { name } ).getByRole( 'textbox' );
	const press = async ( button ) => {
		await button.focus();
		await page.keyboard.press( 'Enter' );
	};

	await press( open );
	await expect( popover.getByRole( 'combobox' ) ).toBeFocused();
	await expect( field( 'Language code' ) ).toHaveCount( 0 );
	await press( select );
	await library.getByRole( 'tab', { name: 'Media Library' } ).click();
	// The newest file is the first. Only files of this type are offered.
	const newest = library.getByRole( 'checkbox', { name: 'talk' } ).first();
	await expect( newest ).toBeVisible();
	await expect(
		library.getByRole( 'checkbox', { name: 'film' } )
	).toHaveCount( 0 );
	await newest.click();
	await library.locator( '.media-button-select' ).click();
	await expect( popover.getByText( /^talk.*\.vtt$/ ) ).toBeVisible();
	await field( 'Language code' ).fill( 'en' );
	await field( 'Label' ).fill( 'English' );
	await press( popover.getByRole( 'button', { name: 'Save' } ) );
	await expect( popover ).toBeHidden();
	expect( ( await imagesOfSlider( page ) )[ 0 ] ).toEqual( {
		...before,
		...file,
		videoExternalUrl: '',
		videoExternalId: '',
		videoCaptionsLang: 'en',
		videoCaptionsLabel: 'English',
	} );

	await press( open );
	// The popover takes the focus once it is there.
	await expect( popover.getByRole( 'combobox' ) ).toBeFocused();
	await press(
		popover.getByRole( 'button', { name: 'Remove', exact: true } )
	);
	await expect( select ).toBeFocused();
	await expect( field( 'Label' ) ).toHaveCount( 0 );
	await press( popover.getByRole( 'button', { name: 'Save' } ) );
	await expect( popover ).toBeHidden();
	expect( ( await imagesOfSlider( page ) )[ 0 ] ).toEqual( {
		...before,
		videoExternalUrl: '',
		videoExternalId: '',
	} );
} );

test( 'a slide stays in place while its popover is open, though the slider plays', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const image =
			'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
		const all = ( value ) => ( {
			Desktop: value,
			Tablet: value,
			Mobile: value,
		} );
		window.wp.data.dispatch( 'core/block-editor' ).insertBlock(
			window.wp.blocks.createBlock( 'gslider-blocks/image-slider', {
				images: [ 'Alt 1', 'Alt 2', 'Alt 3', 'Alt 4' ].map(
					( alt ) => ( { url: image, alt } )
				),
				carouselPerColumn: all( 1 ),
				autoplay: true,
				autoplayDelay: all( 1000 ),
				pauseOnHover: false,
				enableimageLinks: true,
			} )
		);
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const slider = canvas.locator( '.swiper-initialized' ).first();
	const state = () =>
		slider.evaluate( ( { swiper } ) => ( {
			slide: swiper.realIndex,
			isMoving: swiper.animating,
			isRunning: swiper.autoplay.running,
		} ) );
	const popovers = {
		'Edit Link': '.gslider-image-link-popover',
		'Edit Caption & Alt Text': '.gslider-slide-text-popover',
	};
	for ( const [ name, selector ] of Object.entries( popovers ) ) {
		await expect
			.poll( async () => ( await state() ).isRunning )
			.toBe( true );
		// Without the mouse: the slide can be on its way.
		await slider.evaluate( ( { swiper }, label ) => {
			swiper.slides[ swiper.activeIndex ]
				.querySelector( `button[aria-label="${ label }"]` )
				.click();
		}, name );
		const popover = page.locator( selector );
		await expect( popover ).toBeVisible();
		await expect
			.poll( async () => ( await state() ).isMoving )
			.toBe( false );
		// It follows the slide to its place.
		await page.waitForTimeout( 500 );
		const { slide } = await state();
		const { x } = await popover.boundingBox();
		// Longer than two slides take.
		await page.waitForTimeout( 3000 );
		expect( await state() ).toEqual( {
			slide,
			isMoving: false,
			isRunning: false,
		} );
		expect( ( await popover.boundingBox() ).x ).toBeCloseTo( x, 0 );
		await page.keyboard.press( 'Escape' );
		await expect( popover ).toHaveCount( 0 );
	}
	await expect.poll( async () => ( await state() ).isRunning ).toBe( true );
} );

test( 'a slide gets a tablet and a phone image with the keyboard', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	// Adds two slides, and a video file that is no image.
	await addSliderWithClip( page );
	const [ tablet, phone ] = await page.evaluate( async () => {
		const files = [];
		for ( const name of [ 'tablet-crop', 'phone-crop' ] ) {
			const canvas = document.createElement( 'canvas' );
			canvas.width = 60;
			canvas.height = 80;
			canvas.getContext( '2d' ).fillRect( 0, 0, 60, 80 );
			const body = new window.FormData();
			body.append(
				'file',
				new window.File(
					[
						await new Promise( ( resolve ) =>
							canvas.toBlob( resolve )
						),
					],
					`${ name }.png`,
					{ type: 'image/png' }
				)
			);
			const { id, source_url: url } = await window.wp.apiFetch( {
				path: '/wp/v2/media',
				method: 'POST',
				body,
			} );
			files.push( { id, url } );
		}
		return files;
	} );
	const before = await imagesOfSlider( page );

	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const open = canvas
		.getByRole( 'button', { name: /^Device Images/ } )
		.first();
	const popover = page.locator( '.gslider-device-images-popover' );
	const library = page.locator( '.media-modal:visible' );
	const field = ( name ) => popover.getByRole( 'group', { name } );
	// The last button of a field opens the library.
	const choose = ( name ) => field( name ).getByRole( 'button' ).last();
	const press = async ( button ) => {
		await button.focus();
		await page.keyboard.press( 'Enter' );
	};
	const pick = async ( name, file ) => {
		await press( choose( name ) );
		await library.getByRole( 'tab', { name: 'Media Library' } ).click();
		await library.getByRole( 'checkbox', { name: file } ).first().click();
		await library.locator( '.media-button-select' ).click();
		await expect( library ).toHaveCount( 0 );
		await expect( choose( name ) ).toBeFocused();
	};
	const save = popover.getByRole( 'button', { name: 'Save' } );

	await press( open );
	await expect( choose( 'Tablet Image' ) ).toBeFocused();
	// The library closes without a choice, and the popover is still there.
	await page.keyboard.press( 'Enter' );
	await expect( library ).toBeFocused();
	await page.keyboard.press( 'Escape' );
	await expect( library ).toHaveCount( 0 );
	await expect( choose( 'Tablet Image' ) ).toBeFocused();

	await pick( 'Tablet Image', 'tablet-crop' );
	await pick( 'Mobile Image', 'phone-crop' );
	// Another file is refused, and the image stays.
	const refused = field( 'Mobile Image' ).getByText(
		/This file is not an image/
	);
	await expect( refused ).toHaveCount( 0 );
	await pick( 'Mobile Image', 'film' );
	await expect( refused ).toBeVisible();
	expect( await imagesOfSlider( page ) ).toEqual( before );
	await press( save );
	await expect( popover ).toBeHidden();
	await expect( open ).toBeFocused();
	await expect( open ).toHaveAccessibleName( 'Device Images (in use)' );

	const after = [
		{
			...before[ 0 ],
			tabletImageUrl: tablet.url,
			tabletImageId: tablet.id,
			mobileImageUrl: phone.url,
			mobileImageId: phone.id,
		},
		before[ 1 ],
	];
	expect( await imagesOfSlider( page ) ).toEqual( after );

	// The canvas shows the image of the previewed device.
	const shown = canvas.locator( '.gslider-image-item img' ).first();
	for ( const [ device, url ] of [
		[ 'Tablet', tablet.url ],
		[ 'Mobile', phone.url ],
		[ 'Desktop', before[ 0 ].url ],
	] ) {
		await page.evaluate(
			( name ) =>
				window.wp.data.dispatch( 'core/editor' ).setDeviceType( name ),
			device
		);
		await expect( shown ).toHaveAttribute( 'src', url );
	}

	const post = await publish( page );
	await page.goto( `/wp-admin/post.php?post=${ post }&action=edit` );
	await editorReady( page );
	await expect( open ).toHaveAccessibleName( 'Device Images (in use)' );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );
	expect( await imagesOfSlider( page ) ).toEqual( after );

	// Without them the slide is as before.
	await press( open );
	// The popover takes the focus once it is there.
	await expect(
		field( 'Tablet Image' ).getByRole( 'button' ).first()
	).toBeFocused();
	for ( const name of [ 'Tablet Image', 'Mobile Image' ] ) {
		await press( field( name ).getByRole( 'button' ).first() );
		await expect( field( name ).getByRole( 'button' ) ).toHaveCount( 1 );
		await expect( choose( name ) ).toBeFocused();
	}
	await press( save );
	await expect( popover ).toBeHidden();
	expect( await imagesOfSlider( page ) ).toEqual( before );
	await expect( open ).toHaveAccessibleName( 'Device Images' );

	// It belongs to a place, where another slide is after a move.
	await press( open );
	await expect( choose( 'Tablet Image' ) ).toBeFocused();
	await canvas
		.getByRole( 'button', { name: 'Move Right' } )
		.first()
		.evaluate( ( button ) => button.click() );
	await expect( popover ).toHaveCount( 0 );
	expect( await imagesOfSlider( page ) ).toEqual( [ ...before ].reverse() );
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
		// Without the hidden slide there are two, so autoplay has a button.
		images: [
			...images.map( ( image ) => ( {
				...image,
				hidden: !! image.videoPlayback,
			} ) ),
			{ ...images[ 0 ], alt: 'Alt 3' },
		],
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
						// The canvas of WordPress 6.6 does not load an address without a host.
						url: `${ window.location.origin }/wp-content/plugins/gslider-blocks/assets/images/patterns/${ name }.svg`,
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

test( 'few images move to the middle of an image slider in its settings', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	const image = ( number ) => ( {
		id: number,
		url: '/wp-content/plugins/gslider-blocks/assets/images/patterns/product-1.svg',
		alt: `Alt ${ number }`,
	} );
	await page.evaluate(
		( images ) => {
			const { createBlock } = window.wp.blocks;
			const { dispatch } = window.wp.data;
			dispatch( 'core/block-editor' ).insertBlock(
				createBlock( 'gslider-blocks/image-slider', {
					images,
					carouselPerColumn: { Desktop: 3, Tablet: 2, Mobile: 1 },
				} )
			);
			dispatch( 'core/edit-post' ).openGeneralSidebar(
				'edit-post/block'
			);
		},
		[ image( 1 ), image( 2 ) ]
	);
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const settings = page.locator( '.block-editor-block-inspector' );
	// The empty places before and after the images, in slides.
	const room = ( root ) =>
		root
			.locator( '.gslider-image-slider-wrapper > .swiper-initialized' )
			.evaluate( ( slider ) => {
				const frame = slider.getBoundingClientRect();
				const boxes = [
					...slider.querySelectorAll( '.swiper-slide' ),
				].map( ( slide ) => slide.getBoundingClientRect() );
				return [
					boxes[ 0 ].left - frame.left,
					frame.right - boxes[ boxes.length - 1 ].right,
				].map( ( side ) =>
					Number( ( side / boxes[ 0 ].width ).toFixed( 1 ) )
				);
			} );
	const panel = settings.getByRole( 'button', {
		name: 'Carousel Settings',
		exact: true,
	} );
	if ( ( await panel.getAttribute( 'aria-expanded' ) ) !== 'true' ) {
		await panel.click();
	}
	const toggle = settings.getByLabel( 'Center Few Slides', { exact: true } );
	await expect( toggle ).toHaveCount( 0 );
	await settings.getByLabel( 'Infinite Loop', { exact: true } ).click();
	await expect.poll( () => room( canvas ) ).toEqual( [ 0, 1 ] );
	await toggle.click();
	await expect.poll( () => room( canvas ) ).toEqual( [ 0.5, 0.5 ] );

	const setImages = ( images ) =>
		page.evaluate( ( value ) => {
			const { dispatch, select } = window.wp.data;
			const [ block ] = select( 'core/block-editor' ).getBlocks();
			dispatch( 'core/block-editor' ).updateBlockAttributes(
				block.clientId,
				{ images: value }
			);
		}, images );
	await setImages( [ 1, 2, 3, 4 ].map( image ) );
	await expect.poll( () => room( canvas ) ).toEqual( [ 0, -1 ] );
	await setImages( [ image( 1 ) ] );
	await expect.poll( () => room( canvas ) ).toEqual( [ 1, 1 ] );

	const { id, link } = await page.evaluate( async () => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/editor' ).editPost( {
			title: 'Few',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getCurrentPost();
	} );
	await page.goto( `/wp-admin/post.php?post=${ id }&action=edit` );
	await editorReady( page );
	await expect.poll( () => room( canvas ) ).toEqual( [ 1, 1 ] );
	await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount( 0 );
	await page.goto( link );
	await expect.poll( () => room( page ) ).toEqual( [ 1, 1 ] );
} );

test( 'the mouse wheel leaves a vertical image slider at its last slide', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const image =
			'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';
		const all = ( value ) => ( {
			Desktop: value,
			Tablet: value,
			Mobile: value,
		} );
		const { createBlock } = window.wp.blocks;
		window.wp.data.dispatch( 'core/block-editor' ).insertBlocks( [
			createBlock( 'gslider-blocks/image-slider', {
				images: [ 'Alt 1', 'Alt 2', 'Alt 3' ].map( ( alt ) => ( {
					url: image,
					alt,
				} ) ),
				carouselPerColumn: all( 1 ),
				carouselDirection: 'vertical',
				carouselVerticalHeight: all( '400' ),
				infiniteLoop: false,
				mousewheelControl: true,
			} ),
			createBlock( 'core/spacer', { height: '3000px' } ),
		] );
	} );
	const slider = page
		.frameLocator( 'iframe[name="editor-canvas"]' )
		.locator( '.swiper-initialized' )
		.first();
	const slide = () => slider.evaluate( ( { swiper } ) => swiper.activeIndex );
	const top = async () => ( await slider.boundingBox() ).y;

	await slider.scrollIntoViewIfNeeded();
	await slider.hover();
	const before = await top();
	await page.mouse.wheel( 0, 100 );
	await expect.poll( slide ).toBe( 1 );
	expect( await top() ).toBeCloseTo( before, 0 );
	await expect( async () => {
		await page.mouse.wheel( 0, 100 );
		expect( await top() ).toBeLessThan( before - 50 );
	} ).toPass( { timeout: 15000 } );
} );

test( 'a centered loop with three images is filled at both sides', async ( {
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
				images: [ 1, 2, 3 ].map( ( number ) => ( {
					id: number,
					url: '/wp-content/plugins/gslider-blocks/assets/images/patterns/product-1.svg',
					alt: `Alt ${ number }`,
				} ) ),
				carouselPerColumn: all( 3 ),
				centeredSlides: true,
				enableLightbox: all( true ),
				showPagination: all( true ),
				speed: all( 100 ),
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	const settings = page.locator( '.block-editor-block-inspector' );
	// The images in view from left to right, a copy with a "c", and the dots.
	const row = ( root ) =>
		root
			.locator( '.gslider-image-slider-wrapper > .swiper-initialized' )
			.evaluate( ( slider ) => {
				const frame = slider.getBoundingClientRect();
				const inView = [ ...slider.querySelectorAll( '.swiper-slide' ) ]
					.map( ( slide ) => ( {
						box: slide.getBoundingClientRect(),
						name:
							slide.querySelector( 'img' ).alt.slice( -1 ) +
							( slide.classList.contains( 'is-marquee-copy' )
								? 'c'
								: '' ),
					} ) )
					.filter(
						( { box } ) =>
							box.right > frame.left + 9 &&
							box.left < frame.right - 9
					)
					.sort( ( a, b ) => a.box.left - b.box.left )
					.map( ( { name } ) => name )
					.join( ' ' );
				return `${ inView }, ${
					slider.parentElement.querySelectorAll(
						'.swiper-pagination-bullet'
					).length
				} dots`;
			} );
	const panel = settings.getByRole( 'button', {
		name: 'Carousel Settings',
		exact: true,
	} );
	if ( ( await panel.getAttribute( 'aria-expanded' ) ) !== 'true' ) {
		await panel.click();
	}
	// Nothing before the first image.
	await expect.poll( () => row( canvas ) ).toBe( '1 2, 3 dots' );
	const toggle = settings.getByLabel( 'Fill the Loop', { exact: true } );
	await toggle.click();
	await expect.poll( () => row( canvas ) ).toBe( '3 1 2, 3 dots' );
	const next = '.swiper-button-next';
	for ( const images of [ '1 2 3', '2 3 1', '3 1 2' ] ) {
		await canvas.locator( next ).click();
		await expect.poll( () => row( canvas ) ).toBe( `${ images }, 3 dots` );
	}

	const link = await page.evaluate( async () => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/editor' ).editPost( {
			title: 'Filled loop',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getCurrentPost().link;
	} );
	await page.goto( link );
	await expect.poll( () => row( page ) ).toBe( '3 1 2, 3 dots' );
	for ( const images of [ '1 2 3', '2 3 1' ] ) {
		await page.locator( next ).first().click();
		await expect.poll( () => row( page ) ).toBe( `${ images }, 3 dots` );
	}
	// Each image once.
	await page
		.locator( '.swiper-slide-active .gslider-image-item a' )
		.first()
		.click();
	await expect(
		page.getByRole( 'group', { name: 'Image 3 of 3', exact: true } )
	).toBeVisible();
	await page.keyboard.press( 'Escape' );
	await expect.poll( () => row( page ) ).toBe( '2 3 1, 3 dots' );
} );

test( 'the preset Arches fits into a narrow column of a wide page', async ( {
	page,
} ) => {
	test.setTimeout( 90000 );
	await page.setViewportSize( { width: 1280, height: 900 } );
	await openEditor( page, '/wp-admin/post-new.php' );
	// A column, a Stack and a Stack that stretches its blocks.
	const ids = await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		const images = [ 1, 2, 3, 4, 5 ].map( ( number ) => ( {
			id: number,
			url: '/wp-content/plugins/gslider-blocks/assets/images/patterns/product-1.svg',
			alt: `Alt ${ number }`,
			caption: `The barn in meadow ${ number }`,
		} ) );
		const stack = { type: 'flex', orientation: 'vertical' };
		const layouts = [
			{ type: 'default' },
			stack,
			{ ...stack, justifyContent: 'stretch' },
		];
		return [ [ 'Arches', layouts ] ].map( ( [ preset, groups ] ) => {
			const sliders = groups.map( () =>
				createBlock( 'gslider-blocks/image-slider', { images } )
			);
			dispatch( 'core/block-editor' ).insertBlocks(
				groups.map( ( layout, index ) =>
					createBlock( 'core/columns', { isStackedOnMobile: false }, [
						createBlock( 'core/column', { width: '320px' }, [
							createBlock( 'core/group', { layout }, [
								sliders[ index ],
							] ),
						] ),
						createBlock( 'core/column' ),
					] )
				)
			);
			return [ preset, sliders.map( ( { clientId } ) => clientId ) ];
		} );
	} );
	const settings = page.locator( '.block-editor-block-inspector' );
	for ( const [ preset, sliders ] of ids ) {
		for ( const id of sliders ) {
			await page.evaluate( ( clientId ) => {
				const { dispatch } = window.wp.data;
				dispatch( 'core/block-editor' ).selectBlock( clientId );
				dispatch( 'core/edit-post' ).openGeneralSidebar(
					'edit-post/block'
				);
			}, id );
			const panel = settings.getByRole( 'button', {
				name: 'Presets',
				exact: true,
			} );
			if ( ( await panel.getAttribute( 'aria-expanded' ) ) !== 'true' ) {
				await panel.click();
			}
			await settings.getByText( preset, { exact: true } ).first().click();
			await expect
				.poll( () =>
					page.evaluate(
						( clientId ) =>
							window.wp.data
								.select( 'core/block-editor' )
								.getBlockAttributes( clientId ).presetStyle,
						id
					)
				)
				.toBe( preset.toLowerCase() );
		}
	}

	await page.evaluate(
		( sliders ) => {
			const { updateBlockAttributes } =
				window.wp.data.dispatch( 'core/block-editor' );
			updateBlockAttributes( sliders, {
				speed: { Desktop: 100, Tablet: 100, Mobile: 100 },
			} );
		},
		ids.flatMap( ( [ , sliders ] ) => sliders )
	);

	// What is out of the slider or on something else, for each slider.
	const faults = ( root ) =>
		root
			.locator( '.gslider-image-slider-wrapper' )
			.evaluateAll( ( wrappers ) =>
				wrappers.map( ( wrapper ) => {
					const box = ( selector ) =>
						wrapper
							.querySelector( selector )
							?.getBoundingClientRect();
					const frame = wrapper.getBoundingClientRect();
					const active = '.swiper-slide-active .gslider-image-slider';
					const text = box( `${ active }-caption-text` );
					const found = [];
					if ( Math.round( frame.width ) !== 320 ) {
						found.push( `${ frame.width }px wide` );
					}
					const parts = {
						text,
						previous: box( '.swiper-button-prev' ),
						next: box( '.swiper-button-next' ),
					};
					for ( const [ name, part ] of Object.entries( parts ) ) {
						if (
							part &&
							( part.left < frame.left ||
								part.right > frame.right ||
								part.bottom > frame.bottom )
						) {
							found.push( `${ name } outside` );
						}
					}
					// The text of Arches has no element of its own.
					const caption = wrapper.querySelector(
						`${ active }-caption`
					);
					const range = caption.ownerDocument.createRange();
					range.selectNodeContents( caption );
					if ( range.getBoundingClientRect().width < 100 ) {
						found.push( 'text too narrow' );
					}
					return found.join( ', ' );
				} )
			);
	// The image and the text on top in the middle, once the slider stands still.
	const seen = ( slider ) =>
		slider.evaluate( ( wrapper ) => {
			const { swiper } = wrapper.querySelector( '.swiper' );
			if ( swiper.animating ) {
				return 'moving';
			}
			const root = wrapper.ownerDocument;
			const slide = wrapper.querySelector( '.swiper-slide-active' );
			slide.scrollIntoView( { block: 'center', behavior: 'instant' } );
			const frame = wrapper.getBoundingClientRect();
			const onTop = ( { top, height } ) =>
				root
					.elementFromPoint(
						frame.left + frame.width / 2,
						top + height / 2
					)
					?.closest( '.swiper-slide' );
			const caption = slide.querySelector(
				'.gslider-image-slider-caption'
			);
			const range = root.createRange();
			range.selectNodeContents(
				caption.querySelector( '.gslider-image-slider-caption-text' ) ??
					caption
			);
			const text = range.getBoundingClientRect();
			if (
				text.left < frame.left ||
				text.right > frame.right ||
				text.bottom > frame.bottom ||
				window.getComputedStyle( caption ).opacity !== '1'
			) {
				return 'the text is out of sight';
			}
			return [
				onTop(
					slide.querySelector( 'img' ).getBoundingClientRect()
				)?.querySelector( 'img' ).alt,
				onTop( text )?.querySelector( '.gslider-image-slider-caption' )
					.textContent,
			].join( ', ' );
		} );
	const press = async ( root ) => {
		for ( const arches of await root
			.locator( '.is-preset-arches' )
			.all() ) {
			await arches.locator( '.swiper-button-next' ).click();
			await expect
				.poll( () => seen( arches ) )
				.toContain( 'Alt 2, The barn in meadow 2' );
			await arches.locator( '.swiper-button-prev' ).click();
			await expect
				.poll( () => seen( arches ) )
				.toContain( 'Alt 1, The barn in meadow 1' );
		}
	};
	const none = Array( 3 ).fill( '' );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	await expect.poll( () => faults( canvas ) ).toEqual( none );
	await press( canvas );

	await page.goto( `/?p=${ await publish( page ) }` );
	await expect(
		page.locator( '.gslider-image-slider-wrapper > .swiper-initialized' )
	).toHaveCount( 3 );
	await expect.poll( () => faults( page ) ).toEqual( none );
	await press( page );
} );

test( 'the presets Hero, Coverflow, Gallery Grid and Unfold have a choice of layouts, and undo takes one back', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	const id = await page.evaluate( async () => {
		const [ { content } ] = await window.wp.apiFetch( {
			path: '/wp/v2/pages?slug=image-hero-layouts&context=edit',
		} );
		const { images } = window.wp.blocks.parse( content.raw )[ 0 ]
			.attributes;
		const slider = window.wp.blocks.createBlock(
			'gslider-blocks/image-slider',
			{ images }
		);
		const { dispatch } = window.wp.data;
		await dispatch( 'core/block-editor' ).insertBlock( slider );
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
		return slider.clientId;
	} );
	const chosen = () =>
		page.evaluate( ( clientId ) => {
			const { presetStyle, presetLayout, carouselEffect } = window.wp.data
				.select( 'core/block-editor' )
				.getBlockAttributes( clientId );
			return [ presetStyle, presetLayout, carouselEffect ];
		}, id );
	const settings = page.locator( '.block-editor-block-inspector' );
	const panel = settings.getByRole( 'button', {
		name: 'Presets',
		exact: true,
	} );
	if ( ( await panel.getAttribute( 'aria-expanded' ) ) !== 'true' ) {
		await panel.click();
	}
	const card = ( name ) =>
		settings
			.locator( '.gslider-preset-selector-card' )
			.filter( { hasText: name } );
	const layout = settings
		.locator( '.gslider-select-control' )
		.filter( { hasText: 'Layout' } )
		.locator( 'select' );
	await expect( layout ).toHaveCount( 0 );

	await card( 'Hero' ).click();
	await expect.poll( chosen ).toEqual( [ 'hero', 'chapters', 'curtain' ] );
	await expect( layout ).toHaveValue( 'chapters' );
	const wrapper = page
		.frameLocator( 'iframe[name="editor-canvas"]' )
		.locator( '.gslider-image-slider-wrapper' );
	await expect( wrapper ).toHaveClass( /has-layout-chapters/ );

	await layout.selectOption( 'notch' );
	await expect.poll( chosen ).toEqual( [ 'hero', 'notch', 'rise' ] );
	await expect( wrapper ).toHaveClass( /has-layout-notch/ );
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).undo()
	);
	await expect.poll( chosen ).toEqual( [ 'hero', 'chapters', 'curtain' ] );

	await layout.selectOption( 'slices' );
	await expect.poll( chosen ).toEqual( [ 'hero', 'slices', 'slices' ] );
	await expect( wrapper ).toHaveClass( /is-effect-slices/ );
	await expect
		.poll( () =>
			wrapper.evaluate(
				( element ) =>
					element.querySelector( '.swiper-slide-active' ).style
						.clipPath
			)
		)
		.toMatch( /^path\(/ );
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).undo()
	);
	await expect.poll( chosen ).toEqual( [ 'hero', 'chapters', 'curtain' ] );

	await card( 'Coverflow' ).click();
	await expect
		.poll( chosen )
		.toEqual( [ 'coverflow', 'mirror', 'coverflow' ] );
	await expect( layout ).toHaveValue( 'mirror' );
	await layout.selectOption( 'lineup' );
	await expect.poll( chosen ).toEqual( [ 'coverflow', 'lineup', 'lineup' ] );
	await expect( wrapper ).toHaveClass( /is-effect-lineup/ );
	// The first two pictures stand on the line, the second one lower.
	await expect
		.poll( () =>
			wrapper.evaluate( ( element ) => {
				const active = element.querySelector( '.swiper-slide-active' );
				return [ active, active.nextElementSibling ].map( ( slide ) =>
					slide.style.getPropertyValue( '--gslider-lineup-cut' )
				);
			} )
		)
		.toEqual( [
			expect.stringMatching( /^inset\(0(\.0+)?% 0/ ),
			expect.stringMatching( /^inset\(20(\.0+)?% 31/ ),
		] );
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).undo()
	);
	await expect
		.poll( chosen )
		.toEqual( [ 'coverflow', 'mirror', 'coverflow' ] );
	await expect( wrapper ).not.toHaveClass( /is-effect-lineup/ );

	await card( 'Gallery Grid' ).click();
	await expect.poll( chosen ).toEqual( [ 'gallery-grid', 'grid', 'slide' ] );
	await expect( wrapper ).toHaveClass( /has-rows/ );
	await layout.selectOption( 'mosaic' );
	await expect
		.poll( chosen )
		.toEqual( [ 'gallery-grid', 'mosaic', 'mosaic' ] );
	await expect( wrapper ).toHaveClass( /is-effect-mosaic/ );
	await expect( wrapper ).not.toHaveClass( /has-rows/ );
	// The first picture is large, and the second one below it is cut to a part.
	await expect
		.poll( () =>
			wrapper.evaluate( ( element ) =>
				[ ...element.querySelectorAll( '.swiper-slide' ) ]
					.slice( 0, 2 )
					.map(
						( slide ) =>
							slide.querySelector( '.gslider-image-item' ).style
								.clipPath
					)
			)
		)
		.toEqual( [
			expect.stringMatching( /^inset\(0px round/ ),
			expect.stringMatching( /^inset\((?!0px round)/ ),
		] );
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).undo()
	);
	await expect.poll( chosen ).toEqual( [ 'gallery-grid', 'grid', 'slide' ] );
	await expect( wrapper ).not.toHaveClass( /is-effect-mosaic/ );
	await expect( wrapper ).toHaveClass( /has-rows/ );

	await card( 'Unfold' ).click();
	await expect.poll( chosen ).toEqual( [ 'unfold', 'doors', 'slide' ] );
	await expect( wrapper ).toHaveClass( /is-mode-unfold/ );
	for ( const name of [ 'taper', 'steps' ] ) {
		await layout.selectOption( name );
		await expect.poll( chosen ).toEqual( [ 'unfold', name, 'taper' ] );
		await expect( wrapper ).toHaveClass( /is-effect-taper/ );
		await expect( wrapper ).not.toHaveClass( /is-mode-unfold/ );
		// The second picture is lower and cut to a part.
		await expect
			.poll( () =>
				wrapper.evaluate( ( element ) => {
					const { swiper } = element.querySelector( '.swiper' );
					const { clipPath, scale } = swiper.slides[
						swiper.activeIndex + 1
					].querySelector( '.gslider-image-item' ).style;
					return [ scale, /^inset\(0(px)? 0/.test( clipPath ) ];
				} )
			)
			.toEqual( [ '0.62', false ] );
	}

	await card( 'Hero' ).click();
	await layout.selectOption( 'notch' );
	await card( 'Orbit' ).click();
	await expect.poll( chosen ).toEqual( [ 'orbit', '', 'ring' ] );
	await expect( layout ).toHaveCount( 0 );
	await card( 'Hero' ).click();
	await expect( layout ).toHaveValue( 'chapters' );

	await page.goto( `/?p=${ await publish( page ) }` );
	await expect(
		page.locator( '.gslider-image-slider-wrapper.has-layout-chapters' )
	).toBeVisible();
} );

test( 'presets keep their captions in a narrow column of a wide page', async ( {
	page,
} ) => {
	await page.setViewportSize( { width: 1280, height: 900 } );
	await openEditor( page, '/wp-admin/post-new.php' );
	// Each preset in a column, in a Stack and in a Stack that stretches its blocks.
	const count = await page.evaluate( async () => {
		const { createBlock, cloneBlock, parse } = window.wp.blocks;
		const [ { content } ] = await window.wp.apiFetch( {
			path: '/wp/v2/pages?slug=image-presets-narrow&context=edit',
		} );
		const sliders = parse( content.raw ).find(
			( { name } ) => name === 'core/group'
		).innerBlocks;
		const stack = { type: 'flex', orientation: 'vertical' };
		window.wp.data.dispatch( 'core/block-editor' ).insertBlocks(
			[
				{ type: 'default' },
				stack,
				{ ...stack, justifyContent: 'stretch' },
			].map( ( layout ) =>
				createBlock( 'core/columns', { isStackedOnMobile: false }, [
					createBlock( 'core/column', { width: '320px' }, [
						createBlock(
							'core/group',
							{ layout },
							sliders.map( ( slider ) => cloneBlock( slider ) )
						),
					] ),
					createBlock( 'core/column' ),
				] )
			)
		);
		return 3 * sliders.length;
	} );
	expect( count ).toBeGreaterThan( 0 );

	// What is wrong with each slider, and nothing where all is well.
	const faults = ( root ) =>
		root
			.locator( '.gslider-image-slider-wrapper' )
			.evaluateAll( ( wrappers ) =>
				wrappers.map( ( wrapper ) => {
					const { offsetWidth, ownerDocument } = wrapper;
					if ( offsetWidth !== 320 ) {
						return `${ offsetWidth }px wide`;
					}
					const caption = wrapper.querySelector(
						'.swiper-slide-active .gslider-image-slider-caption'
					);
					if ( ! caption ) {
						return 'not started';
					}
					const range = ownerDocument.createRange();
					range.selectNodeContents( caption );
					for ( const line of range.getClientRects() ) {
						for (
							let el = caption;
							el !== wrapper;
							el = el.parentElement
						) {
							const style = window.getComputedStyle( el );
							const edge = el.getBoundingClientRect();
							if (
								( style.overflowX !== 'visible' &&
									( line.left < edge.left - 1 ||
										line.right > edge.right + 1 ) ) ||
								// The box of a line is higher than its letters.
								( style.overflowY !== 'visible' &&
									( line.top < edge.top - 4 ||
										line.bottom > edge.bottom + 4 ) )
							) {
								return 'the caption is cut';
							}
						}
					}
					return '';
				} )
			);
	const none = Array( count ).fill( '' );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	await expect.poll( () => faults( canvas ) ).toEqual( none );

	await page.goto( `/?p=${ await publish( page ) }` );
	await expect.poll( () => faults( page ) ).toEqual( none );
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

test( 'the arrows of a split image slider with rows stand alike in the editor and on the page', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const all = ( value ) => ( {
			Desktop: value,
			Tablet: value,
			Mobile: value,
		} );
		window.wp.data.dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/image-slider', {
				images: [ 1, 2, 3, 4, 5, 6 ].map( ( n ) => ( {
					id: n,
					url: '/wp-content/plugins/gslider-blocks/assets/images/patterns/hero-slide-1.svg',
					alt: `Alt ${ n }`,
					caption: `Caption ${ n }`,
				} ) ),
				carouselPerColumn: all( 1 ),
				carouselRows: all( 2 ),
				layoutHeight: all( '200' ),
				showCaption: all( true ),
				imageCaptionPosition: 'split',
			} )
		);
		window.wp.data.dispatch( 'core/editor' ).setDeviceType( 'Tablet' );
	} );
	// How far the middle of the arrow is from the top of the first row, in rows.
	const place = ( root ) =>
		root
			.locator( '.gslider-image-slider-wrapper' )
			.evaluate( ( slider ) => {
				const box = ( selector ) =>
					slider.querySelector( selector ).getBoundingClientRect();
				const arrow = box( '.swiper-button-next' );
				const row = box( '.swiper-slide .gslider-image-item' );
				return ( arrow.top + arrow.height / 2 - row.top ) / row.height;
			} );
	const expectFirstRow = async ( root ) => {
		await expect( root.locator( '.swiper-initialized' ) ).toHaveCount( 1 );
		await expect.poll( () => place( root ) ).toBeCloseTo( 0.5, 1 );
	};
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	await expect( canvas.locator( '.is-caption-split-beside' ) ).toHaveCount(
		1
	);
	await expectFirstRow( canvas );

	const post = await publish( page );
	await page.setViewportSize( { width: 820, height: 900 } );
	await page.goto( `/?p=${ post }` );
	await expectFirstRow( page );
} );

test( 'an image slider plays its text entrance when it is chosen, not while a caption is typed', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const all = ( value ) => ( {
			Desktop: value,
			Tablet: value,
			Mobile: value,
		} );
		const { dispatch } = window.wp.data;
		const block = createBlock( 'gslider-blocks/image-slider', {
			images: [ 1, 2, 3 ].map( ( n ) => ( {
				id: n,
				url: '/wp-content/plugins/gslider-blocks/assets/images/patterns/hero-slide-1.svg',
				alt: '',
				caption: `Caption ${ n }`,
			} ) ),
			carouselPerColumn: all( 1 ),
			showCaption: all( true ),
		} );
		dispatch( 'core/block-editor' ).insertBlock( block );
		dispatch( 'core/block-editor' ).selectBlock( block.clientId );
	} );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	await expect( canvas.locator( '.swiper-initialized' ) ).toHaveCount( 1 );
	const body = canvas.locator( 'body' );
	await body.evaluate( ( { ownerDocument } ) => {
		ownerDocument.played = 0;
		ownerDocument.addEventListener( 'animationstart', ( event ) => {
			if ( event.animationName.startsWith( 'gslider-text-' ) ) {
				ownerDocument.played++;
			}
		} );
	} );
	const played = () =>
		body.evaluate( ( { ownerDocument } ) => ownerDocument.played );

	const change = ( values ) =>
		page.evaluate( ( attributes ) => {
			const { dispatch, select } = window.wp.data;
			const [ block ] = select( 'core/block-editor' ).getBlocks();
			dispatch( 'core/block-editor' ).updateBlockAttributes(
				block.clientId,
				attributes
			);
		}, values );
	await change( { textEntrance: 'lift' } );
	// One for each letter of "Caption 1".
	await expect.poll( played ).toBeGreaterThanOrEqual( 8 );
	await expect( canvas.locator( '.gslider-text-split' ) ).toHaveCount( 0 );

	const before = await played();
	await page.evaluate( () => {
		const { dispatch, select } = window.wp.data;
		const [ { clientId, attributes } ] =
			select( 'core/block-editor' ).getBlocks();
		dispatch( 'core/block-editor' ).updateBlockAttributes( clientId, {
			images: attributes.images.map( ( image ) => ( {
				...image,
				caption: `${ image.caption } typed`,
			} ) ),
		} );
	} );
	await expect(
		canvas.locator( '.swiper-slide-active', { hasText: '1 typed' } )
	).toHaveCount( 1 );
	await page.waitForTimeout( 600 );
	expect( await played() ).toBe( before );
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
		page.evaluate(
			( type ) =>
				window.wp.data.dispatch( 'core/editor' ).setDeviceType( type ),
			device
		);

	await expect.poll( () => place( canvas ) ).toBe( 'below' );
	// A preset has the same name as the panel, so its list is closed first.
	await settings
		.getByRole( 'button', { name: 'Presets', exact: true } )
		.click();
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

test( 'the lightbox of an image slider has settings where it is on', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const { dispatch } = window.wp.data;
		dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/image-slider', {
				images: [ 1, 2 ].map( ( number ) => ( {
					id: number,
					url: `/wp-content/plugins/gslider-blocks/assets/images/patterns/product-${ number }.svg`,
					alt: `Alt ${ number }`,
				} ) ),
				enableLightbox: { Desktop: true, Tablet: true, Mobile: false },
			} )
		);
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const settings = page.locator( '.block-editor-block-inspector' );
	const button = ( name ) =>
		settings.getByRole( 'button', { name, exact: true } );

	await button( 'Lightbox' ).click();
	await button( 'Show' ).focus();
	await page.keyboard.press( 'Shift+Tab' );
	await expect( button( 'Same as slide' ) ).toBeFocused();
	await expect( button( 'Same as slide' ) ).toHaveCSS(
		'outline-style',
		'solid'
	);
	await button( 'Hide' ).press( 'Enter' );
	await settings
		.locator( '.gslider-responsive-toggle-control-wrapper', {
			hasText: 'Zoom',
		} )
		.getByRole( 'checkbox' )
		.press( 'Space' );

	const link = await page.evaluate( async () => {
		const { dispatch, select } = window.wp.data;
		dispatch( 'core/editor' ).editPost( {
			title: 'Lightbox settings',
			status: 'publish',
		} );
		await dispatch( 'core/editor' ).savePost();
		return select( 'core/editor' ).getCurrentPost().link;
	} );

	// Nothing to set on a device without the lightbox.
	await page.evaluate( () =>
		window.wp.data.dispatch( 'core/editor' ).setDeviceType( 'Mobile' )
	);
	await expect( button( 'Lightbox' ) ).toHaveCount( 0 );

	await page.goto( link );
	const saved = await page
		.locator( '.gslider-image-slider-wrapper' )
		.getAttribute( 'data-lightbox-options' );
	expect( JSON.parse( saved ) ).toMatchObject( {
		caption: { Desktop: 'hide', Tablet: '', Mobile: '' },
		zoom: { Desktop: false, Tablet: true, Mobile: true },
	} );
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

	// A phone starts horizontal.
	await page.setViewportSize( { width: 390, height: 844 } );
	await expect.poll( async () => ( await layout( page ) )[ 1 ] ).toBe( 0 );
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
	await page
		.getByRole( 'button', { name: 'Show / Hide Elements', exact: true } )
		.click();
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

test.describe( 'the slides of an image slider get another order', () => {
	/**
	 * A slider with four images, one in view.
	 *
	 * @param {Object} page     The page.
	 * @param {Object} settings Other attributes.
	 */
	const addSlider = ( page, settings = {} ) =>
		page.evaluate( ( others ) => {
			const { createBlock } = window.wp.blocks;
			const { dispatch } = window.wp.data;
			const one = { Desktop: 1, Tablet: 1, Mobile: 1 };
			dispatch( 'core/block-editor' ).insertBlock(
				createBlock( 'gslider-blocks/image-slider', {
					carouselPerColumn: one,
					layoutHeight: { Desktop: 200, Tablet: 200, Mobile: 200 },
					images: [ 1, 2, 3, 4 ].map( ( n ) => ( {
						id: n,
						url: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${ n }0' height='10'/%3E`,
						alt: `Alt ${ n }`,
						caption: `Caption ${ n }`,
						link: `https://example.com/${ n }`,
						tooltipText: `Tip ${ n }`,
						...( n === 4 && {
							overlayColor: '#ff000080',
							videoSource: 'youtube',
							videoExternalUrl: 'https://youtu.be/abcdefghijk',
							videoExternalId: 'abcdefghijk',
						} ),
					} ) ),
					...others,
				} )
			);
			dispatch( 'core/edit-post' ).openGeneralSidebar(
				'edit-post/block'
			);
		}, settings );
	const altsOf = async ( page ) =>
		( await imagesOfSlider( page ) ).map( ( { alt } ) => alt );
	const shown = ( root ) =>
		root.locator(
			'.gslider-image-slider-wrapper .swiper-slide-active img'
		);

	test( 'by drag and drop in the settings', async ( { page } ) => {
		await openEditor( page, '/wp-admin/post-new.php' );
		await addSlider( page );
		const before = await imagesOfSlider( page );
		const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
		const settings = page.locator( '.block-editor-block-inspector' );
		await settings
			.getByRole( 'button', { name: 'Slides', exact: true } )
			.click();
		const rows = settings.locator( '.gslider-content-order-item' );
		await expect( rows ).toHaveText( [
			'1. Alt 1',
			'2. Alt 2',
			'3. Alt 3',
			'4. Alt 4',
		] );
		await expect( settings.locator( '.has-video' ) ).toHaveCount( 1 );
		await expect( rows.locator( 'img' ).first() ).toHaveCSS(
			'width',
			'24px'
		);

		/**
		 * Drag a row to the place of another one.
		 *
		 * @param {number} from Place of the row.
		 * @param {number} to   Where it goes.
		 */
		const drag = async ( from, to ) => {
			await rows.nth( Math.max( from, to ) ).scrollIntoViewIfNeeded();
			const target = await rows.nth( to ).boundingBox();
			const handle = rows
				.nth( from )
				.locator( '.gslider-content-order-handle' );
			await handle.hover();
			await page.mouse.down();
			const { x } = await handle.boundingBox();
			await page.mouse.move( x + 8, target.y + target.height / 2, {
				steps: 12,
			} );
			await expect( rows.nth( from ) ).toHaveAttribute(
				'aria-pressed',
				'true'
			);
			await page.mouse.up();
		};

		await drag( 3, 0 );
		await expect
			.poll( () => imagesOfSlider( page ) )
			.toEqual( [ before[ 3 ], ...before.slice( 0, 3 ) ] );
		await expect( rows.first() ).toHaveText( '1. Alt 4' );
		await expect( shown( canvas ) ).toHaveAttribute( 'alt', 'Alt 4' );

		// Of two neighbours, the preview shows the one that was dragged.
		await drag( 1, 2 );
		await expect
			.poll( () => altsOf( page ) )
			.toEqual( [ 'Alt 4', 'Alt 2', 'Alt 1', 'Alt 3' ] );
		await expect( shown( canvas ) ).toHaveAttribute( 'alt', 'Alt 1' );
		await drag( 2, 1 );
		await expect
			.poll( () => altsOf( page ) )
			.toEqual( [ 'Alt 4', 'Alt 1', 'Alt 2', 'Alt 3' ] );
		await expect( shown( canvas ) ).toHaveAttribute( 'alt', 'Alt 1' );

		// A drop is one step to undo, also right after another one.
		for ( const order of [ '4213', '4123', '1234' ] ) {
			await page.evaluate( () =>
				window.wp.data.dispatch( 'core/editor' ).undo()
			);
			await expect
				.poll( () => altsOf( page ) )
				.toEqual( [ ...order ].map( ( n ) => `Alt ${ n }` ) );
		}
		expect( await imagesOfSlider( page ) ).toEqual( before );
		for ( let i = 0; i < 3; i++ ) {
			await page.evaluate( () =>
				window.wp.data.dispatch( 'core/editor' ).redo()
			);
		}

		const post = await publish( page );
		await page.goto( `/?p=${ post }` );
		await expect( shown( page ) ).toHaveAttribute( 'alt', 'Alt 4' );
		await page.goto( `/wp-admin/post.php?post=${ post }&action=edit` );
		await editorReady( page );
		await expect( canvas.locator( '.swiper-slide' ) ).toHaveCount( 4 );
		await expect( canvas.locator( '.block-editor-warning' ) ).toHaveCount(
			0
		);
		expect( await imagesOfSlider( page ) ).toEqual( [
			before[ 3 ],
			...before.slice( 0, 3 ),
		] );
	} );

	test( 'with the keyboard and the move buttons', async ( { page } ) => {
		await openEditor( page, '/wp-admin/post-new.php' );
		await addSlider( page );
		const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
		const button = ( name, n ) =>
			canvas
				.locator( `.swiper-slide:has( img[alt="Alt ${ n }"] )` )
				.getByRole( 'button', { name, exact: true } );

		await button( 'Move Left', 4 ).focus();
		for ( const order of [ '1243', '1423', '4123' ] ) {
			await page.keyboard.press( 'Enter' );
			await expect
				.poll( () => altsOf( page ) )
				.toEqual( [ ...order ].map( ( n ) => `Alt ${ n }` ) );
			await expect( shown( canvas ) ).toHaveAttribute( 'alt', 'Alt 4' );
			// The first slide has only the other button.
			await expect(
				button( order === '4123' ? 'Move Right' : 'Move Left', 4 )
			).toBeFocused();
		}
		await page.keyboard.press( 'Enter' );
		await expect
			.poll( () => altsOf( page ) )
			.toEqual( [ 'Alt 1', 'Alt 4', 'Alt 2', 'Alt 3' ] );
		await expect( button( 'Move Right', 4 ) ).toBeFocused();
		await expect( shown( canvas ) ).toHaveAttribute( 'alt', 'Alt 4' );
	} );

	test( 'and each move, copy and deletion is one step to undo', async ( {
		page,
	} ) => {
		await openEditor( page, '/wp-admin/post-new.php' );
		await addSlider( page, { infiniteLoop: false } );
		const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
		const expectOrder = ( order ) =>
			expect
				.poll( () => altsOf( page ) )
				.toEqual( [ ...order ].map( ( n ) => `Alt ${ n }` ) );
		// A press on the first slide with this image.
		const steps = [
			[ 'Duplicate', 2, '12234' ],
			[ 'Duplicate', 3, '122334' ],
			[ 'Delete', 1, '22334' ],
			[ 'Delete', 4, '2233' ],
			[ 'Move Left', 3, '2323' ],
			[ 'Move Left', 3, '3223' ],
		];
		for ( const [ name, n, order ] of steps ) {
			await canvas
				.locator( `.swiper-slide:has( img[alt="Alt ${ n }"] )` )
				.first()
				.getByRole( 'button', { name, exact: true } )
				.press( 'Enter' );
			await expectOrder( order );
		}
		const orders = [ '1234', ...steps.map( ( [ , , order ] ) => order ) ];
		for ( const order of orders.slice( 0, -1 ).reverse() ) {
			await page.evaluate( () =>
				window.wp.data.dispatch( 'core/editor' ).undo()
			);
			await expectOrder( order );
		}
		for ( const order of orders.slice( 1 ) ) {
			await page.evaluate( () =>
				window.wp.data.dispatch( 'core/editor' ).redo()
			);
			await expectOrder( order );
		}
	} );

	for ( const [ kind, settings ] of [
		[ 'a row of doors', { carouselMode: 'unfold' } ],
		[ 'the preset Framed', { presetStyle: 'framed' } ],
	] ) {
		test( `${ kind } is as wide as a vertical Group`, async ( {
			page,
		} ) => {
			await openEditor( page, '/wp-admin/post-new.php' );
			const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
			await addSlider( page, settings );
			await page.evaluate( () => {
				const { select, dispatch } = window.wp.data;
				const [ slider ] = select( 'core/block-editor' ).getBlocks();
				const { createBlock, cloneBlock } = window.wp.blocks;
				dispatch( 'core/block-editor' ).replaceBlocks(
					slider.clientId,
					[ 'left', 'center', 'right', 'stretch' ].map(
						( justifyContent ) =>
							createBlock(
								'core/group',
								{
									layout: {
										type: 'flex',
										orientation: 'vertical',
										justifyContent,
									},
								},
								[ cloneBlock( slider ) ]
							)
					)
				);
			} );
			const sliders = canvas.locator(
				'.wp-block-group .gslider-image-slider-wrapper'
			);
			await expect( sliders ).toHaveCount( 4 );
			for ( const slider of await sliders.all() ) {
				await expect
					.poll( () =>
						slider.evaluate(
							( root ) =>
								root.closest( '.wp-block-group' ).clientWidth -
								root.offsetWidth
						)
					)
					.toBeLessThanOrEqual( 1 );
			}
		} );
	}

	for ( const [ kind, mode ] of [
		[ 'a carousel', {} ],
		[ 'a row of doors', { carouselMode: 'unfold' } ],
	] ) {
		test( `${ kind } stays at a slide that is copied, deleted or gets a link`, async ( {
			page,
		} ) => {
			await openEditor( page, '/wp-admin/post-new.php' );
			await addSlider( page, { enableimageLinks: true, ...mode } );
			const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
			// The shown slide, of two copies the one that is shown.
			const button = ( name ) =>
				canvas
					.locator( '.swiper-slide-active' )
					.getByRole( 'button', { name, exact: true } );
			const expectSlide = async ( order, place, label ) => {
				await expect
					.poll( () => altsOf( page ) )
					.toEqual( [ ...order ].map( ( n ) => `Alt ${ n }` ) );
				await expect( button( label ) ).toBeFocused();
				expect(
					await canvas
						.locator( '.swiper-initialized' )
						.first()
						.evaluate( ( { swiper } ) => swiper.realIndex )
				).toBe( place );
			};

			// A slider that was just added is made anew once or twice, at its first slide.
			await expect( async () => {
				await canvas
					.locator( '.swiper-initialized' )
					.first()
					.evaluate( ( { swiper } ) => swiper.slideToLoop( 2, 0 ) );
				await page.waitForTimeout( 500 );
				expect(
					await canvas
						.locator( '.swiper-slide-active img' )
						.first()
						.getAttribute( 'alt' )
				).toBe( 'Alt 3' );
			} ).toPass( { timeout: 15000 } );
			await button( 'Duplicate' ).focus();
			await page.keyboard.press( 'Enter' );
			await expectSlide( '12334', 3, 'Duplicate' );

			await button( 'Edit Link' ).focus();
			await page.keyboard.press( 'Enter' );
			const popover = page.locator( '.gslider-image-link-popover' );
			await popover
				.getByRole( 'textbox' )
				.first()
				.fill( 'https://example.com/new' );
			await popover.getByRole( 'button', { name: 'Save' } ).click();
			await expect( popover ).toHaveCount( 0 );
			await expectSlide( '12334', 3, 'Edit Link' );
			expect( ( await imagesOfSlider( page ) )[ 3 ].link ).toBe(
				'https://example.com/new'
			);

			await button( 'Delete' ).focus();
			await page.keyboard.press( 'Enter' );
			await expectSlide( '1234', 3, 'Delete' );
			// The last one: the slide before it is shown.
			await page.keyboard.press( 'Enter' );
			await expectSlide( '123', 2, 'Delete' );
		} );
	}

	test( 'or lose their link, and keep the tooltip', async ( { page } ) => {
		await openEditor( page, '/wp-admin/post-new.php' );
		await addSlider( page, { enableimageLinks: true, showTooltip: true } );
		const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
		const open = ( name ) =>
			canvas
				.locator( '.swiper-slide-active' )
				.getByRole( 'button', { name, exact: true } )
				.press( 'Enter' );
		const popover = page.locator( '.gslider-image-link-popover' );
		const remove = popover.getByRole( 'button', { name: 'Remove Link' } );

		await open( 'Edit Link & Tooltip' );
		await remove.click();
		await expect( popover ).toHaveCount( 0 );
		const [ first, second ] = await imagesOfSlider( page );
		expect( first ).toMatchObject( { link: '', tooltipText: 'Tip 1' } );
		expect( second ).toMatchObject( {
			link: 'https://example.com/2',
			tooltipText: 'Tip 2',
		} );

		// With the links off there is none to remove.
		await page.evaluate( () => {
			const { dispatch, select } = window.wp.data;
			const { clientId } =
				select( 'core/block-editor' ).getSelectedBlock();
			dispatch( 'core/block-editor' ).updateBlockAttributes( clientId, {
				enableimageLinks: false,
			} );
		} );
		await canvas
			.locator( '.swiper-initialized' )
			.first()
			.evaluate( ( { swiper } ) => swiper.slideToLoop( 1, 0 ) );
		await open( 'Edit Tooltip' );
		await expect( popover ).toBeVisible();
		await expect( remove ).toHaveCount( 0 );
	} );

	test( 'in a marquee, which stands still at the moved slide', async ( {
		page,
	} ) => {
		await openEditor( page, '/wp-admin/post-new.php' );
		await addSlider( page, {
			carouselMode: 'marquee',
			carouselPerColumn: { Desktop: 2, Tablet: 2, Mobile: 2 },
		} );
		const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
		const slide = canvas.locator(
			'.is-mode-marquee .swiper-slide:has( img[alt="Alt 3"] )'
		);
		// How far the slide is from the start of the row.
		const distance = () =>
			slide.evaluate( ( element ) =>
				Math.abs(
					element.getBoundingClientRect().left -
						element.closest( '.swiper' ).getBoundingClientRect()
							.left
				)
			);
		await expect( slide ).toHaveCount( 1 );
		// A slider that was just added is made anew once or twice, at its first
		// slide. That can happen after the first press.
		await expect( async () => {
			const isSame = await canvas
				.locator( '.is-mode-marquee .swiper-initialized' )
				.first()
				.evaluate( async ( element ) => {
					const { swiper } = element;
					await new Promise( ( done ) => setTimeout( done, 500 ) );
					return element.swiper === swiper;
				} );
			expect( isSame ).toBe( true );
		} ).toPass( { timeout: 15000 } );
		for ( const order of [ '1324', '3124' ] ) {
			await slide
				.getByRole( 'button', { name: 'Move Left', exact: true } )
				.focus();
			await page.keyboard.press( 'Enter' );
			await expect
				.poll( () => altsOf( page ) )
				.toEqual( [ ...order ].map( ( n ) => `Alt ${ n }` ) );
			await expect.poll( distance ).toBeLessThan( 10 );
			const before = await distance();
			await page.waitForTimeout( 500 );
			// It is held a frame or two later. A moving row would be far away.
			expect( Math.abs( ( await distance() ) - before ) ).toBeLessThan(
				5
			);
		}
	} );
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

	// A preset that is picked shows how it moves, until a setting is changed.
	const presets = settings.getByRole( 'button', {
		name: 'Presets',
		exact: true,
	} );
	if ( ( await presets.getAttribute( 'aria-expanded' ) ) !== 'true' ) {
		await presets.click();
	}
	const panorama = settings.getByRole( 'button', { name: 'Panorama' } );
	await panorama.click();
	await expect.poll( () => moves( canvas ) ).toBe( true );
	await expect(
		canvas.getByRole( 'button', { name: 'Pause carousel' } )
	).toBeVisible();
	await panel.click();
	await settings.getByLabel( 'Reverse Autoplay Direction' ).click();
	await expect.poll( () => moves( canvas ) ).toBe( false );

	// A press on a slide stops it too.
	await presets.click();
	await panorama.click();
	await expect.poll( () => moves( canvas ) ).toBe( true );
	await canvas
		.locator( '.is-mode-marquee .swiper-initialized' )
		.click( { position: { x: 300, y: 60 } } );
	await expect.poll( () => moves( canvas ) ).toBe( false );
	expect( await moves( canvas ) ).toBe( false );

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

test( 'the review link of a testimonial is not followed in the editor', async ( {
	context,
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { createBlock } = window.wp.blocks;
		const [ slide ] = window.wp.blocks.getBlockType(
			'gslider-blocks/testimonial'
		).attributes.sliderItems.default;
		window.wp.data.dispatch( 'core/block-editor' ).insertBlock(
			createBlock( 'gslider-blocks/testimonial', {
				showReviewLink: true,
				sliderItems: [
					{ ...slide, reviewLink: 'https://example.com/review' },
				],
			} )
		);
	} );
	const link = page
		.frameLocator( 'iframe[name="editor-canvas"]' )
		.locator( '.gslider-testimonial-review-link' )
		.first();
	await context.route( 'https://example.com/**', ( route ) =>
		route.fulfill( { body: 'review' } )
	);
	const opened = [];
	context.on( 'page', ( tab ) => opened.push( tab.url() ) );

	await link.click();
	await link.click( { button: 'middle' } );
	await page.waitForTimeout( 1000 );

	expect( opened ).toEqual( [] );
	await expect( link ).toBeVisible();
} );

test( 'the review link of a testimonial shows in the editor before it has an address', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	await page.evaluate( () => {
		const { dispatch } = window.wp.data;
		const block = window.wp.blocks.createBlock(
			'gslider-blocks/testimonial'
		);
		dispatch( 'core/block-editor' ).insertBlock( block );
		dispatch( 'core/edit-post' ).openGeneralSidebar( 'edit-post/block' );
	} );
	const link = page
		.frameLocator( 'iframe[name="editor-canvas"]' )
		.locator( '.gslider-testimonial-review-link' )
		.first();
	const toggle = page.getByLabel( 'Show Review Link' );

	await expect( toggle ).not.toBeChecked();
	await expect( link ).toHaveCount( 0 );
	await toggle.click();

	await expect( link ).toBeVisible();
	await expect( link ).toHaveCSS( 'font-size', '14px' );
	await expect( link ).not.toHaveAttribute( 'href' );
	expect(
		await page.evaluate( () =>
			window.wp.blocks.serialize(
				window.wp.data.select( 'core/block-editor' ).getBlocks()
			)
		)
	).not.toContain( '<a class="gslider-testimonial-review-link"' );
} );

test( 'a full box over a picture has fields that take a click', async ( {
	page,
} ) => {
	await openEditor( page, '/wp-admin/post-new.php' );
	const canvas = page.frameLocator( 'iframe[name="editor-canvas"]' );
	for ( const heroOverlay of [ 'panel', 'gradient' ] ) {
		await page.evaluate( ( overlay ) => {
			const { createBlock } = window.wp.blocks;
			const images =
				'/wp-content/plugins/gslider-blocks/assets/images/patterns/before-after-1';
			const block = createBlock( 'gslider-blocks/before-after', {
				contentLayout: 'hero',
				heroOverlay: overlay,
				heroContentWidth: { Desktop: 35, Tablet: '', Mobile: '' },
				heroContentPaddingDesktopCssStyle: '24px 24px 24px 24px',
				items: [
					{
						id: 'full',
						beforeUrl: `${ images }-before.svg`,
						afterUrl: `${ images }-after.svg`,
						eyebrow: 'Kitchen',
						title: 'A whole new kitchen in three weeks, without any dust in the house',
						textHtml: 'We measured, built and fitted it.',
						buttonText: 'Book a visit to our kitchen planners',
						buttonUrl: '/book',
					},
				],
			} );
			const { resetBlocks, selectBlock } =
				window.wp.data.dispatch( 'core/block-editor' );
			resetBlocks( [ block ] );
			selectBlock( block.clientId );
		}, heroOverlay );
		const field = ( name ) =>
			canvas.locator(
				`.gslider-before-after-${ name }[contenteditable="true"]`
			);
		await expect( field( 'text' ) ).toBeVisible();
		const linesOf = ( name ) =>
			field( name ).evaluate(
				( element ) =>
					element.clientHeight /
					parseFloat( window.getComputedStyle( element ).lineHeight )
			);
		// All of it, not only the first two lines.
		await expect.poll( () => linesOf( 'title' ) ).toBeGreaterThan( 2.9 );
		expect( await linesOf( 'text' ) ).toBeGreaterThan( 0.95 );
		await field( 'text' ).click();
		await page.keyboard.press( 'ControlOrMeta+a' );
		await page.keyboard.type( 'New text' );
		await expect( field( 'text' ) ).toHaveText( 'New text' );
	}
} );
