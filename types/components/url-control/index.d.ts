import type { ReactElement } from 'react';

interface UrlControlProps {
	label?: string;
	url?: string;
	onChangeUrl: ( value: string ) => void;
	openInNewTab?: boolean;
	onChangeOpenInNewTab: ( value: boolean ) => void;
	nofollow?: boolean;
	onChangeNofollow: ( value: boolean ) => void;
	sponsored?: boolean;
	onChangeSponsored: ( value: boolean ) => void;
}

export default function UrlControl( props: UrlControlProps ): ReactElement;
