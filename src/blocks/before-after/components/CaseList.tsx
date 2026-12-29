import type { ReactNode } from 'react';

/**
 * The list of several cases, as BeforeAfterRenderer::render() prints it.
 *
 * @param props          Component properties.
 * @param props.children The cases.
 * @return The list.
 */
const CaseList = ( { children }: { children: ReactNode } ) => (
	<div className="gslider-before-after-cases" role="list">
		{ children }
	</div>
);

export default CaseList;
