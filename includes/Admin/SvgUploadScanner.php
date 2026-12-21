<?php
/**
 * Checks SVG files already in the media library.
 *
 * SVG uploads have been validated more strictly since 1.2.3. Files uploaded
 * before that were checked by the older rules, so this lets administrators
 * run the current check on them from the Media Library screen. It only
 * reads files and lists the ones that fail; it never changes or deletes them.
 *
 * @package GSlider\Admin
 * @since   1.2.3
 */

namespace GSlider\Admin;

use GSlider\Classes\SupportSVG;
use GSlider\Interfaces\Registrable;
use GSlider\Traits\SingletonTrait;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! class_exists( SvgUploadScanner::class, false ) ) {

	/**
	 * Runs the SVG upload check on existing attachments and reports the result.
	 *
	 * @since 1.2.3
	 */
	class SvgUploadScanner implements Registrable {

		use SingletonTrait;

		/**
		 * Option that stores the last check result. Not autoloaded.
		 *
		 * @since 1.2.3
		 *
		 * @var string
		 */
		public const OPTION = 'gslider_svg_upload_check';

		/**
		 * admin-post action and nonce action for running the check.
		 *
		 * @since 1.2.3
		 *
		 * @var string
		 */
		public const ACTION = 'gslider_check_svg_uploads';

		/**
		 * admin-post action and nonce action for dismissing the result notice.
		 *
		 * @since 1.2.3
		 *
		 * @var string
		 */
		public const DISMISS_ACTION = 'gslider_dismiss_svg_check';

		/**
		 * Option that stores when this check first became available on the site.
		 *
		 * SVG files added after that moment went through the current upload
		 * check, so only older files are a reason to offer the check.
		 *
		 * @since 1.2.3
		 *
		 * @var string
		 */
		public const SINCE_OPTION = 'gslider_svg_check_since';

		/**
		 * Media Library query argument that shows the offer whatever the stored result is.
		 *
		 * @since 1.2.3
		 *
		 * @var string
		 */
		public const QUERY_ARG = 'gslider-svg-check';

		/**
		 * Attachments read per query.
		 *
		 * @since 1.2.3
		 *
		 * @var int
		 */
		private const BATCH_SIZE = 200;

		/**
		 * Most files listed in the notice.
		 *
		 * @since 1.2.3
		 *
		 * @var int
		 */
		private const LIST_LIMIT = 20;

		/**
		 * Registers the Media Library notice and the check handler.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		public function register(): void {
			add_action( 'admin_init', [ $this, 'record_start' ] );
			add_action( 'admin_notices', [ $this, 'render_notice' ] );
			add_action( 'admin_post_' . self::ACTION, [ $this, 'handle_check' ] );
			add_action( 'admin_post_' . self::DISMISS_ACTION, [ $this, 'handle_dismiss' ] );

			if ( defined( 'GSLIDER_FILE' ) ) {
				add_filter( 'plugin_action_links_' . plugin_basename( GSLIDER_FILE ), [ $this, 'add_plugin_link' ] );
			}
		}

		/**
		 * Adds a "Check SVG files" link to the plugin's row on the Plugins screen.
		 *
		 * The offer on the Media Library goes away after it is dismissed or
		 * after a check that finds nothing. This link is the way back to it.
		 *
		 * @since 1.2.3
		 *
		 * @param string[] $links Action links of the plugin row.
		 * @return string[]
		 */
		public function add_plugin_link( $links ) {
			if ( ! is_array( $links ) || ! current_user_can( Dashboard::CAPABILITY ) ) {
				return $links;
			}

			$links[] = '<a href="' . esc_url( add_query_arg( [ self::QUERY_ARG => '1' ], admin_url( 'upload.php' ) ) ) . '">' . esc_html__( 'Check SVG files', 'gslider-blocks' ) . '</a>';
			return $links;
		}

		/**
		 * Stores, once, the time from which SVG uploads are checked by the current rules.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		public function record_start(): void {
			if ( false === get_option( self::SINCE_OPTION ) ) {
				update_option( self::SINCE_OPTION, time() );
			}
		}

		/**
		 * Checks the given attachments with the current SVG upload rules.
		 *
		 * @since 1.2.3
		 *
		 * @param int[] $attachment_ids SVG attachment IDs.
		 * @return array{checked: int, unsafe: int[], unreadable: int[]} Check result.
		 */
		public function check_attachments( array $attachment_ids ): array {
			$result = [
				'checked'    => 0,
				'unsafe'     => [],
				'unreadable' => [],
			];

			$filesystem = $this->get_filesystem();
			$validator  = SupportSVG::getInstance();

			foreach ( $attachment_ids as $attachment_id ) {
				$attachment_id = (int) $attachment_id;
				$path          = get_attached_file( $attachment_id );
				$content       = ( $filesystem && is_string( $path ) && '' !== $path && $filesystem->exists( $path ) )
					? $filesystem->get_contents( $path )
					: false;

				if ( ! is_string( $content ) ) {
					$result['unreadable'][] = $attachment_id;
					continue;
				}

				++$result['checked'];
				if ( ! $validator->isSafeSvgContent( $content ) ) {
					$result['unsafe'][] = $attachment_id;
				}
			}

			return $result;
		}

		/**
		 * Checks every SVG attachment and stores the result.
		 *
		 * @since 1.2.3
		 *
		 * @return array{time: int, checked: int, unsafe: int[], unreadable: int[]} Stored result.
		 */
		public function run_check(): array {
			$result = [
				'time'       => time(),
				'checked'    => 0,
				'unsafe'     => [],
				'unreadable' => [],
			];

			for ( $page = 1; ; $page++ ) {
				$ids = get_posts(
					[
						'post_type'      => 'attachment',
						'post_mime_type' => 'image/svg+xml',
						'post_status'    => 'inherit',
						'fields'         => 'ids',
						'posts_per_page' => self::BATCH_SIZE,
						'paged'          => $page,
						'orderby'        => 'ID',
						'order'          => 'ASC',
						'no_found_rows'  => true,
					]
				);

				if ( empty( $ids ) ) {
					break;
				}

				$batch                 = $this->check_attachments( $ids );
				$result['checked']    += $batch['checked'];
				$result['unsafe']      = array_merge( $result['unsafe'], $batch['unsafe'] );
				$result['unreadable']  = array_merge( $result['unreadable'], $batch['unreadable'] );

				if ( count( $ids ) < self::BATCH_SIZE ) {
					break;
				}
			}

			update_option( self::OPTION, $result, false );
			return $result;
		}

		/**
		 * Handles the "Check SVG files" form on the Media Library screen.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		public function handle_check(): void {
			if ( ! current_user_can( Dashboard::CAPABILITY ) ) {
				wp_die( esc_html__( 'Sorry, you are not allowed to check SVG files.', 'gslider-blocks' ), '', [ 'response' => 403 ] );
			}

			check_admin_referer( self::ACTION );
			$this->run_check();

			wp_safe_redirect( add_query_arg( 'gslider-svg-checked', '1', admin_url( 'upload.php' ) ) );
			exit;
		}

		/**
		 * Dismisses the notice: the offer to check, or the result of a check.
		 *
		 * A stored result is kept. Running the check again stores a new one
		 * and shows its notice.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		public function dismiss(): void {
			$result              = get_option( self::OPTION, null );
			$result              = is_array( $result ) ? $result : [];
			$result['dismissed'] = true;
			update_option( self::OPTION, $result, false );
		}

		/**
		 * Handles the "Dismiss" form of the result notice.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		public function handle_dismiss(): void {
			if ( ! current_user_can( Dashboard::CAPABILITY ) ) {
				wp_die( esc_html__( 'Sorry, you are not allowed to dismiss this notice.', 'gslider-blocks' ), '', [ 'response' => 403 ] );
			}

			check_admin_referer( self::DISMISS_ACTION );
			$this->dismiss();

			wp_safe_redirect( admin_url( 'upload.php' ) );
			exit;
		}

		/**
		 * Shows the check prompt or its result on the Media Library screen.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		public function render_notice(): void {
			if ( ! current_user_can( Dashboard::CAPABILITY ) || ! $this->is_media_library_screen() ) {
				return;
			}

			// Asked for from the Plugins screen: show the offer whatever the stored result is.
			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only flag: it only shows the offer, and the check itself needs a nonce.
			if ( isset( $_GET[ self::QUERY_ARG ] ) ) {
				if ( $this->has_svg_attachments( false ) ) {
					$this->print_prompt();
				} else {
					echo '<div class="notice notice-info is-dismissible"><p>' . esc_html__( 'Your Media Library has no SVG files to check.', 'gslider-blocks' ) . '</p></div>';
				}
				return;
			}

			$result = get_option( self::OPTION, null );

			if ( ! is_array( $result ) ) {
				if ( $this->has_svg_attachments( true ) ) {
					$this->print_prompt();
				}
				return;
			}

			if ( ! empty( $result['dismissed'] ) ) {
				return;
			}

			// Files deleted since the check drop out of the lists.
			$unsafe     = $this->existing_svg_attachments( (array) ( $result['unsafe'] ?? [] ) );
			$unreadable = $this->existing_svg_attachments( (array) ( $result['unreadable'] ?? [] ) );

			if ( ! empty( $unsafe ) ) {
				$this->print_unsafe_list( $unsafe, count( $unreadable ) );
				return;
			}

			// A file that could not be read was not checked, so it is never reported as passing.
			if ( ! empty( $unreadable ) ) {
				$this->print_unreadable_notice( count( $unreadable ) );
				return;
			}

			$checked = (int) ( $result['checked'] ?? 0 );

			// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- Read-only flag set by our own redirect after a nonce-checked request.
			if ( $checked > 0 && isset( $_GET['gslider-svg-checked'] ) ) {
				printf(
					'<div class="notice notice-success is-dismissible"><p>%s</p></div>',
					esc_html(
						sprintf(
							/* translators: %d: Number of SVG files checked. */
							_n(
								'GSlider Blocks checked %d SVG file. It passes the current upload check and would be saved unchanged.',
								'GSlider Blocks checked %d SVG files. All of them pass the current upload check and would be saved unchanged.',
								$checked,
								'gslider-blocks'
							),
							$checked
						)
					)
				);
			}
		}

		/**
		 * Keeps the IDs that still belong to an SVG attachment.
		 *
		 * @since 1.2.3
		 *
		 * @param array $attachment_ids Attachment IDs from a stored result.
		 * @return int[]
		 */
		private function existing_svg_attachments( array $attachment_ids ): array {
			return array_values(
				array_filter(
					array_map( 'intval', $attachment_ids ),
					static function ( int $attachment_id ): bool {
						return 'image/svg+xml' === get_post_mime_type( $attachment_id );
					}
				)
			);
		}

		/**
		 * Whether the current screen is the Media Library.
		 *
		 * @since 1.2.3
		 *
		 * @return bool
		 */
		private function is_media_library_screen(): bool {
			if ( ! function_exists( 'get_current_screen' ) ) {
				return false;
			}
			$screen = get_current_screen();
			return is_object( $screen ) && isset( $screen->id ) && 'upload' === $screen->id;
		}

		/**
		 * Whether the media library has an SVG attachment.
		 *
		 * With $only_unchecked, only attachments from before the current
		 * upload check count: files added after record_start() ran were
		 * checked when they were uploaded, so they are not a reason to offer
		 * the check. Without a stored start time every SVG attachment counts.
		 *
		 * @since 1.2.3
		 *
		 * @param bool $only_unchecked Whether to count only attachments from before the stored start time.
		 * @return bool
		 */
		private function has_svg_attachments( bool $only_unchecked ): bool {
			$query = [
				'post_type'      => 'attachment',
				'post_mime_type' => 'image/svg+xml',
				'post_status'    => 'inherit',
				'fields'         => 'ids',
				'posts_per_page' => 1,
				'no_found_rows'  => true,
			];

			$since = $only_unchecked ? (int) get_option( self::SINCE_OPTION, 0 ) : 0;
			if ( $since > 0 ) {
				$query['date_query'] = [
					[
						'column' => 'post_date_gmt',
						'before' => gmdate( 'Y-m-d H:i:s', $since ),
					],
				];
			}

			return ! empty( get_posts( $query ) );
		}

		/**
		 * Prints the form that runs the check.
		 *
		 * @since 1.2.3
		 *
		 * @param string $label Button label.
		 * @return void
		 */
		private function print_check_form( string $label ): void {
			$this->print_action_form( self::ACTION, $label );
		}

		/**
		 * Prints a one-button form that posts an action to admin-post.php.
		 *
		 * @since 1.2.3
		 *
		 * @param string $action admin-post action, also used as the nonce action.
		 * @param string $label  Button label.
		 * @return void
		 */
		private function print_action_form( string $action, string $label ): void {
			echo '<form method="post" action="' . esc_url( admin_url( 'admin-post.php' ) ) . '" style="display:inline-block;margin:0 8px 8px 0;">';
			echo '<input type="hidden" name="action" value="' . esc_attr( $action ) . '" />';
			wp_nonce_field( $action );
			echo '<button type="submit" class="button">' . esc_html( $label ) . '</button>';
			echo '</form>';
		}

		/**
		 * Prints the notice that offers to check existing SVG files.
		 *
		 * @since 1.2.3
		 *
		 * @return void
		 */
		private function print_prompt(): void {
			echo '<div class="notice notice-info"><p>';
			echo esc_html__( 'GSlider Blocks now checks SVG uploads more strictly. Check the SVG files already in your Media Library with the same rules. Nothing is changed or deleted.', 'gslider-blocks' );
			echo '</p>';
			$this->print_check_form( __( 'Check SVG files', 'gslider-blocks' ) );
			$this->print_action_form( self::DISMISS_ACTION, __( 'Dismiss', 'gslider-blocks' ) );
			echo '</div>';
		}

		/**
		 * Prints the list of SVG files that fail the current check.
		 *
		 * @since 1.2.3
		 *
		 * @param int[] $unsafe           Attachment IDs that fail the check.
		 * @param int   $unreadable_count Number of files that could not be read.
		 * @return void
		 */
		private function print_unsafe_list( array $unsafe, int $unreadable_count = 0 ): void {
			$count = count( $unsafe );

			echo '<div class="notice notice-warning"><p><strong>';
			echo esc_html(
				sprintf(
					/* translators: %d: Number of SVG files that fail the upload check. */
					_n(
						'%d SVG file in your Media Library does not match what the current upload check would save.',
						'%d SVG files in your Media Library do not match what the current upload check would save.',
						$count,
						'gslider-blocks'
					),
					$count
				)
			);
			echo '</strong></p><p>';
			echo esc_html__( 'They contain markup the current rules do not allow or would change while saving: script, elements such as use, image or animate that can load or change content, external references, or CSS @import rules. Open each file, check where it is used, and delete any you do not trust. If you trust them, dismiss this notice. GSlider Blocks does not change or delete them.', 'gslider-blocks' );
			echo '</p><ul style="list-style:disc;margin-left:2em;">';

			foreach ( array_slice( $unsafe, 0, self::LIST_LIMIT ) as $attachment_id ) {
				$path = get_attached_file( $attachment_id );
				$name = is_string( $path ) && '' !== $path ? wp_basename( $path ) : '#' . $attachment_id;
				$link = get_edit_post_link( $attachment_id, 'raw' );
				echo '<li>';
				if ( is_string( $link ) && '' !== $link ) {
					echo '<a href="' . esc_url( $link ) . '">' . esc_html( $name ) . '</a>';
				} else {
					echo esc_html( $name );
				}
				echo '</li>';
			}

			echo '</ul>';
			if ( $count > self::LIST_LIMIT ) {
				echo '<p>' . esc_html(
					sprintf(
						/* translators: %d: Number of further files not listed. */
						_n( 'And %d more.', 'And %d more.', $count - self::LIST_LIMIT, 'gslider-blocks' ),
						$count - self::LIST_LIMIT
					)
				) . '</p>';
			}
			if ( $unreadable_count > 0 ) {
				echo '<p>' . esc_html( $this->unreadable_message( $unreadable_count ) ) . '</p>';
			}
			$this->print_check_form( __( 'Check again', 'gslider-blocks' ) );
			$this->print_action_form( self::DISMISS_ACTION, __( 'Dismiss', 'gslider-blocks' ) );
			echo '</div>';
		}

		/**
		 * Prints the notice for a check in which files could not be read.
		 *
		 * @since 1.2.3
		 *
		 * @param int $unreadable_count Number of files that could not be read.
		 * @return void
		 */
		private function print_unreadable_notice( int $unreadable_count ): void {
			echo '<div class="notice notice-warning"><p><strong>';
			echo esc_html( $this->unreadable_message( $unreadable_count ) );
			echo '</strong></p><p>';
			echo esc_html__( 'This happens when a file is missing from the uploads folder, is stored on another server, or the site cannot read its own files.', 'gslider-blocks' );
			echo '</p>';
			$this->print_check_form( __( 'Check again', 'gslider-blocks' ) );
			$this->print_action_form( self::DISMISS_ACTION, __( 'Dismiss', 'gslider-blocks' ) );
			echo '</div>';
		}

		/**
		 * Returns the sentence that says how many files could not be read.
		 *
		 * @since 1.2.3
		 *
		 * @param int $unreadable_count Number of files that could not be read.
		 * @return string
		 */
		private function unreadable_message( int $unreadable_count ): string {
			return sprintf(
				/* translators: %d: Number of SVG files that could not be read. */
				_n(
					'GSlider Blocks could not read %d SVG file in your Media Library, so it was not checked.',
					'GSlider Blocks could not read %d SVG files in your Media Library, so they were not checked.',
					$unreadable_count,
					'gslider-blocks'
				),
				$unreadable_count
			);
		}

		/**
		 * Loads the WordPress filesystem.
		 *
		 * @since 1.2.3
		 *
		 * @global \WP_Filesystem_Base $wp_filesystem WordPress filesystem abstraction.
		 *
		 * @return object|null Filesystem, or null when it cannot be loaded.
		 */
		private function get_filesystem() {
			if ( ! function_exists( 'WP_Filesystem' ) ) {
				require_once ABSPATH . 'wp-admin/includes/file.php';
			}
			// WP_Filesystem() can fail, for example without FTP/SSH credentials.
			if ( ! WP_Filesystem() ) {
				return null;
			}
			global $wp_filesystem;
			return is_object( $wp_filesystem ) ? $wp_filesystem : null;
		}
	}
}
