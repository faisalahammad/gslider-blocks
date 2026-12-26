/**
 * The pause button of a background video stays clear of a shape divider.
 */
import attributes from '../attributes';
import generateBaseSliderStyle from '../styling';

const DEFAULTS = Object.fromEntries(
	Object.entries( attributes ).map( ( [ name, value ] ) => [
		name,
		value.default,
	] )
);

const style = ( settings ) =>
	generateBaseSliderStyle( {
		...DEFAULTS,
		blockId: 'gslider-test',
		sliderItems: [
			{
				...DEFAULTS.sliderItems[ 0 ],
				backgroundType: 'video',
				videoUrl: 'https://example.org/a.mp4',
			},
		],
		enableTopDivider: { Desktop: true, Tablet: true, Mobile: false },
		...settings,
	} );

it( 'moves the button below a top divider in front', () => {
	const css = style( {
		topDividerHeight: { Desktop: '80', Tablet: '', Mobile: '' },
	} );
	expect( css ).toContain(
		'.gslider-video-toggle { top: min(80px + 1rem, 100% - 3.5rem); }'
	);
	expect( css ).toContain( '.gslider-video-toggle { top: 1rem; }' );
} );

it( 'leaves it alone without a video or with a divider behind', () => {
	expect( style( { sliderItems: [] } ) ).not.toContain(
		'gslider-video-toggle'
	);
	expect( style( { topDividerLayer: 'behind' } ) ).not.toContain(
		'gslider-video-toggle'
	);
} );
