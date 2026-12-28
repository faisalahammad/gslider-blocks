/**
 * Runs an accessibility rule engine on the open dialog. A pass is no claim of
 * conformance: it covers what a machine can decide from the page as it stands.
 */
import { AxeBuilder } from '@axe-core/playwright';
import type { Page } from '@playwright/test';
import { expect, test } from './base.js';

const TAGS = [
	'wcag2a',
	'wcag2aa',
	'wcag21a',
	'wcag21aa',
	'wcag22aa',
	'best-practice',
];

/**
 * The rules that these tags switch on, read from version 4.14.1. Some are off
 * without the tags, `target-size` among them. `bypass` is for whole pages and
 * does not run here.
 */
export const RULES = `accesskeys area-alt aria-allowed-attr aria-allowed-role
	aria-braille-equivalent aria-command-name aria-conditional-attr
	aria-deprecated-role aria-dialog-name aria-hidden-body aria-hidden-focus
	aria-input-field-name aria-meter-name aria-progressbar-name
	aria-prohibited-attr aria-required-attr aria-required-children
	aria-required-parent aria-roledescription aria-roles aria-tab-name aria-text
	aria-toggle-field-name aria-tooltip-name aria-treeitem-name
	aria-valid-attr-value aria-valid-attr audio-caption autocomplete-valid
	avoid-inline-spacing blink button-name bypass color-contrast
	css-orientation-lock definition-list dlitem document-title duplicate-id-aria
	empty-heading empty-table-header focus-order-semantics
	form-field-multiple-labels frame-focusable-content frame-tested
	frame-title-unique frame-title heading-order hidden-content html-has-lang
	html-lang-valid html-xml-lang-mismatch image-alt image-redundant-alt
	input-button-name input-image-alt label-content-name-mismatch
	label-title-only label landmark-banner-is-top-level
	landmark-complementary-is-top-level landmark-contentinfo-is-top-level
	landmark-main-is-top-level landmark-no-duplicate-banner
	landmark-no-duplicate-contentinfo landmark-no-duplicate-main
	landmark-one-main landmark-unique link-in-text-block link-name list listitem
	marquee meta-refresh meta-viewport-large meta-viewport nested-interactive
	no-autoplay-audio object-alt p-as-heading page-has-heading-one
	presentation-role-conflict region role-img-alt scope-attr-valid
	scrollable-region-focusable select-name server-side-image-map skip-link
	summary-name svg-img-alt tabindex table-duplicate-name table-fake-caption
	target-size td-has-header td-headers-attr th-has-data-cells valid-lang
	video-caption`
	.split( /\s+/ )
	.sort();

/** Rules that do not run, each with the reason. */
const SWITCHED_OFF: Readonly< Record< string, string > > = {};

/** Scans the dialog and returns a line for each fault. */
export async function scan( page: Page, state: string ) {
	await expect(
		page.locator( 'dialog.zenlightbox' ),
		`the dialog is there: ${ state }`
	).toBeVisible();
	return scanPart( page, state, '.zenlightbox' );
}

async function scanPart( page: Page, state: string, selector: string ) {
	// Faded controls are almost clear on purpose. The same texts are scanned in
	// every other state.
	const isFaded = await page.locator( '.zenlightbox.is-idle' ).count();
	const off = Object.keys( SWITCHED_OFF );
	const { passes, violations, incomplete } = await new AxeBuilder( { page } )
		.include( selector )
		// The page in a player is the provider's. The frame itself is scanned.
		.options( { iframes: false } )
		.withTags( TAGS )
		.disableRules( isFaded ? [ ...off, 'color-contrast' ] : off )
		// Without it the engine opens a second page to put the frames together.
		.setLegacyMode()
		.analyze();
	expect( passes.length, `rules that passed: ${ state }` ).toBeGreaterThan(
		0
	);
	const lines = ( results: typeof violations ) =>
		results.flatMap( ( { id, help, nodes } ) =>
			nodes.map(
				( { target } ) => `${ id }: ${ help } (${ target.join( ' ' ) })`
			)
		);
	if ( incomplete.length ) {
		// These are no passes: a person has to look.
		await test.info().attach( `needs review: ${ state }`, {
			body: lines( incomplete ).join( '\n' ),
			contentType: 'text/plain',
		} );
	}
	return lines( violations );
}

/** The dialog has no fault that the rules can see. */
export async function scanDialog( page: Page, state: string ) {
	expect( await scan( page, state ), `faults: ${ state }` ).toEqual( [] );
}

/** The page itself has none, while no lightbox is open. */
export async function scanDemo( page: Page, state: string ) {
	await expect( page.locator( 'dialog' ) ).toHaveCount( 0 );
	expect(
		await scanPart( page, state, 'body' ),
		`faults: ${ state }`
	).toEqual( [] );
}

/** The rules that the engine in the page has for the tags. After a scan. */
export const readRules = ( page: Page ) =>
	page.evaluate( ( tags ) => {
		const { axe } = window as unknown as {
			axe: { getRules( tags: string[] ): { ruleId: string }[] };
		};
		return axe
			.getRules( tags )
			.map( ( { ruleId } ) => ruleId )
			.sort();
	}, TAGS );
