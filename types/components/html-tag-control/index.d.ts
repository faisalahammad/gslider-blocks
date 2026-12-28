import type { ReactElement, ReactNode } from 'react';

interface HtmlTagControlProps {
	/** "HTML Tag" without one. */
	label?: string;
	/** The value is the name of the tag. */
	options: { label: ReactNode; value: string }[];
	value?: string;
	onChange: ( value: string ) => void;
}

export default function HtmlTagControl(
	props: HtmlTagControlProps
): ReactElement;
