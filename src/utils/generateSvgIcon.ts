/* eslint-disable import/no-unresolved */
import {
	renderToString,
	isValidElement,
	cloneElement,
} from '@wordpress/element';
import type { SVGProps } from 'react';
import renderSVG from '@Components/icon-picker/components/icon-picker/controls/renderIcon';

const generateSvgIcon = ( iconName?: string ) => {
	if ( ! iconName ) {
		return '';
	}

	const el = renderSVG( iconName );
	if ( ! el || ! isValidElement< SVGProps< SVGSVGElement > >( el ) ) {
		return '';
	}

	const merged = cloneElement( el, {
		xmlns: 'http://www.w3.org/2000/svg',
		'aria-hidden': 'true',
		focusable: 'false',
	} );

	return renderToString( merged );
};

export default generateSvgIcon;
