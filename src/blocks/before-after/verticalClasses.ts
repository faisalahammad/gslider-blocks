/* eslint-disable import/no-unresolved */
import { resolveByDevice } from '@Carousel/styling/mediaFrame';
import type { Responsive } from '@Utils/types';

// Anything that is not a text counts as empty.
const toText = ( value: unknown ) => ( typeof value === 'string' ? value : '' );

/**
 * The classes of the devices whose divider goes up and down. Left/right, and
 * any value that is not known, has none. BeforeAfterRenderer::vertical_classes()
 * decides the same.
 *
 * @param orientation The attribute: `horizontal` or `vertical` per device. An
 *                    empty tablet or phone value follows the larger device.
 * @return Class names.
 */
const verticalClasses = ( orientation?: Partial< Responsive< string > > ) => {
	const { Desktop, Tablet, Mobile } = resolveByDevice( {
		Desktop: toText( orientation?.Desktop ),
		Tablet: toText( orientation?.Tablet ),
		Mobile: toText( orientation?.Mobile ),
	} );
	return [
		Desktop === 'vertical' && 'is-vertical-desktop',
		Tablet === 'vertical' && 'is-vertical-tablet',
		Mobile === 'vertical' && 'is-vertical-mobile',
	].filter( ( name ) => name !== false );
};

export default verticalClasses;
