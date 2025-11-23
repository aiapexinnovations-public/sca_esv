const fs = require('fs');
const path = require('path');
const geminiAI = require('../services/geminiAI');
const bunnyCDN = require('../services/bunnyCDN');

class ImageController {
  /**
   * Handle the complete image upload and processing flow:
   * 1. Receive uploaded image (saved in /temp by multer)
   * 2. Send to Gemini Pro AI for processing
   * 3. Upload the processed/analyzed image to BunnyCDN
   * 4. Return the CDN link to the client
   */
  async processImage(req, res) {
    let tempFilePath = null;

    try {
      // Check if file was uploaded
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No image file uploaded'
        });
      }

      tempFilePath = req.file.path;
      const originalFileName = req.file.originalname;
      const fileName = req.file.filename;

      console.log(`📤 Image uploaded: ${originalFileName}`);
      console.log(`💾 Saved to: ${tempFilePath}`);

      // Step 2: Send image to Gemini Pro AI for processing
      console.log('🤖 Processing image with Gemini AI...');
      const aiResponse = await geminiAI.processImage(tempFilePath);

      if (!aiResponse.success) {
        throw new Error('AI processing failed');
      }

      console.log('✅ AI processing completed');
      console.log(`📝 AI Description: ${aiResponse.description.substring(0, 100)}...`);

      // Step 3: Upload the original image to BunnyCDN
      // Generate a unique filename for BunnyCDN
      const timestamp = Date.now();
      const ext = path.extname(originalFileName);
      const cdnFileName = `ai-processed-${timestamp}${ext}`;

      console.log('☁️  Uploading to BunnyCDN...');
      const cdnUrl = await bunnyCDN.uploadFile(tempFilePath, cdnFileName);

      console.log('✅ Upload to BunnyCDN completed');
      console.log(`🔗 CDN URL: ${cdnUrl}`);

      // Clean up: Delete the temporary file
      if (fs.existsSync(tempFilePath)) {
        fs.unlinkSync(tempFilePath);
        console.log('🗑️  Temporary file deleted');
      }

      // Step 4: Return the CDN link and AI analysis to the client
      return res.status(200).json({
        success: true,
        message: 'Image processed successfully',
        data: {
          cdnUrl: cdnUrl,
          aiAnalysis: aiResponse.description,
          originalFileName: originalFileName,
          processedFileName: cdnFileName
        }
      });

    } catch (error) {
      console.error('❌ Error processing image:', error.message);

      // Clean up temporary file on error
      if (tempFilePath && fs.existsSync(tempFilePath)) {
        try {
          fs.unlinkSync(tempFilePath);
          console.log('🗑️  Temporary file cleaned up after error');
        } catch (cleanupError) {
          console.error('Failed to cleanup temp file:', cleanupError.message);
        }
      }

      return res.status(500).json({
        success: false,
        error: error.message || 'Failed to process image'
      });
    }
  }

  /**
   * Health check endpoint
   */
  async healthCheck(req, res) {
    return res.status(200).json({
      success: true,
      message: 'Image processing API is running',
      timestamp: new Date().toISOString()
    });
  }
}

module.exports = new ImageController();
