<?php
/**
 * Main plugin bootstrap file for GSlider Blocks.
 *
 * Initializes all plugin services including assets, blocks,
 * fonts, styles, SVG support (allowed in wp-admin, validated everywhere),
 * and text domain loading.
 *
 * @package GSlider
 * @since   1.0.0
 */

namespace GSlider;

use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;
use GSlider\Classes\StyleGenerator;
use GSlider\Assets\FrontendAssets;
use GSlider\Assets\AdminAssets;
use GSlider\Classes\RegistrationBlocks;
use GSlider\Classes\RegistrationCategory;
use GSlider\Classes\RegistrationPatterns;
use GSlider\Classes\FontLoader;
use GSlider\Classes\SupportSVG;
use GSlider\Utils\Utils;
use GSlider\RestApi\BlocksController;
use GSlider\RestApi\QueryManager;
use GSlider\Admin\Dashboard;
use GSlider\Admin\DashboardController;
use GSlider\Admin\SvgUploadScanner;
use GSlider\Blocks\BeforeAfter\ComparisonStyles;
use GSlider\Blocks\ImageSlider\ArrowIcons;
use GSlider\Blocks\ImageSlider\FilteredStyle;
use GSlider\Blocks\ImageSlider\SlideImages;
use GSlider\Blocks\ImageSlider\RuntimePlayPause;
use GSlider\Blocks\ImageSlider\SliderLabels;
use GSlider\Blocks\ImageSlider\SliderStyles;
use GSlider\Blocks\Testimonial\RatingLabel;
use GSlider\Blocks\ProductCarousel\ProductQuickView;
use GSlider\Blocks\ProductCarousel\RecentlyViewed;
use GSlider\Carousel\PictureMarkup;
use GSlider\Query\ProductQueryCache;
use GSlider\Blocks\ProductCarousel\ProductCardsRoute;
use GSlider\Blocks\ProductCarousel\ProductSliderPreview;
use GSlider\Blocks\ProductCarousel\ProductRestQuery;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( Plugin::class, false ) ) {

	/**
	 * Main plugin class for GSlider Blocks.
	 *
	 * Acts as the central bootstrap, initializing all plugin
	 * components on the plugins_loaded hook.
	 *
	 * @since 1.0.0
	 */
	class Plugin {

		use SingletonTrait;

		/**
		 * Core service classes implementing Registrable.
		 *
		 * @since 1.1.9
		 *
		 * @var array<class-string<Registrable>>
		 */
		private $services = [
			StyleGenerator::class,
			FrontendAssets::class,
			AdminAssets::class,
			RegistrationBlocks::class,
			RegistrationCategory::class,
			RegistrationPatterns::class,
			FontLoader::class,
			Utils::class,
			BlocksController::class,
			QueryManager::class,
			Dashboard::class,
			DashboardController::class,
			SvgUploadScanner::class,
			ComparisonStyles::class,
			ArrowIcons::class,
			FilteredStyle::class,
			RuntimePlayPause::class,
			SliderLabels::class,
			SliderStyles::class,
			RatingLabel::class,
			SlideImages::class,
			PictureMarkup::class,
			ProductQuickView::class,
			RecentlyViewed::class,
			ProductQueryCache::class,
			ProductCardsRoute::class,
			ProductSliderPreview::class,
			ProductRestQuery::class,
		];

		/**
		 * Sets up core plugin hooks.
		 *
		 * Registers the plugins_loaded action for component initialization.
		 * Translation loading is handled automatically by WordPress for
		 * plugins hosted on WordPress.org (since WordPress 4.6).
		 *
		 * @since 1.0.0
		 */
		private function __construct() {
			add_action( 'plugins_loaded', [ $this, 'plugins_loaded' ] );
		}

		/**
		 * Initializes all plugin components.
		 *
		 * Registers style generation, frontend and admin assets,
		 * block registration, block categories, font loading,
		 * analytics tracking, and SVG support (admin only).
		 *
		 * @since 1.0.0
		 *
		 * @return void
		 */
		public function plugins_loaded() {
			foreach ( $this->services as $service_class ) {
				$service_class::getInstance()->register();
			}

			// This plugin allows SVG uploads in wp-admin only. Outside it (REST
			// API, front end, sideloads) another plugin or the theme may allow
			// SVG, so the validation prefilters run in every context while the
			// MIME allowance stays admin-only. Sites that want another plugin
			// to own SVG entirely can turn this off with the
			// gslider_svg_upload_enabled filter.
			if ( is_admin() ) {
				SupportSVG::getInstance()->register();
			} else {
				SupportSVG::getInstance()->registerUploadValidation();
			}
		}

	}

}

Plugin::getInstance();
