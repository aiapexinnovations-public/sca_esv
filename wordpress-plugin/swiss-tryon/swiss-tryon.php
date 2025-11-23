<?php
/**
 * Plugin Name: Swiss Tryon
 * Plugin URI: https://example.com/swiss-tryon
 * Description: AI-powered virtual try-on solution for WooCommerce. Upload images, process them with AI, and display results.
 * Version: 1.0.0
 * Author: Your Name
 * Author URI: https://example.com
 * Text Domain: swiss-tryon
 * Domain Path: /languages
 * Requires at least: 5.8
 * Requires PHP: 7.4
 * WC requires at least: 5.0
 * WC tested up to: 8.0
 * License: GPL v2 or later
 * License URI: https://www.gnu.org/licenses/gpl-2.0.html
 */

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

// Define plugin constants
define('SWISS_TRYON_VERSION', '1.0.0');
define('SWISS_TRYON_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('SWISS_TRYON_PLUGIN_URL', plugin_dir_url(__FILE__));
define('SWISS_TRYON_PLUGIN_BASENAME', plugin_basename(__FILE__));

/**
 * Main Swiss Tryon Class
 */
class Swiss_Tryon {

    /**
     * Single instance of the class
     */
    private static $instance = null;

    /**
     * Get instance
     */
    public static function get_instance() {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    /**
     * Constructor
     */
    private function __construct() {
        $this->init_hooks();
    }

    /**
     * Initialize hooks
     */
    private function init_hooks() {
        // Activation and deactivation
        register_activation_hook(__FILE__, array($this, 'activate'));
        register_deactivation_hook(__FILE__, array($this, 'deactivate'));

        // Init plugin
        add_action('plugins_loaded', array($this, 'init'));

        // Enqueue scripts and styles
        add_action('wp_enqueue_scripts', array($this, 'enqueue_scripts'));
        add_action('admin_enqueue_scripts', array($this, 'enqueue_admin_scripts'));

        // AJAX handlers
        add_action('wp_ajax_swiss_tryon_upload_image', array($this, 'ajax_upload_image'));
        add_action('wp_ajax_nopriv_swiss_tryon_upload_image', array($this, 'ajax_upload_image'));

        // Admin menu
        add_action('admin_menu', array($this, 'add_admin_menu'));

        // Shortcodes
        add_shortcode('swiss_tryon_upload', array($this, 'upload_shortcode'));
    }

    /**
     * Plugin activation
     */
    public function activate() {
        // Create options
        add_option('swiss_tryon_backend_url', '');
        add_option('swiss_tryon_enabled', '1');

        flush_rewrite_rules();
    }

    /**
     * Plugin deactivation
     */
    public function deactivate() {
        flush_rewrite_rules();
    }

    /**
     * Initialize plugin
     */
    public function init() {
        // Load text domain
        load_plugin_textdomain('swiss-tryon', false, dirname(SWISS_TRYON_PLUGIN_BASENAME) . '/languages');

        // Check if WooCommerce is active
        if (!class_exists('WooCommerce')) {
            add_action('admin_notices', array($this, 'woocommerce_missing_notice'));
        }
    }

    /**
     * WooCommerce missing notice
     */
    public function woocommerce_missing_notice() {
        ?>
        <div class="error">
            <p><?php _e('Swiss Tryon requires WooCommerce to be installed and active.', 'swiss-tryon'); ?></p>
        </div>
        <?php
    }

    /**
     * Enqueue frontend scripts and styles
     */
    public function enqueue_scripts() {
        wp_enqueue_style('swiss-tryon-style', SWISS_TRYON_PLUGIN_URL . 'assets/css/style.css', array(), SWISS_TRYON_VERSION);

        wp_enqueue_script('swiss-tryon-script', SWISS_TRYON_PLUGIN_URL . 'assets/js/swiss-tryon.js', array('jquery'), SWISS_TRYON_VERSION, true);

        // Localize script
        wp_localize_script('swiss-tryon-script', 'swissTryonData', array(
            'ajaxUrl' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('swiss_tryon_nonce'),
            'backendUrl' => get_option('swiss_tryon_backend_url', ''),
            'strings' => array(
                'uploading' => __('Uploading...', 'swiss-tryon'),
                'processing' => __('Processing with AI...', 'swiss-tryon'),
                'success' => __('Image processed successfully!', 'swiss-tryon'),
                'error' => __('An error occurred. Please try again.', 'swiss-tryon'),
                'selectImage' => __('Please select an image first.', 'swiss-tryon'),
                'invalidFile' => __('Please select a valid image file (JPG, PNG, GIF, WEBP).', 'swiss-tryon')
            )
        ));
    }

    /**
     * Enqueue admin scripts and styles
     */
    public function enqueue_admin_scripts($hook) {
        if ('toplevel_page_swiss-tryon' !== $hook) {
            return;
        }

        wp_enqueue_style('swiss-tryon-admin-style', SWISS_TRYON_PLUGIN_URL . 'assets/css/admin-style.css', array(), SWISS_TRYON_VERSION);
    }

    /**
     * Add admin menu
     */
    public function add_admin_menu() {
        add_menu_page(
            __('Swiss Tryon', 'swiss-tryon'),
            __('Swiss Tryon', 'swiss-tryon'),
            'manage_options',
            'swiss-tryon',
            array($this, 'admin_page'),
            'dashicons-camera',
            56
        );

        add_submenu_page(
            'swiss-tryon',
            __('Settings', 'swiss-tryon'),
            __('Settings', 'swiss-tryon'),
            'manage_options',
            'swiss-tryon-settings',
            array($this, 'settings_page')
        );
    }

    /**
     * Admin page
     */
    public function admin_page() {
        include SWISS_TRYON_PLUGIN_DIR . 'includes/admin/admin-page.php';
    }

    /**
     * Settings page
     */
    public function settings_page() {
        // Save settings
        if (isset($_POST['swiss_tryon_save_settings']) && check_admin_referer('swiss_tryon_settings', 'swiss_tryon_settings_nonce')) {
            update_option('swiss_tryon_backend_url', sanitize_text_field($_POST['backend_url']));
            update_option('swiss_tryon_enabled', isset($_POST['enabled']) ? '1' : '0');

            echo '<div class="updated"><p>' . __('Settings saved successfully.', 'swiss-tryon') . '</p></div>';
        }

        include SWISS_TRYON_PLUGIN_DIR . 'includes/admin/settings-page.php';
    }

    /**
     * AJAX handler for image upload
     */
    public function ajax_upload_image() {
        // Check nonce
        check_ajax_referer('swiss_tryon_nonce', 'nonce');

        // Check if file was uploaded
        if (!isset($_FILES['image'])) {
            wp_send_json_error(array('message' => __('No image file provided.', 'swiss-tryon')));
        }

        $file = $_FILES['image'];

        // Validate file type
        $allowed_types = array('image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp');
        if (!in_array($file['type'], $allowed_types)) {
            wp_send_json_error(array('message' => __('Invalid file type.', 'swiss-tryon')));
        }

        // Get backend URL
        $backend_url = get_option('swiss_tryon_backend_url', '');
        if (empty($backend_url)) {
            wp_send_json_error(array('message' => __('Backend URL not configured.', 'swiss-tryon')));
        }

        // Prepare file for upload to backend
        $boundary = wp_generate_password(24);
        $headers = array(
            'Content-Type' => 'multipart/form-data; boundary=' . $boundary
        );

        // Build multipart body
        $body = '';

        // Add image file
        $body .= '--' . $boundary . "\r\n";
        $body .= 'Content-Disposition: form-data; name="image"; filename="' . basename($file['name']) . '"' . "\r\n";
        $body .= 'Content-Type: ' . $file['type'] . "\r\n\r\n";
        $body .= file_get_contents($file['tmp_name']) . "\r\n";

        // Add additional parameters
        if (isset($_POST['prompt'])) {
            $body .= '--' . $boundary . "\r\n";
            $body .= 'Content-Disposition: form-data; name="prompt"' . "\r\n\r\n";
            $body .= sanitize_text_field($_POST['prompt']) . "\r\n";
        }

        if (isset($_POST['operation'])) {
            $body .= '--' . $boundary . "\r\n";
            $body .= 'Content-Disposition: form-data; name="operation"' . "\r\n\r\n";
            $body .= sanitize_text_field($_POST['operation']) . "\r\n";
        }

        $body .= '--' . $boundary . '--';

        // Send request to backend
        $response = wp_remote_post($backend_url . '/api/upload-and-process', array(
            'headers' => $headers,
            'body' => $body,
            'timeout' => 60
        ));

        if (is_wp_error($response)) {
            wp_send_json_error(array('message' => $response->get_error_message()));
        }

        $body = wp_remote_retrieve_body($response);
        $data = json_decode($body, true);

        if (isset($data['success']) && $data['success']) {
            wp_send_json_success($data['data']);
        } else {
            wp_send_json_error(array('message' => isset($data['error']) ? $data['error'] : __('Unknown error occurred.', 'swiss-tryon')));
        }
    }

    /**
     * Upload shortcode
     */
    public function upload_shortcode($atts) {
        $atts = shortcode_atts(array(
            'operation' => 'enhance',
            'prompt' => ''
        ), $atts);

        ob_start();
        include SWISS_TRYON_PLUGIN_DIR . 'includes/templates/upload-form.php';
        return ob_get_clean();
    }
}

// Initialize plugin
function swiss_tryon() {
    return Swiss_Tryon::get_instance();
}

// Start the plugin
swiss_tryon();
