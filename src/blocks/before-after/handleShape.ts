/** Every shape but the default one, which has no class of its own. */
const SHAPES = [ 'pill', 'bar', 'arrows', 'none' ];

/**
 * The shape of the handle, as BeforeAfterRenderer::handle_shape() has it.
 *
 * @param shape Stored shape.
 * @return The shape, `circle` for an unknown one.
 */
export const handleShape = ( shape: unknown ) =>
	SHAPES.find( ( name ) => name === shape ) ?? 'circle';

/**
 * Whether a shape has room for an icon.
 *
 * @param shape Stored shape.
 * @return False for a bar and for no handle.
 */
export const hasHandleIcon = ( shape: unknown ) =>
	! [ 'bar', 'none' ].includes( handleShape( shape ) );
