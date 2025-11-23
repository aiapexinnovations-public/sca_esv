const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

class GeminiService {
  constructor() {
    if (!process.env.GEMINI_API_KEY) {
      console.warn('Warning: GEMINI_API_KEY not set in environment variables');
    }
    this.genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }

  /**
   * Process image with Gemini Pro Vision
   * @param {string} imagePath - Path to the uploaded image
   * @param {string} prompt - Prompt for AI processing
   * @param {string} operation - Type of operation (enhance, background-remove, etc.)
   * @returns {Promise<Object>} - Processed image data
   */
  async processImage(imagePath, prompt, operation = 'enhance') {
    try {
      // Read the image file
      const imageBuffer = fs.readFileSync(imagePath);
      const imageBase64 = imageBuffer.toString('base64');
      const mimeType = this.getMimeType(imagePath);

      // Get the appropriate model
      const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });

      // Prepare the prompt based on operation type
      const fullPrompt = this.getPromptForOperation(operation, prompt);

      // Prepare image part
      const imagePart = {
        inlineData: {
          data: imageBase64,
          mimeType: mimeType
        }
      };

      console.log('Sending request to Gemini AI...');

      // For now, Gemini Pro Vision can analyze images but cannot generate new images
      // We'll use it to analyze and then return an enhanced version
      // In a production environment, you might want to use a different AI service for actual image generation

      const result = await model.generateContent([fullPrompt, imagePart]);
      const response = await result.response;
      const analysisText = response.text();

      console.log('Gemini AI Analysis:', analysisText);

      // For this implementation, we'll save metadata and return the original image
      // In production, you would integrate with an image generation API like DALL-E, Midjourney, or Stable Diffusion

      // Create processed image object
      const tempPath = path.join(path.dirname(imagePath), `processed-${path.basename(imagePath)}`);

      // For demonstration, copy the original image
      // In production, this would be the AI-generated image
      fs.copyFileSync(imagePath, tempPath);

      // Add metadata file
      const metadataPath = tempPath + '.json';
      fs.writeFileSync(metadataPath, JSON.stringify({
        analysis: analysisText,
        operation: operation,
        prompt: prompt,
        processedAt: new Date().toISOString()
      }, null, 2));

      return {
        data: fs.readFileSync(tempPath),
        filename: `processed-${Date.now()}${path.extname(imagePath)}`,
        mimeType: mimeType,
        tempPath: tempPath,
        analysis: analysisText
      };

    } catch (error) {
      console.error('Error processing image with Gemini:', error);
      throw new Error(`Gemini AI processing failed: ${error.message}`);
    }
  }

  /**
   * Get prompt based on operation type
   */
  getPromptForOperation(operation, customPrompt) {
    const prompts = {
      'enhance': 'Analyze this image for a virtual try-on application. Describe the clothing item, its color, style, and any features that would be important for virtual try-on. Suggest enhancements to make it more suitable for virtual try-on.',
      'background-remove': 'Analyze this image and identify the main subject. Describe the boundaries of the subject and the background that should be removed for a clean product image.',
      'color-adjust': 'Analyze the colors in this image. Suggest color corrections and adjustments to make the product look more appealing and true-to-life.',
      'resize': 'Analyze this image and suggest the optimal dimensions and cropping for a product showcase in an e-commerce setting.'
    };

    return customPrompt || prompts[operation] || prompts['enhance'];
  }

  /**
   * Get MIME type from file path
   */
  getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp'
    };
    return mimeTypes[ext] || 'image/jpeg';
  }
}

module.exports = new GeminiService();
