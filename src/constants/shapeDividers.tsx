import { __ } from '@wordpress/i18n';
import {
	SHAPE_DIVIDER_PATHS,
	invertedDividerPath,
} from '@Carousel/shapeDividerPaths';

export const SHAPE_DIVIDER_OPTIONS = [
	{ label: __( 'Wave', 'gslider-blocks' ), value: 'wave-1' },
	{ label: __( 'Double Wave', 'gslider-blocks' ), value: 'wave-2' },
	{ label: __( 'Curve', 'gslider-blocks' ), value: 'curve' },
	{
		label: __( 'Curve Asymmetric', 'gslider-blocks' ),
		value: 'curve-asymmetric',
	},
	{ label: __( 'Tilt', 'gslider-blocks' ), value: 'tilt' },
	{ label: __( 'Triangle', 'gslider-blocks' ), value: 'triangle' },
	{ label: __( 'Arrow', 'gslider-blocks' ), value: 'arrow' },
	{ label: __( 'Mountains', 'gslider-blocks' ), value: 'mountains' },
	{ label: __( 'Zigzag', 'gslider-blocks' ), value: 'zigzag' },
	{ label: __( 'Scallops', 'gslider-blocks' ), value: 'scallops' },
];

export const SHAPE_DIVIDER_POSITION = [
	{ label: __( 'Top', 'gslider-blocks' ), value: 'top' },
	{ label: __( 'Bottom', 'gslider-blocks' ), value: 'bottom' },
];

// Per unit limits, so a % or vh height can't grow past the slider.
export const SHAPE_DIVIDER_HEIGHT_BOUNDS = {
	px: { min: 10, max: 500, step: 1 },
	'%': { min: 1, max: 100, step: 1 },
	vh: { min: 1, max: 100, step: 1 },
	vw: { min: 1, max: 100, step: 1 },
	em: { min: 1, max: 30, step: 0.5 },
	rem: { min: 1, max: 30, step: 0.5 },
};

export const SHAPE_DIVIDER_HEIGHT_FALLBACK = {
	px: '50',
	'%': '10',
	vh: '10',
	vw: '10',
	em: '3',
	rem: '3',
};

// Shared by edit.js and save.js. Unknown shape renders nothing.
export const renderShapeDivider = ( position: string, shape: string ) =>
	SHAPE_DIVIDER_PATHS[ shape ] ? (
		<div
			key={ position }
			className={ `gslider-shape-divider gslider-shape-divider-${ position }` }
			aria-hidden="true"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 1000 100"
				preserveAspectRatio="none"
				focusable="false"
			>
				<path
					className="gslider-shape-divider-fill"
					d={ SHAPE_DIVIDER_PATHS[ shape ] }
				/>
				{ /* Invert needs the opposite area, so the fill still touches the slider edge after the flip. */ }
				<path
					className="gslider-shape-divider-fill-invert"
					fillRule="evenodd"
					d={ invertedDividerPath( SHAPE_DIVIDER_PATHS[ shape ] ) }
				/>
			</svg>
		</div>
	) : null;
