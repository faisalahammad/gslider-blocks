/**
 * The blocks in the block editor.
 */
const { test, expect } = require( '../slider' );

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

const openEditor = async ( page, path ) => {
	// The styles of WooCommerce's own blocks are some 1,400 requests. While
	// they fill the queue, the browser drops others, a save among them.
	await page.route(
		/\/woocommerce\/assets\/client\/blocks\/.*\.css/,
		( route ) => route.fulfill( { contentType: 'text/css', body: '' } )
	);
	// The user that tests/e2e/site/seed.php adds. Not through the form: it moves
	// the focus to its first field after a moment, and a password typed just
	// then ends up there.
	const login = await page.request.post( '/wp-login.php', {
		form: { log: 'e2e', pwd: 'e2e-local-only' },
		maxRedirects: 0,
	} );
	expect( login.status(), 'signed in' ).toBe( 302 );
	await page.goto( path );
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

test( 'saved sliders and patterns are still valid', async ( { page } ) => {
	await openEditor( page, '/wp-admin/post-new.php?post_type=page' );

	const { checked, invalid } = await page.evaluate( async () => {
		const pages = await window.wp.apiFetch( {
			path: '/wp/v2/pages?per_page=100&context=edit&_fields=slug,content',
		} );
		const flatten = ( blocks ) =>
			blocks.flatMap( ( block ) => [
				block,
				...flatten( block.innerBlocks ),
			] );
		const result = { checked: 0, invalid: [] };
		for ( const { slug, content } of pages ) {
			for ( const block of flatten(
				window.wp.blocks.parse( content.raw )
			) ) {
				if ( block.name?.startsWith( 'gslider-blocks/' ) ) {
					result.checked++;
				}
				if ( ! block.isValid ) {
					result.invalid.push( `${ slug }: ${ block.name }` );
				}
			}
		}
		return result;
	} );

	expect( invalid ).toEqual( [] );
	expect( checked ).toBeGreaterThan( 30 );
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
