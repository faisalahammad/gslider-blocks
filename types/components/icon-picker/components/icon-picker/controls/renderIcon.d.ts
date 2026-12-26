import type { ReactElement, SVGProps } from 'react';

/** An element, or the markup of a custom icon. Nothing while the library loads. */
export default function renderSVG(
	svg: string,
	setAttributes?: unknown,
	extraProps?: SVGProps< SVGSVGElement >
): ReactElement | string | null | undefined;
