import type { AttributeValue } from '@Utils/types';
import type cursorFollowerAttributes from './attributes/cursorFollowerAttributes';

/** `null` once an image is removed. */
export interface CursorFollowerImages {
	cursorFollowerLeftImageUrl: string | null;
	cursorFollowerLeftImageAlt: string | null;
	cursorFollowerLeftImageID: string | number | null;
	cursorFollowerRightImageUrl: string | null;
	cursorFollowerRightImageAlt: string | null;
	cursorFollowerRightImageID: string | number | null;
}

export type CursorFollowerAttributes = {
	[ Name in keyof typeof cursorFollowerAttributes ]: Name extends keyof CursorFollowerImages
		? CursorFollowerImages[ Name ]
		: AttributeValue< ( typeof cursorFollowerAttributes )[ Name ] >;
};
