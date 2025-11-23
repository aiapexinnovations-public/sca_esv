const { GoogleGenerativeAI } = require('@google/generative-ai');
const fs = require('fs');
const path = require('path');

class GeminiAIService {
  constructor() {
    this.apiKey = process.env.GEMINI_API_KEY;
    this.genAI = new GoogleGenerativeAI(this.apiKey);
  }

  /**
   * Process an image with Gemini Pro Vision
   * @param {string} imagePath - Path to the image file
   * @param {string} prompt - Text prompt for the AI (optional)
   * @returns {Promise<Object>} - Response containing generated content
   */
  async processImage(imagePath, prompt = "Describe this image in detail and generate an enhanced version description") {
    try {
      // Use gemini-pro-vision model for image processing
      const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      // Read the image file
      const imageBuffer = fs.readFileSync(imagePath);
      const base64Image = imageBuffer.toString('base64');

      // Get the file extension
      const ext = path.extname(imagePath).toLowerCase();
      const mimeTypes = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp'
      };
      const mimeType = mimeTypes[ext] || 'image/jpeg';

      // Prepare the image part
      const imagePart = {
        inlineData: {
          data: base64Image,
          mimeType: mimeType
        }
      };

      // Generate content
      const result = await model.generateContent([prompt, imagePart]);
      const response = await result.response;
      const text = response.text();

      return {
        success: true,
        description: text,
        originalImage: imagePath
      };
    } catch (error) {
      console.error('Gemini AI processing error:', error.message);
      throw new Error(`Failed to process image with Gemini AI: ${error.message}`);
    }
  }

  /**
   * Generate an image based on text description using Gemini
   * Note: As of now, Gemini doesn't support direct image generation like DALL-E
   * This method returns the analysis/description that can be used with other image generation APIs
   * @param {string} imagePath - Path to the original image
   * @returns {Promise<Object>} - Enhanced description for image generation
   */
  async generateImageDescription(imagePath) {
    try {
      const model = this.genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

      const imageBuffer = fs.readFileSync(imagePath);
      const base64Image = imageBuffer.toString('base64');

      const ext = path.extname(imagePath).toLowerCase();
      const mimeTypes = {
        '.jpg': 'image/jpeg',
        '.jpeg': 'image/jpeg',
        '.png': 'image/png',
        '.gif': 'image/gif',
        '.webp': 'image/webp'
      };
      const mimeType = mimeTypes[ext] || 'image/jpeg';

      const imagePart = {
        inlineData: {
          data: base64Image,
          mimeType: mimeType
        }
      };

      const prompt = `Analyze this image and provide:
1. A detailed description of what you see
2. The main subjects and objects
3. Colors, lighting, and mood
4. Artistic style and composition
5. Any text or notable features

Format your response as a comprehensive description suitable for image enhancement or recreation.`;

      const result = await model.generateContent([prompt, imagePart]);
      const response = await result.response;
      const description = response.text();

      return {
        success: true,
        description: description,
        originalImage: imagePath
      };
    } catch (error) {
      console.error('Gemini AI description generation error:', error.message);
      throw new Error(`Failed to generate description: ${error.message}`);
    }
  }
}

module.exports = new GeminiAIService();
