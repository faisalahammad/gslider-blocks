// All paths use viewBox "0 0 1000 100" and fill from the top edge.
export const SHAPE_DIVIDER_PATHS: Record< string, string > = {
	'wave-1': 'M0,0 V40 C150,90 350,90 500,50 C650,10 850,10 1000,60 V0 Z',
	'wave-2': 'M0,0 V50 Q125,100 250,50 T500,50 T750,50 T1000,50 V0 Z',
	curve: 'M0,0 Q500,200 1000,0 Z',
	'curve-asymmetric': 'M0,0 Q300,200 1000,0 Z',
	tilt: 'M0,0 H1000 L0,100 Z',
	triangle: 'M0,0 H1000 L500,100 Z',
	arrow: 'M0,0 H1000 V40 H530 L500,100 L470,40 H0 Z',
	mountains: 'M0,0 H1000 V60 L850,20 L700,70 L520,10 L350,80 L180,30 L0,70 Z',
	zigzag: 'M0,0 H1000 V30 L950,70 L900,30 L850,70 L800,30 L750,70 L700,30 L650,70 L600,30 L550,70 L500,30 L450,70 L400,30 L350,70 L300,30 L250,70 L200,30 L150,70 L100,30 L50,70 L0,30 Z',
	scallops:
		'M0,0 H1000 V50 A62.5,40 0 0 1 875,50 A62.5,40 0 0 1 750,50 A62.5,40 0 0 1 625,50 A62.5,40 0 0 1 500,50 A62.5,40 0 0 1 375,50 A62.5,40 0 0 1 250,50 A62.5,40 0 0 1 125,50 A62.5,40 0 0 1 0,50 Z',
};

// The area outside the shape, shown when the divider is inverted.
export const invertedDividerPath = ( path: string ) =>
	`M0,0 H1000 V100 H0 Z ${ path }`;

/**
 * Draws the dividers a block saved. The saved element is empty, because
 * WordPress takes inline SVG out of content that a user without
 * `unfiltered_html` saves. An unknown shape draws nothing.
 *
 * @param root Element that holds the slider.
 */
export const fillShapeDividers = ( root: ParentNode ) =>
	root
		.querySelectorAll< HTMLElement >( '.gslider-shape-divider[data-shape]' )
		.forEach( ( divider ) => {
			const shape = divider.dataset.shape ?? '';
			if (
				divider.firstChild ||
				! Object.prototype.hasOwnProperty.call(
					SHAPE_DIVIDER_PATHS,
					shape
				)
			) {
				return;
			}
			const path = SHAPE_DIVIDER_PATHS[ shape ];
			divider.setAttribute( 'aria-hidden', 'true' );
			divider.innerHTML = `<svg viewBox="0 0 1000 100" preserveAspectRatio="none" focusable="false"><path class="gslider-shape-divider-fill" d="${ path }"/><path class="gslider-shape-divider-fill-invert" fill-rule="evenodd" d="${ invertedDividerPath(
				path
			) }"/></svg>`;
		} );
