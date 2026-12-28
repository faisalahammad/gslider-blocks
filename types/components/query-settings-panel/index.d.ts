import type { ReactElement } from 'react';
import type { AttributeValue, Device } from '@Utils/types';
import type { queryAttributes } from './query-attributes';

type QueryAttributes = {
	[ Name in keyof typeof queryAttributes ]: AttributeValue<
		( typeof queryAttributes )[ Name ]
	>;
};

/** What the panel reads and saves. */
type PanelAttributes = Omit< QueryAttributes, 'includePosts' > & {
	/** The panel has a default for these three. */
	includePosts?: string;
	useRelatedPostsQuery?: boolean;
	/** `category`, `post_tag` or `both`. */
	relatedPostsTaxonomy?: string;
};

interface QuerySettingsPanelProps {
	attributes: PanelAttributes;
	setAttributes: ( attributes: Partial< PanelAttributes > ) => void;
	/** The parts are shown unless they are switched off. */
	showMetaQuery?: boolean;
	showDateRange?: boolean;
	showStickyPosts?: boolean;
	showSearchQuery?: boolean;
	showExcludePosts?: boolean;
	showExcludeCurrentPost?: boolean;
	showOffset?: boolean;
	showIncludePosts?: boolean;
	/** Only this one is hidden without a value. */
	showRelatedPostsQuery?: boolean;
	/** The most posts per page the author can choose. 100 without a value. */
	maxPosts?: number;
	panelTitle?: string;
	/** Only read without `opened`. */
	initialOpen?: boolean;
	opened?: boolean;
	onToggle?: ( isOpen: boolean ) => void;
	deviceType?: Device;
}

export default function QuerySettingsPanel(
	props: QuerySettingsPanelProps
): ReactElement;
