import type {
	ModuleApi,
	ProvidedMethod,
	ZenLightboxModule,
} from '../core/module.js';
import type { Point } from '../engines/engine.js';
import { createZoomController } from '../zoom/controller.js';
import { filePixelWidth, itemMaxRatio } from '../zoom/math.js';

/** The image that can be zoomed now. */
interface Attached {
	readonly index: number;
	readonly holder: HTMLElement;
	readonly image: HTMLImageElement;
	readonly width: number;
	readonly height: number;
}

function setup( api: ModuleApi ) {
	const { lightbox, engine, options, signal } = api;
	const controller = engine.createZoom?.() ?? createZoomController();
	let attached: Attached | null = null;
	let ratio = 1;
	/** Tells a method whether its call has changed something. */
	let changes = 0;

	const observer =
		typeof ResizeObserver === 'function'
			? new ResizeObserver( () => {
					// It also tells the size that an element starts with.
					if (
						attached &&
						( attached.holder.clientWidth !== attached.width ||
							attached.holder.clientHeight !== attached.height )
					) {
						renew();
					}
			  } )
			: null;

	/** The current item, when it is an image that is there. */
	function findImage() {
		const { index } = lightbox;
		const slide = api.getSlide( index );
		const image = slide?.media?.querySelector( 'img' );
		return slide?.item.type === 'image' &&
			image &&
			slide.holder.classList.contains( 'is-loaded' )
			? { index, holder: slide.holder, media: slide.media!, image }
			: null;
	}

	function leave() {
		if ( attached ) {
			observer?.unobserve( attached.holder );
			controller.detach();
			attached = null;
		}
	}

	/** Goes to the image that is shown now, if it is another one. */
	function follow() {
		const found = findImage();
		if (
			found?.image === attached?.image &&
			found?.holder === attached?.holder
		) {
			return;
		}
		leave();
		if ( ! found ) {
			return;
		}
		const { index, holder, media, image } = found;
		const { clientWidth: width, clientHeight: height } = holder;
		attached = { index, holder, image, width, height };
		controller.attach( holder, media, {
			step: options.zoomStep as number,
			maxRatio: itemMaxRatio(
				options.zoomMax as number,
				filePixelWidth( image ),
				parseFloat( getComputedStyle( media ).width ),
				window.devicePixelRatio
			),
		} );
		observer?.observe( holder );
	}

	/** Back to the fitted image, with a limit from the sizes of now. */
	function renew() {
		leave();
		follow();
	}

	controller.on( 'change', ( state ) => {
		changes++;
		const previousRatio = ratio;
		ratio = state.ratio;
		if ( ratio === previousRatio ) {
			return;
		}
		const isZoomed = ratio > 1;
		if ( isZoomed !== previousRatio > 1 ) {
			api.setState( 'zoomed', isZoomed );
			// The track of a single item never follows a drag.
			if ( isZoomed || lightbox.items.length > 1 ) {
				engine.setDragEnabled( ! isZoomed );
			}
		}
		const { index } = attached ?? lightbox;
		api.emit( 'zoom', { index, ratio, previousRatio } );
	} );

	/** Gives a method to the lightbox. It returns whether something changed. */
	function provide(
		method: ProvidedMethod,
		act: ( ...args: never[] ) => void
	) {
		api.provide( method, ( ...args ) => {
			follow();
			const before = changes;
			act( ...args );
			return changes !== before;
		} );
	}
	provide( 'zoomIn', () => controller.in() );
	provide( 'zoomOut', () => controller.out() );
	provide( 'zoomReset', () => controller.reset() );
	provide( 'zoomTo', ( to: number, point?: Point ) =>
		controller.zoomTo( to, point )
	);

	api.on( 'load', follow );
	api.on( 'change', renew );
	// After a new list the same image may be in another slide.
	api.on( 'settle', follow );
	// The browser may take another file of the `srcset` after a resize.
	api.elements.stage.addEventListener(
		'load',
		( { target } ) => {
			if ( target === attached?.image && ratio === 1 ) {
				renew();
			}
		},
		{ capture: true, signal }
	);

	return () => {
		leave();
		observer?.disconnect();
		controller.destroy();
	};
}

/** Zoom of image items, up to where the file has no more detail. */
export const zoom: ZenLightboxModule = Object.freeze( {
	name: 'zoom',
	options: Object.freeze( {
		zoom: { type: 'boolean', default: true },
		zoomStep: { type: 'number', min: 0.1, max: 2, default: 0.5 },
		zoomMax: { type: 'number', min: 1, max: 8, default: 4 },
	} as const ),
	setup,
} );
