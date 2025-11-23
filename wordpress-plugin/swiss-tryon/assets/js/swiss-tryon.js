jQuery(document).ready(function($) {
    'use strict';

    /**
     * Swiss Tryon Image Upload Handler
     */
    var SwissTryon = {

        /**
         * Initialize
         */
        init: function() {
            this.bindEvents();
        },

        /**
         * Bind events
         */
        bindEvents: function() {
            // File input change
            $(document).on('change', '.swiss-tryon-file-input', this.handleFileSelect);

            // Upload button click
            $(document).on('click', '.swiss-tryon-upload-btn', this.handleUpload);

            // Drag and drop
            $(document).on('dragover', '.swiss-tryon-dropzone', this.handleDragOver);
            $(document).on('dragleave', '.swiss-tryon-dropzone', this.handleDragLeave);
            $(document).on('drop', '.swiss-tryon-dropzone', this.handleDrop);
        },

        /**
         * Handle file selection
         */
        handleFileSelect: function(e) {
            var file = e.target.files[0];
            if (file) {
                SwissTryon.validateAndPreviewFile(file, $(this).closest('.swiss-tryon-container'));
            }
        },

        /**
         * Handle drag over
         */
        handleDragOver: function(e) {
            e.preventDefault();
            e.stopPropagation();
            $(this).addClass('dragover');
        },

        /**
         * Handle drag leave
         */
        handleDragLeave: function(e) {
            e.preventDefault();
            e.stopPropagation();
            $(this).removeClass('dragover');
        },

        /**
         * Handle drop
         */
        handleDrop: function(e) {
            e.preventDefault();
            e.stopPropagation();
            $(this).removeClass('dragover');

            var files = e.originalEvent.dataTransfer.files;
            if (files.length > 0) {
                var container = $(this).closest('.swiss-tryon-container');
                SwissTryon.validateAndPreviewFile(files[0], container);

                // Set the file to the input
                var input = container.find('.swiss-tryon-file-input')[0];
                var dataTransfer = new DataTransfer();
                dataTransfer.items.add(files[0]);
                input.files = dataTransfer.files;
            }
        },

        /**
         * Validate and preview file
         */
        validateAndPreviewFile: function(file, container) {
            // Validate file type
            var validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
            if (validTypes.indexOf(file.type) === -1) {
                this.showMessage(container, swissTryonData.strings.invalidFile, 'error');
                return false;
            }

            // Validate file size (10MB max)
            if (file.size > 10 * 1024 * 1024) {
                this.showMessage(container, 'File size must be less than 10MB', 'error');
                return false;
            }

            // Preview image
            var reader = new FileReader();
            reader.onload = function(e) {
                container.find('.swiss-tryon-preview').html(
                    '<img src="' + e.target.result + '" alt="Preview" style="max-width: 100%; height: auto;">'
                ).show();
                container.find('.swiss-tryon-upload-btn').prop('disabled', false);
            };
            reader.readAsDataURL(file);

            return true;
        },

        /**
         * Handle upload
         */
        handleUpload: function(e) {
            e.preventDefault();

            var container = $(this).closest('.swiss-tryon-container');
            var fileInput = container.find('.swiss-tryon-file-input')[0];

            // Check if file is selected
            if (!fileInput.files || fileInput.files.length === 0) {
                SwissTryon.showMessage(container, swissTryonData.strings.selectImage, 'error');
                return;
            }

            var file = fileInput.files[0];
            var formData = new FormData();
            formData.append('action', 'swiss_tryon_upload_image');
            formData.append('nonce', swissTryonData.nonce);
            formData.append('image', file);

            // Add optional parameters
            var operation = container.data('operation') || 'enhance';
            var prompt = container.data('prompt') || '';

            if (operation) {
                formData.append('operation', operation);
            }
            if (prompt) {
                formData.append('prompt', prompt);
            }

            // Disable button and show loading
            var $btn = $(this);
            $btn.prop('disabled', true).text(swissTryonData.strings.uploading);
            SwissTryon.showMessage(container, swissTryonData.strings.processing, 'info');
            container.find('.swiss-tryon-result').hide();

            // Upload to WordPress (which will forward to Express backend)
            $.ajax({
                url: swissTryonData.ajaxUrl,
                type: 'POST',
                data: formData,
                processData: false,
                contentType: false,
                success: function(response) {
                    if (response.success) {
                        SwissTryon.handleSuccess(container, response.data);
                    } else {
                        SwissTryon.showMessage(
                            container,
                            response.data.message || swissTryonData.strings.error,
                            'error'
                        );
                    }
                },
                error: function(xhr, status, error) {
                    console.error('Upload error:', error);
                    SwissTryon.showMessage(container, swissTryonData.strings.error, 'error');
                },
                complete: function() {
                    $btn.prop('disabled', false).text('Upload & Process');
                }
            });
        },

        /**
         * Handle successful upload
         */
        handleSuccess: function(container, data) {
            this.showMessage(container, swissTryonData.strings.success, 'success');

            // Display result image
            var resultHtml = '<div class="swiss-tryon-result-image">' +
                '<h3>AI Processed Image:</h3>' +
                '<img src="' + data.cdnUrl + '" alt="Processed Image" style="max-width: 100%; height: auto;">' +
                '<p><a href="' + data.cdnUrl + '" target="_blank">View Full Size</a></p>' +
                '<p class="processed-time">Processed at: ' + new Date(data.processedAt).toLocaleString() + '</p>' +
                '</div>';

            container.find('.swiss-tryon-result').html(resultHtml).show();

            // Trigger custom event
            $(document).trigger('swissTryonImageProcessed', [data]);
        },

        /**
         * Show message
         */
        showMessage: function(container, message, type) {
            var $messageBox = container.find('.swiss-tryon-message');

            if ($messageBox.length === 0) {
                container.prepend('<div class="swiss-tryon-message"></div>');
                $messageBox = container.find('.swiss-tryon-message');
            }

            $messageBox
                .removeClass('success error info')
                .addClass(type)
                .html(message)
                .show();

            // Auto hide success messages after 5 seconds
            if (type === 'success') {
                setTimeout(function() {
                    $messageBox.fadeOut();
                }, 5000);
            }
        }
    };

    // Initialize
    SwissTryon.init();

    // Expose to global scope
    window.SwissTryon = SwissTryon;
});
