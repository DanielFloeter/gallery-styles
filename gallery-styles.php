<?php
/*
 * Plugin Name: Gallery Styles
 * Plugin URI:  https://github.com/DanielFloeter/gallery-styles
 * Description: Sort gallery images by Exif date, title or filename, plus hover styles, colors and duotone filters for the WordPress gallery block.
 * Version:     1.5.2
 * Author:      TipTopPress
 * Author URI:  https://tiptoppress.com
 * License:     GPL-2.0-or-later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain: gallery-styles
 *
 */

namespace galleryStyleBlock;

if ( ! defined( 'ABSPATH' ) ) exit;

require_once __DIR__ . '/lightbox.php';

/**
w * Write the options of a gallery as CSS variables, e.g. "--line-color", to the
 * style attribute of the gallery itself. Options that are not set are left
 * out, the stylesheet has the default values.
 *
 * No wrapper element: the gallery has to stay a direct child of the content,
 * or the layout rules of the theme (alignment, spacing) don't match it.
 */
function add_css_variables( $block_content, $block ) {
    $attrs     = $block['attrs'] ?? array();
    $variables = array(
        '--line-color'      => $attrs['lineColor'] ?? '',
        '--foreground'      => $attrs['foreground'] ?? '',
        '--background'      => $attrs['background'] ?? '',
        '--blend-mode'      => $attrs['blendMode'] ?? '',
        '--text-blend-mode' => ! empty( $attrs['textBlendMode'] ) ? 'color-dodge' : '',
        '--font-size'       => $attrs['fontSize'] ?? '',
        '--disable-caption' => ! empty( $attrs['disableCaption'] ) ? 'hidden' : '',
    );

    $styles = '';
    foreach ( $variables as $name => $value ) {
        if ( is_scalar( $value ) && '' !== (string) $value ) {
            $styles .= $name . ':' . $value . ';';
        }
    }

    if ( '' === $styles ) {
        return $block_content;
    }

    $tags = new \WP_HTML_Tag_Processor( $block_content );
    if ( ! $tags->next_tag( array( 'class_name' => 'wp-block-gallery' ) ) ) {
        return $block_content;
    }

    // Keep the styles core writes there, e.g. border, spacing and colors.
    $existing = $tags->get_attribute( 'style' );
    $existing = is_string( $existing ) ? rtrim( trim( $existing ), ';' ) : '';
    $tags->set_attribute( 'style', ( '' !== $existing ? $existing . ';' : '' ) . $styles );

    return $tags->get_updated_html();
}
add_filter( 'render_block_core/gallery', __NAMESPACE__ . '\add_css_variables', 10, 2 );

/**
 * Styles that can't be combined, per block. At most one style of a group can
 * be active on a block: adding one in the "Combine styles" panel replaces the
 * others of its group. Styles in no group combine with all others.
 *
 * Lines, Cross, Frame and Corners are hover effects that all draw on
 * ::before of the figure. Hero and Reverse only change the layout, Parallax
 * moves the img, Lift and Fade in move the figure, not the img, and Zoom scales
 * the img with a property of its own, Border adds an element for its frame -
 * they combine with every style.
 *
 * @return array Groups of style names (without `is-style-`), keyed by block name.
 */
function gallery_styles_groups() {
    $groups = apply_filters( 'gallery_styles_groups', array(
        'core/gallery' => array(
            array( 'animate-inside-lines', 'cross', 'frame', 'corners' ),
            array( 'caption-slide', 'caption-appear' ),
        ),
    ) );

    return is_array( $groups ) ? $groups : array();
}

/**
 * Enqueue Block Styles Javascript and Styles Stylesheet for editing
 */
function custom_gutenberg_scripts() {

    wp_enqueue_style( 'gallery-styles-editor',
      plugins_url( 'build/index.css', __FILE__ ),
      array(),
      filemtime( plugin_dir_path( __FILE__ ) . 'build/index.css' )
    );

    $asset = include plugin_dir_path( __FILE__ ) . 'build/index.asset.php';

    // wp.blocks is used as a global, so the build does not list it
    wp_enqueue_script(
      'block-styles-script',
      plugins_url( 'build/index.js', __FILE__ ),
      array_unique( array_merge( $asset['dependencies'], array( 'wp-blocks', 'wp-dom-ready', 'wp-edit-post', 'wp-i18n' ) ) ),
      $asset['version']
    );

    wp_set_script_translations( 'block-styles-script', 'gallery-styles' );

    wp_add_inline_script(
      'block-styles-script',
      'window.galleryStylesConfig = ' . wp_json_encode( array(
          'groups'             => gallery_styles_groups(),
          // The gallery block has the link option "Enlarge on click" since 6.8
          'hasGalleryLightbox' => is_wp_version_compatible( '6.8' ),
      ) ) . ';',
      'before'
    );
}
add_action( 'enqueue_block_editor_assets', __NAMESPACE__ . '\custom_gutenberg_scripts' );

/**
 * Enqueue Block Styles Stylesheet for editor and front-end
 */
function custom_gutenberg_styles() {

  wp_enqueue_style( 'style-index-css',
    plugins_url( 'build/style-index.css', __FILE__ ),
    array(),
    filemtime( plugin_dir_path( __FILE__ ) . 'build/style-index.css' )
  );
  
}
add_action( 'enqueue_block_assets', __NAMESPACE__ . '\custom_gutenberg_styles' );

/**
 * Enqueue the view script of the styles Fade in and Border, only on pages that
 * render a gallery with one of them. It fades the figures in or lights up their
 * frames as they enter the viewport; without it they simply stay visible.
 *
 * Printed in the footer: block themes render the content before the head is
 * printed, classic themes after, so the footer works for both.
 */
function enqueue_fade_in_script( $block_content, $block ) {
    $class_name = $block['attrs']['className'] ?? '';
    if ( ! preg_match( '/(^|\s)is-style-(fade-in|border)(\s|$)/', $class_name ) ) {
        return $block_content;
    }

    $asset_file = plugin_dir_path( __FILE__ ) . 'build/fade-in.asset.php';
    $asset      = file_exists( $asset_file ) ? include $asset_file : array( 'dependencies' => array(), 'version' => false );

    wp_enqueue_script(
        'gallery-styles-fade-in',
        plugins_url( 'build/fade-in.js', __FILE__ ),
        $asset['dependencies'],
        $asset['version'],
        array( 'in_footer' => true )
    );

    return $block_content;
}
add_filter( 'render_block_core/gallery', __NAMESPACE__ . '\enqueue_fade_in_script', 10, 2 );
