import type { BeforeAfterAttributes, Device, Responsive } from './types';

/** Columns without a number of the author, as in the stylesheet. */
const DEFAULT_COLUMNS = { Desktop: 3, Tablet: 2, Mobile: 1 };

const MAX_COLUMNS = 6;

type Stored = Partial< Responsive< string | number > >;

/**
 * Whether several cases stand in a grid.
 *
 * @param attributes                  Block attributes.
 * @param attributes.collectionLayout Stored layout; an unknown one is a stack.
 */
export const isGrid = ( {
	collectionLayout,
}: Partial< Pick< BeforeAfterAttributes, 'collectionLayout' > > ) =>
	collectionLayout === 'grid';

/** Above this the dots of a row would not fit on a phone. */
const MAX_ROW_DOTS = 8;

/**
 * Whether the grid is a row that scrolls sideways where the block is narrow.
 *
 * @param attributes Block attributes.
 * @param count      How many cases the block shows.
 */
export const isGridRow = (
	attributes: Partial<
		Pick< BeforeAfterAttributes, 'collectionLayout' | 'gridPhoneRow' >
	>,
	count: number
) => count > 1 && isGrid( attributes ) && attributes.gridPhoneRow === true;

/**
 * Whether the row has a dot for each case.
 *
 * @param attributes Block attributes.
 * @param count      How many cases the page prints.
 */
export const hasRowDots = (
	attributes: Parameters< typeof isGridRow >[ 0 ],
	count: number
) => isGridRow( attributes, count ) && count <= MAX_ROW_DOTS;

/**
 * The number an author set for one device.
 *
 * @param value Stored value. The range control writes a text.
 * @return From 1 to 6, or 0 without one.
 */
const ownColumns = ( value: unknown ) => {
	const isSet =
		typeof value === 'number' ||
		( typeof value === 'string' && value.trim() !== '' );
	const count = isSet ? Math.trunc( Number( value ) ) : NaN;
	return Number.isFinite( count )
		? Math.min( MAX_COLUMNS, Math.max( 1, count ) )
		: 0;
};

/**
 * How many cases stand beside each other on each device, as
 * BeforeAfterRenderer::grid_columns() decides it. A device without a number
 * never has more than the next larger one.
 *
 * @param stored The attribute `gridColumns`.
 * @return From 1 to 6.
 */
export const gridColumns = ( stored?: Stored | null ) => {
	const desktop = ownColumns( stored?.Desktop ) || DEFAULT_COLUMNS.Desktop;
	const tablet =
		ownColumns( stored?.Tablet ) ||
		Math.min( desktop, DEFAULT_COLUMNS.Tablet );
	const mobile =
		ownColumns( stored?.Mobile ) ||
		Math.min( tablet, DEFAULT_COLUMNS.Mobile );
	return { Desktop: desktop, Tablet: tablet, Mobile: mobile };
};

/**
 * The columns the style of the block needs for one device. The rule of a larger
 * device also counts on a smaller one, which then needs a number too.
 *
 * @param stored The attribute `gridColumns`.
 * @param device `Desktop`, `Tablet` or `Mobile`.
 * @return The number, or nothing where the stylesheet has the right one.
 */
export const savedColumns = (
	stored: Stored | null | undefined,
	device: Device
) => {
	const devices: Device[] = [ 'Desktop', 'Tablet', 'Mobile' ];
	return devices
		.slice( 0, devices.indexOf( device ) + 1 )
		.some( ( name ) => ownColumns( stored?.[ name ] ) )
		? gridColumns( stored )[ device ]
		: '';
};
