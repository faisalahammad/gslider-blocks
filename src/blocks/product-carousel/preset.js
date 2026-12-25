import presetStudio, { studioStyles } from './presets/presetStudio';
import presetRunway, { runwayStyles } from './presets/presetRunway';
import presetLookbook, { lookbookStyles } from './presets/presetLookbook';
import presetBigSale, { bigSaleStyles } from './presets/presetBigSale';
import presetSpec, { specStyles } from './presets/presetSpec';
import presetMarket, { marketStyles } from './presets/presetMarket';
import presetNoir, { noirStyles } from './presets/presetNoir';
import presetCandy, { candyStyles } from './presets/presetCandy';
import presetLaunch, { launchStyles } from './presets/presetLaunch';
import presetStage, { stageStyles } from './presets/presetStage';
import presetMosaic, { mosaicStyles } from './presets/presetMosaic';
import presetJournal, { journalStyles } from './presets/presetJournal';
import presetTicker, { tickerStyles } from './presets/presetTicker';

/** Preset a new block starts with. */
export const DEFAULT_PRESET = 'studio';

/**
 * Product Carousel Block — Preset Styles Data Object
 *
 * Maps preset slugs to their attribute values (read by the MCP schema
 * extraction and its key-set check). Slugs never change.
 */
export const presetStyles = {
	studio: studioStyles,
	runway: runwayStyles,
	lookbook: lookbookStyles,
	'big-sale': bigSaleStyles,
	spec: specStyles,
	market: marketStyles,
	noir: noirStyles,
	candy: candyStyles,
	launch: launchStyles,
	stage: stageStyles,
	mosaic: mosaicStyles,
	journal: journalStyles,
	ticker: tickerStyles,
};

/**
 * Product Carousel Block Presets, in the order the picker shows them. The
 * default comes first.
 */
export const PRODUCT_CAROUSEL_PRESETS = [
	presetStudio,
	presetRunway,
	presetLookbook,
	presetBigSale,
	presetSpec,
	presetMarket,
	presetNoir,
	presetCandy,
	presetLaunch,
	presetStage,
	presetMosaic,
	presetJournal,
	presetTicker,
];
