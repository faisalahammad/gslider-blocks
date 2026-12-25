/**
 * The page of the touch zoom check: one slider in a modal dialog, in two
 * set-ups, and a form for what a person saw. The answers stay in the storage
 * of this browser and are never sent.
 */
const KEY = 'zenlightbox-zoom-check';
const MAX_RATIO = 4;
/** Until the page behind has settled after the device was turned, in ms. */
const SETTLE_TIME = 1000;

const SETUPS = { adapter: 'Adapter', stock: 'Stock' };
const RESULTS = [ 'Works', 'Does not work', 'Not sure' ];
const HELD = { upright: 'Held upright', sideways: 'Held sideways' };
const DESK = { desk: 'With the mouse' };

const PICTURES = [
	'grid-1.png',
	'grid-2.png',
	'grid-3.png',
	'grid-4.png',
	'grid-1-small.png',
];

const CHECKS = [
	{
		id: 'G1',
		title: 'Pinch out on a corner cell',
		steps: [
			'Put two fingers on a numbered cell near a corner and spread them.',
			'Do it at two other corners. Then swipe to the last picture, the small one, and do it once there.',
		],
		expect: 'The cell stays under your fingers. A drift of one cell or less still works.',
		count: 'Largest drift, in cells',
	},
	{
		id: 'G2',
		title: 'Pinch in below the fitted size',
		steps: [
			'Without zooming in first, pinch the picture smaller and let go.',
			'Zoom in, then pinch it smaller than the screen in one go and let go.',
		],
		expect: 'The picture goes back to its fitted size and the scale shows 1.',
	},
	{
		id: 'G3',
		title: 'Double tap a corner cell',
		steps: [
			'Swipe to another picture and double tap a corner cell at once.',
			'Double tap again to zoom out. Go on until you have tried to zoom in twenty times, at different corners.',
			'Count how often it zoomed in at the cell you tapped. "Zoomed in" at the top counts every zoom since you opened the pictures.',
		],
		expect: 'It zooms in at the tapped cell at least 19 times of 20, the first time included. The cell may move towards the middle of the screen.',
		count: 'Zoomed at the tapped cell, times of 20',
	},
	{
		id: 'G4',
		title: 'Drag the zoomed picture',
		steps: [
			'Zoom in.',
			'Drag the picture with one finger to the left, right, up and down, as far as it goes.',
		],
		expect: 'It follows your finger and stops at its edges. No empty space stays beside it.',
	},
	{
		id: 'G5',
		title: 'Drag on past the edge',
		steps: [
			'Zoom in on the second picture and drag to its right edge. Let go.',
			'Drag on in the same direction, with a quick flick or over more than half of the screen.',
			'Go back and look at the picture you left.',
			'Do the same at the left edge.',
		],
		expect: 'The neighbour picture comes in both directions. The picture you left is fitted again.',
	},
	{
		id: 'G6',
		title: 'Rough pinching for thirty seconds',
		steps: [
			'Pinch fast and roughly for thirty seconds.',
			'Add a third finger now and then.',
			'Lift one finger and drag on with the other.',
		],
		expect: 'The page does not reload or crash. No picture stays half scaled or half moved.',
	},
	{
		id: 'G7',
		title: 'Turn the phone while zoomed',
		steps: [
			'Zoom in and drag the picture to a corner.',
			'Turn the phone. The answer belongs to how you held it before.',
		],
		expect: 'Afterwards the picture is inside the screen. The zoom may stay or go.',
	},
	{
		id: 'G8',
		title: 'The page behind stays still',
		steps: [
			'Pinch, drag and double tap once more, also close to the edges of the screen.',
			'Look at "Page behind" at the top, then close the pictures and look at this page.',
		],
		expect: 'This page is where it was, at the same size. It did not zoom or scroll during any check.',
	},
	{
		id: 'G9',
		title: 'Computer: Alt and click',
		steps: [
			'Hold Alt (Option on a Mac) and click a cell near a corner.',
			'Right after it, drag the picture with the mouse.',
		],
		expect: 'The scale shows 2 and the cell is still under the pointer. The drag goes on from there with no jump.',
	},
	{
		id: 'G10',
		title: 'Computer: the three zoom buttons',
		steps: [
			'Press "Zoom 2", "Zoom 3" and "Zoom 2 again", in this order.',
		],
		expect: 'The scale shows 2, then 3, then 2. It never falls back to 1, and the picture stays inside the screen.',
		count: 'Scales shown',
	},
	{
		id: 'G11',
		title: 'Computer: drag, then move by button',
		steps: [
			'Press "Zoom 2" and drag the picture in four directions, as far as it goes.',
			'Press the four buttons that move it by 100 pixels, and drag again after each.',
			'At the left and at the right edge let go, then drag on in the same direction, over more than half of the screen.',
		],
		expect: 'The drag follows the pointer and stops at the edges. After a button it goes on from the new place. Past the edge the neighbour comes.',
	},
];
const FIRST_DESK_CHECK = 8;

const byId = ( id ) => document.getElementById( id );
const isDesk = ( check ) => check >= FIRST_DESK_CHECK;
const partsOf = ( check ) => ( isDesk( check ) ? DESK : HELD );

const state = {
	device: '',
	system: '',
	browser: browserName(),
	tester: '',
	setup: 'adapter',
	check: 0,
	answers: {},
	page: {},
	reloads: 0,
	isOpen: false,
};

/** The name and version in the user agent. The person can correct it. */
function browserName() {
	const agent = window.navigator.userAgent;
	for ( const [ name, pattern ] of [
		[ 'Chrome on iOS', /CriOS\/([\d.]+)/ ],
		[ 'Firefox on iOS', /FxiOS\/([\d.]+)/ ],
		[ 'Edge', /Edg(?:A|iOS)?\/([\d.]+)/ ],
		[ 'Samsung Internet', /SamsungBrowser\/([\d.]+)/ ],
		[ 'Firefox', /Firefox\/([\d.]+)/ ],
		[ 'Chrome', /Chrome\/([\d.]+)/ ],
		[ 'Safari', /Version\/([\d.]+).*Safari/ ],
	] ) {
		const match = pattern.exec( agent );
		if ( match ) {
			return `${ name } ${ match[ 1 ] }`;
		}
	}
	return '';
}

// Answers

let isKept = true;

function save() {
	try {
		window.localStorage.setItem( KEY, JSON.stringify( state ) );
	} catch {
		isKept = false;
	}
	byId( 'storage-note' ).textContent = isKept
		? 'Your answers are kept in this browser, also after a reload.'
		: 'This browser keeps nothing here, for example in a private window. Do not reload before you have copied the result.';
}

function restore() {
	try {
		const kept = JSON.parse( window.localStorage.getItem( KEY ) );
		if ( ! kept ) {
			return;
		}
		for ( const key of Object.keys( state ) ) {
			if (
				kept[ key ] !== null &&
				typeof kept[ key ] === typeof state[ key ]
			) {
				state[ key ] = kept[ key ];
			}
		}
	} catch {
		// Blocked or broken: start empty. save() says so on the page.
	}
	if ( ! CHECKS[ state.check ] || ! SETUPS[ state.setup ] ) {
		state.check = 0;
		state.setup = 'adapter';
	}
	if ( state.isOpen ) {
		state.isOpen = false;
		state.reloads++;
	}
}

/** The answer to a check in a set-up: `{ upright: { result, count }, remark }`. */
function answerOf( setup, check ) {
	const { id } = CHECKS[ check ];
	state.answers[ setup ] ??= {};
	return ( state.answers[ setup ][ id ] ??= { remark: '' } );
}

const isAnswered = ( setup, check ) =>
	Object.keys( partsOf( check ) ).every(
		( part ) =>
			state.answers[ setup ]?.[ CHECKS[ check ].id ]?.[ part ]?.result
	);

const openChecks = ( setup ) =>
	CHECKS.filter(
		( _, check ) => ! isDesk( check ) && ! isAnswered( setup, check )
	).map( ( { id } ) => id );

function resultText() {
	const now = new Date();
	const two = ( number ) => String( number ).padStart( 2, '0' );
	const lines = [
		'ZenLightbox touch zoom check',
		`Date: ${ now.getFullYear() }-${ two( now.getMonth() + 1 ) }-${ two(
			now.getDate()
		) }`,
		`Device: ${ state.device || '?' }`,
		`System: ${ state.system || '?' }`,
		`Browser: ${ state.browser || '?' }`,
		`Run by: ${ state.tester || '?' }`,
		`User agent: ${ window.navigator.userAgent }`,
		`Viewport: ${ sizeText() }`,
		`Reloads with the pictures open: ${ state.reloads }`,
	];
	for ( const [ setup, name ] of Object.entries( SETUPS ) ) {
		const page = state.page[ setup ];
		lines.push(
			'',
			`Set-up: ${ name }`,
			`Page behind, measured: ${ page ? pageText( page ) : 'not opened' }`
		);
		for ( const [ check, { id, count } ] of CHECKS.entries() ) {
			const answer = state.answers[ setup ]?.[ id ];
			if ( isDesk( check ) && ! answer?.desk ) {
				continue;
			}
			const parts = Object.keys( partsOf( check ) ).map( ( part ) => {
				const { result = 'not run', count: number } =
					answer?.[ part ] ?? {};
				return `${ part }: ${ result }${
					number ? ` (${ count }: ${ number })` : ''
				}`;
			} );
			const remark = answer?.remark.trim().replace( /\s+/g, ' ' );
			lines.push(
				`${ id } ${ parts.join( '; ' ) }${
					remark ? `. ${ remark }` : ''
				}`
			);
		}
	}
	return lines.join( '\n' );
}

// The form

function element( tag, properties = {}, ...children ) {
	const node = Object.assign( document.createElement( tag ), properties );
	node.append( ...children );
	return node;
}

/** What changes with every tap; the fields a person types in stay as they are. */
function showProgress() {
	save();
	for ( const setup of Object.keys( SETUPS ) ) {
		const left = openChecks( setup ).length;
		document.querySelector( `[data-progress="${ setup }"]` ).textContent =
			left ? `${ FIRST_DESK_CHECK - left } of 8 done` : 'All 8 done';
	}
	for ( const [ check, button ] of [
		...byId( 'jumps' ).children,
	].entries() ) {
		const isDone = isAnswered( state.setup, check );
		button.textContent = `${ CHECKS[ check ].id }${ isDone ? ' ✓' : '' }`;
		button.setAttribute(
			'aria-label',
			`${ CHECKS[ check ].id }, ${ isDone ? 'done' : 'open' }`
		);
		button.setAttribute( 'aria-current', String( check === state.check ) );
	}
	const missing = Object.entries( SETUPS )
		.map( ( [ setup, name ] ) => [ name, openChecks( setup ) ] )
		.filter( ( [ , ids ] ) => ids.length )
		.map( ( [ name, ids ] ) => `${ name }: ${ ids.join( ', ' ) }` );
	byId( 'missing' ).textContent = missing.length
		? `Still open: ${ missing.join( '. ' ) }.`
		: 'All phone checks have an answer.';
	byId( 'result' ).value = resultText();
	byId( 'next' ).textContent = nextStep().text;
}

function answerFields( part, label ) {
	const answer = answerOf( state.setup, state.check );
	const change = ( key, value ) => {
		answer[ part ] = { ...answer[ part ], [ key ]: value };
		showProgress();
	};
	const fields = element( 'fieldset', {}, element( 'legend', {}, label ) );
	for ( const result of RESULTS ) {
		const input = element( 'input', {
			type: 'radio',
			name: `result-${ part }`,
			checked: answer[ part ]?.result === result,
		} );
		input.addEventListener( 'change', () => change( 'result', result ) );
		fields.append(
			element( 'label', { className: 'answer' }, input, result )
		);
	}
	const { count } = CHECKS[ state.check ];
	if ( count ) {
		const input = element( 'input', {
			value: answer[ part ]?.count ?? '',
			autocomplete: 'off',
			inputMode: isDesk( state.check ) ? 'text' : 'decimal',
		} );
		input.addEventListener( 'input', () => change( 'count', input.value ) );
		fields.append(
			element( 'label', { className: 'count' }, `${ count } `, input )
		);
	}
	return fields;
}

function show() {
	const check = CHECKS[ state.check ];
	const name = SETUPS[ state.setup ];
	document.body.dataset.active = state.setup;
	for ( const id of [ 'bar-setup', 'check-setup', 'info-setup' ] ) {
		byId( id ).textContent = name;
	}
	byId( 'bar-check' ).textContent = `, check ${ check.id }`;
	byId( 'info-check' ).textContent = `${ check.id } ${ check.title }`;
	byId( 'check-title' ).textContent = `3. ${ check.id }: ${ check.title }`;
	byId( 'check-do' ).replaceChildren(
		...check.steps.map( ( step ) => element( 'li', {}, step ) )
	);
	byId( 'check-expect' ).textContent = check.expect;
	byId( 'answers' ).replaceChildren(
		...Object.entries( partsOf( state.check ) ).map( ( [ part, label ] ) =>
			answerFields( part, label )
		)
	);
	byId( 'remark' ).value = answerOf( state.setup, state.check ).remark;
	byId( 'back' ).disabled = state.check === 0;
	byId( 'desk' ).hidden = ! isDesk( state.check );
	for ( const button of document.querySelectorAll( '[data-setup]' ) ) {
		button.setAttribute(
			'aria-pressed',
			String( button.dataset.setup === state.setup )
		);
	}
	showMeasured();
	showProgress();
}

function goTo( check, setup = state.setup ) {
	state.check = check;
	// The desk checks exist in one set-up only.
	state.setup = isDesk( check ) ? 'adapter' : setup;
	show();
	focusOn( 'check-title' );
}

function focusOn( id ) {
	byId( id ).scrollIntoView();
	byId( id ).focus( { preventScroll: true } );
}

/** The last phone check leads to the other set-up, then to the result. */
function nextStep() {
	const { check, setup } = state;
	if ( check !== FIRST_DESK_CHECK - 1 && check !== CHECKS.length - 1 ) {
		return {
			text: `Next: ${ CHECKS[ check + 1 ].id }`,
			run: () => goTo( check + 1 ),
		};
	}
	const other = setup === 'adapter' ? 'stock' : 'adapter';
	if ( ! isDesk( check ) && openChecks( other ).length ) {
		return {
			text: `Next: set-up ${ SETUPS[ other ] }`,
			run: () => goTo( 0, other ),
		};
	}
	return { text: 'To the result', run: () => focusOn( 'result-title' ) };
}

// The pictures

const viewer = byId( 'viewer' );
let slider = null;
let measure = null;

function sizeText() {
	const { innerWidth: width, innerHeight: height } = window;
	return `${ width } × ${ height }, ${
		width > height ? 'sideways' : 'upright'
	}`;
}

const round = ( number ) => Math.round( number * 100 ) / 100;

/** `page` holds the largest scroll and the largest change of the zoom seen. */
const pageText = ( { scroll, zoom } ) =>
	scroll > 1 || zoom > 0.01
		? `MOVED (scrolled ${ Math.round(
				scroll
		  ) } px, zoom changed by ${ round( zoom ) })`
		: 'did not move';

function showMeasured() {
	const page = state.page[ state.setup ];
	byId( 'measured' ).textContent = page
		? `Measured so far in this set-up: the page behind ${ pageText(
				page
		  ) }.`
		: '';
}

/** Looks at the page behind for as long as the pictures are open. */
function watchPage() {
	const page = ( state.page[ state.setup ] ??= { scroll: 0, zoom: 0 } );
	let start;
	let held = '';
	let settled = 0;
	const look = ( now ) => {
		const size = sizeText();
		const seen = {
			x: window.scrollX,
			y: window.scrollY,
			scale: window.visualViewport?.scale ?? 1,
		};
		// Turning the phone moves the page rightly, and so does a keyboard
		// that closes when the pictures open. Both take a moment.
		if ( held !== size.split( ', ' )[ 1 ] ) {
			held = size.split( ', ' )[ 1 ];
			settled = now + SETTLE_TIME;
		}
		if ( now < settled ) {
			start = seen;
		}
		page.scroll = Math.max(
			page.scroll,
			Math.abs( seen.x - start.x ),
			Math.abs( seen.y - start.y )
		);
		page.zoom = Math.max( page.zoom, Math.abs( seen.scale - start.scale ) );
		byId( 'info-size' ).textContent = size;
		byId( 'info-page' ).textContent = pageText( page );
		measure = window.requestAnimationFrame( look );
	};
	look( window.performance.now() );
}

function buildSlides( names ) {
	const stage = element( 'div', { className: names.stage } );
	const track = element( 'div', { className: names.track } );
	for ( const [ index, picture ] of PICTURES.entries() ) {
		const image = element( 'img', {
			src: `/tests/fixtures/${ picture }`,
			alt: `Picture ${ index + 1 }`,
			className: names.image,
		} );
		track.append(
			element(
				'div',
				{ className: names.slide },
				element( 'div', { className: names.media }, image )
			)
		);
	}
	stage.append( track );
	byId( 'stage-holder' ).replaceChildren( stage );
	return stage;
}

/** Swiper with its own classes and its own stylesheet. */
const buildStock = () => [
	buildSlides( {
		stage: 'swiper',
		track: 'swiper-wrapper',
		slide: 'swiper-slide',
		media: 'swiper-zoom-container',
		image: '',
	} ),
	{ zoom: { enabled: true, maxRatio: MAX_RATIO } },
];

/** As the engine of the library will set it: see "The Swiper engine" in DESIGN.md. */
const buildAdapter = () => [
	buildSlides( {
		stage: 'zenlightbox-stage',
		track: 'zenlightbox-track',
		slide: 'zenlightbox-slide',
		media: 'zenlightbox-media zenlightbox-engine-zoom',
		image: 'zenlightbox-image',
	} ),
	{
		slidesPerView: 1,
		runCallbacksOnInit: false,
		keyboard: { enabled: false },
		a11y: { enabled: false },
		simulateTouch: true,
		wrapperClass: 'zenlightbox-track',
		slideClass: 'zenlightbox-slide',
		containerModifierClass: 'zenlightbox-engine-',
		slideActiveClass: 'zenlightbox-engine-active',
		slideBlankClass: 'zenlightbox-engine-blank',
		slideFullyVisibleClass: 'zenlightbox-engine-fully-visible',
		slideNextClass: 'zenlightbox-engine-next',
		slidePrevClass: 'zenlightbox-engine-prev',
		slideVisibleClass: 'zenlightbox-engine-visible',
		lazyPreloaderClass: 'zenlightbox-engine-preloader',
		noSwipingClass: 'zenlightbox-no-drag',
		zoom: {
			enabled: true,
			maxRatio: MAX_RATIO,
			containerClass: 'zenlightbox-engine-zoom',
			zoomedSlideClass: 'zenlightbox-engine-zoomed',
		},
	},
];

function openPictures() {
	const isStock = state.setup === 'stock';
	byId( 'engine-styles' ).sheet.disabled = ! isStock;
	viewer.showModal();
	const [ stage, options ] = isStock ? buildStock() : buildAdapter();
	let zoomed = 0;
	let last = 1;
	const showScale = ( scale ) => {
		if ( last <= 1 && scale > 1 ) {
			zoomed++;
		}
		last = scale;
		byId( 'info-scale' ).textContent = String( round( scale ) );
		byId( 'info-count' ).textContent = String( zoomed );
	};
	showScale( 1 );
	// The second picture has a neighbour on both sides.
	slider = new window.Swiper( stage, { initialSlide: 1, ...options } );
	slider.on( 'zoomChange', ( _, scale ) => showScale( scale ) );
	if ( isDesk( state.check ) ) {
		stage.addEventListener( 'click', zoomAtPointer );
	}
	watchPage();
	state.isOpen = true;
	save();
}

viewer.addEventListener( 'close', () => {
	window.cancelAnimationFrame( measure );
	slider?.destroy();
	slider = null;
	byId( 'stage-holder' ).replaceChildren();
	state.isOpen = false;
	showMeasured();
	showProgress();
} );

// The desk checks: the library would drive the engine in this way

/** The element that the engine moves, its offset, and how far it may go. */
function mediaOfSlide() {
	const slide = slider.slides[ slider.activeIndex ];
	const media = slide.querySelector( '.zenlightbox-media' );
	const { e: x, f: y } = new window.DOMMatrix(
		window.getComputedStyle( media ).transform
	);
	return { slide, media, x, y };
}

/** Writes the offset past the engine, held inside the bounds of the picture. */
function writeOffset( x, y, duration ) {
	const { slide, media } = mediaOfSlide();
	const image = media.firstElementChild;
	const { scale } = slider.zoom;
	const hold = ( offset, size, room ) => {
		const most = Math.max( ( size * scale - room ) / 2, 0 );
		return Math.min( Math.max( offset, -most ), most );
	};
	const left = hold( x, image.offsetWidth, slide.offsetWidth );
	const top = hold( y, image.offsetHeight, slide.offsetHeight );
	media.style.transitionDuration = `${ duration }ms`;
	media.style.transform = `translate3d(${ left }px, ${ top }px, 0)`;
}

function zoomAtPointer( event ) {
	if ( ! event.altKey ) {
		return;
	}
	event.preventDefault();
	const { slide, x, y } = mediaOfSlide();
	const box = slide.getBoundingClientRect();
	const pointX = event.clientX - box.left - box.width / 2;
	const pointY = event.clientY - box.top - box.height / 2;
	const before = slider.zoom.scale;
	slider.zoom.in( 2 );
	const change = slider.zoom.scale / before;
	// 300 ms, as the engine gives the picture: both move together.
	writeOffset(
		pointX - ( pointX - x ) * change,
		pointY - ( pointY - y ) * change,
		300
	);
}

byId( 'desk' ).addEventListener( 'click', ( { target } ) => {
	const { zoom, move } = target.dataset;
	if ( zoom ) {
		slider.zoom.in( Number( zoom ) );
	} else if ( move ) {
		const [ moveX, moveY ] = move.split( ' ' ).map( Number );
		const { x, y } = mediaOfSlide();
		writeOffset( x + moveX, y + moveY, 0 );
	}
} );

// Copying: the address of a phone is plain http, where the clipboard is missing

async function copyResult() {
	const field = byId( 'result' );
	field.value = resultText();
	let isCopied = false;
	try {
		await window.navigator.clipboard.writeText( field.value );
		isCopied = true;
	} catch {
		field.focus();
		field.setSelectionRange( 0, field.value.length );
		try {
			isCopied = document.execCommand( 'copy' );
		} catch {
			// Then the person copies the selected text.
		}
	}
	byId( 'copied' ).textContent = isCopied
		? 'Copied.'
		: 'Not copied. The text is selected: press and hold it, then choose Copy.';
}

// Start

restore();
if ( state.reloads ) {
	byId( 'reload-note' ).hidden = false;
	byId(
		'reload-note'
	).textContent = `The page was loaded again while the pictures were open (${ state.reloads } times so far). If you did not do it yourself, G6 does not work.`;
}
for ( const id of [ 'device', 'system', 'browser', 'tester' ] ) {
	byId( id ).value = state[ id ];
	byId( id ).addEventListener( 'input', ( { target } ) => {
		state[ id ] = target.value;
		showProgress();
	} );
}
for ( const button of document.querySelectorAll( '[data-setup]' ) ) {
	button.addEventListener( 'click', () => {
		state.setup = button.dataset.setup;
		if ( state.setup === 'stock' && isDesk( state.check ) ) {
			state.check = 0;
		}
		show();
	} );
}
for ( const check of CHECKS.keys() ) {
	const button = element( 'button', { type: 'button' } );
	button.addEventListener( 'click', () => goTo( check ) );
	byId( 'jumps' ).append( button );
}
byId( 'remark' ).addEventListener( 'input', ( { target } ) => {
	answerOf( state.setup, state.check ).remark = target.value;
	showProgress();
} );
byId( 'open' ).addEventListener( 'click', openPictures );
byId( 'close' ).addEventListener( 'click', () => viewer.close() );
byId( 'back' ).addEventListener( 'click', () => goTo( state.check - 1 ) );
byId( 'next' ).addEventListener( 'click', () => nextStep().run() );
byId( 'copy' ).addEventListener( 'click', copyResult );
byId( 'clear' ).addEventListener( 'click', () => {
	if ( window.confirm( 'Delete all answers in this browser?' ) ) {
		try {
			window.localStorage.removeItem( KEY );
		} catch {
			// Nothing was kept.
		}
		window.location.reload();
	}
} );
show();
