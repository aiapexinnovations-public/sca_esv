<?php
/**
 * Swiss Tryon Upload Form Template
 *
 * @package Swiss_Tryon
 */

// Exit if accessed directly
if (!defined('ABSPATH')) {
    exit;
}

$operation = isset($atts['operation']) ? esc_attr($atts['operation']) : 'enhance';
$prompt = isset($atts['prompt']) ? esc_attr($atts['prompt']) : '';
?>

<div class="swiss-tryon-container" data-operation="<?php echo $operation; ?>" data-prompt="<?php echo $prompt; ?>">

    <div class="swiss-tryon-title">
        <?php _e('AI Virtual Try-On', 'swiss-tryon'); ?>
    </div>

    <div class="swiss-tryon-message"></div>

    <div class="swiss-tryon-dropzone">
        <div class="swiss-tryon-dropzone-icon">📷</div>
        <div class="swiss-tryon-dropzone-text">
            <?php _e('Drag & Drop your image here', 'swiss-tryon'); ?>
        </div>
        <div class="swiss-tryon-dropzone-subtext">
            <?php _e('or click to browse', 'swiss-tryon'); ?>
        </div>
        <input type="file" class="swiss-tryon-file-input" accept="image/jpeg,image/jpg,image/png,image/gif,image/webp">
    </div>

    <div class="swiss-tryon-preview"></div>

    <div class="swiss-tryon-actions">
        <button type="button" class="swiss-tryon-upload-btn" disabled>
            <?php _e('Upload & Process', 'swiss-tryon'); ?>
        </button>
    </div>

    <div class="swiss-tryon-result"></div>

</div>
