<?php
/**
 * Utility services for GSlider Blocks.
 *
 * Removes what the retired usage-tracking client left on a site.
 *
 * @package GSlider\Utils
 * @since   1.0.0
 */

namespace GSlider\Utils;

use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( Utils::class, false ) ) {

    /**
     * Provides utility services for the GSlider plugin.
     *
     * Versions up to 1.2.2 bundled the Appsero client, which stored its
     * opt-in choice in options and scheduled a weekly event to send usage
     * data. The client is gone, so the event would keep firing with nothing
     * attached; this class clears the event and the options once.
     *
     * @since 1.0.0
     */
    class Utils implements Registrable {

        use SingletonTrait;

        /**
         * Weekly event the tracking client scheduled.
         *
         * @since 1.2.3
         */
        public const LEGACY_TRACKING_EVENT = 'gslider-blocks_tracker_send_event';

        /**
         * Options the tracking client stored.
         *
         * @since 1.2.3
         */
        public const LEGACY_TRACKING_OPTIONS = array(
            'gslider-blocks_allow_tracking',
            'gslider-blocks_tracking_notice',
            'gslider-blocks_tracking_last_send',
            'gslider-blocks_tracking_skipped',
        );

        /**
         * Registers utility hooks and services.
         *
         * @since 1.0.0
         *
         * @return void
         */
        public function register(): void {
            add_action( 'admin_init', array( $this, 'remove_legacy_tracking' ) );
        }

        /**
         * Clears the event and the options of the retired tracking client.
         *
         * Runs on admin requests and does nothing once the event and the
         * opt-in option are gone.
         *
         * @since 1.2.3
         *
         * @return void
         */
        public function remove_legacy_tracking(): void {
            $has_event  = false !== wp_next_scheduled( self::LEGACY_TRACKING_EVENT );
            $has_option = false !== get_option( self::LEGACY_TRACKING_OPTIONS[0], false );
            if ( ! $has_event && ! $has_option ) {
                return;
            }

            wp_clear_scheduled_hook( self::LEGACY_TRACKING_EVENT );
            foreach ( self::LEGACY_TRACKING_OPTIONS as $option ) {
                delete_option( $option );
            }
        }
    }
}
