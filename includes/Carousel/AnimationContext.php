<?php
/**
 * Carousel animation context: the entrance, stagger, hover and tilt settings
 * of the shared animation control, read once for the wrapper and the cards.
 *
 * @package GSlider
 * @since 1.2.4
 */

namespace GSlider\Carousel;

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

if ( ! class_exists( '\GSlider\Carousel\AnimationContext', false ) ) {

    /**
     * Reads the attributes of `@Components/animation-control` into the keys
     * WrapperBuilder prints (`data-animation-settings`, `data-stagger-*`,
     * `data-tilt-*` and the `gslider-card-hover-*` class) and the card classes
     * the shared front-end script reads (`gslider-has-entrance-anim`,
     * `gslider-has-tilt`). The keys and defaults match Post Carousel's.
     */
    final class AnimationContext {

        /** Card hover animations of the control. */
        public const HOVER_ANIMATIONS = array( 'lift', 'zoom', 'lift-zoom', 'pop', 'shadow-depth', 'border-glow' );

        /**
         * Animation context of a block.
         *
         * @param array $attributes Block attributes.
         * @return array<string, mixed>
         */
        public static function build( array $attributes ): array {
            $entrance = isset( $attributes['cardEntranceAnimation'] ) && is_string( $attributes['cardEntranceAnimation'] )
                ? sanitize_html_class( $attributes['cardEntranceAnimation'] )
                : '';
            $entrance = '' !== $entrance ? $entrance : 'none';
            $hover    = isset( $attributes['cardHoverAnimation'] ) && in_array( $attributes['cardHoverAnimation'], self::HOVER_ANIMATIONS, true )
                ? $attributes['cardHoverAnimation']
                : 'none';

            return array(
                'card_entrance_animation' => $entrance,
                'has_entrance_animation'  => 'none' !== $entrance,
                'animation_duration'      => AttributeSanitizer::get_responsive_int( $attributes['cardEntranceAnimationDuration'] ?? null, array( 'Desktop' => 600, 'Tablet' => 600, 'Mobile' => 600 ) ),
                'animation_delay'         => AttributeSanitizer::get_responsive_int( $attributes['cardEntranceAnimationDelay'] ?? null, array( 'Desktop' => 0, 'Tablet' => 0, 'Mobile' => 0 ) ),
                'animation_offset'        => AttributeSanitizer::get_responsive_int( $attributes['cardEntranceAnimationOffset'] ?? null, array( 'Desktop' => 15, 'Tablet' => 15, 'Mobile' => 15 ) ),
                'animation_easing'        => isset( $attributes['cardEntranceAnimationEasing'] ) && in_array( $attributes['cardEntranceAnimationEasing'], array( 'ease-out', 'ease', 'ease-in', 'ease-in-out', 'linear' ), true ) ? $attributes['cardEntranceAnimationEasing'] : 'ease-out',
                'enable_stagger'          => ! empty( $attributes['enableStaggerAnimation'] ),
                'stagger_delay'           => AttributeSanitizer::get_responsive_int( $attributes['cardStaggerDelay'] ?? null, array( 'Desktop' => 100, 'Tablet' => 100, 'Mobile' => 100 ) ),
                'card_hover_animation'    => $hover,
                'enable_tilt'             => ! empty( $attributes['enableCardTilt'] ),
                'tilt_max_angle'          => AttributeSanitizer::get_responsive_int( $attributes['cardTiltMaxAngle'] ?? null, array( 'Desktop' => 12, 'Tablet' => 12, 'Mobile' => 12 ) ),
                'tilt_perspective'        => AttributeSanitizer::get_responsive_int( $attributes['cardTiltPerspective'] ?? null, array( 'Desktop' => 800, 'Tablet' => 800, 'Mobile' => 800 ) ),
                'tilt_scale'              => AttributeSanitizer::get_responsive_float( $attributes['cardTiltHoverScale'] ?? null, array( 'Desktop' => 1.02, 'Tablet' => 1.02, 'Mobile' => 1.02 ) ),
                'tilt_speed'              => AttributeSanitizer::get_responsive_int( $attributes['cardTiltTransitionSpeed'] ?? null, array( 'Desktop' => 400, 'Tablet' => 400, 'Mobile' => 400 ) ),
            );
        }

        /**
         * Classes of one card for the front-end scripts.
         *
         * The entrance animation is only named (`gslider-entrance-{name}`):
         * the block's script starts it when the card enters the viewport. So
         * without JavaScript, and for crawlers, every card is simply there.
         *
         * @param array $context Animation context from build().
         * @return string[]
         */
        public static function card_classes( array $context ): array {
            $classes = array();
            if ( ! empty( $context['has_entrance_animation'] ) ) {
                $classes[] = 'gslider-has-entrance-anim';
                $classes[] = 'gslider-entrance-' . (string) $context['card_entrance_animation'];
            }
            if ( ! empty( $context['enable_tilt'] ) ) {
                $classes[] = 'gslider-has-tilt';
            }
            return $classes;
        }
    }
}
