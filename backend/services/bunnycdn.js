const axios = require('axios');
const FormData = require('form-data');

class BunnyCDNService {
  constructor() {
    this.storageZoneName = process.env.BUNNYCDN_STORAGE_ZONE_NAME;
    this.accessKey = process.env.BUNNYCDN_ACCESS_KEY;
    this.storageZoneRegion = process.env.BUNNYCDN_STORAGE_ZONE_REGION || 'de'; // Default to Germany
    this.cdnHostname = process.env.BUNNYCDN_CDN_HOSTNAME;

    if (!this.storageZoneName || !this.accessKey) {
      console.warn('Warning: BunnyCDN credentials not set in environment variables');
    }

    // BunnyCDN Storage API endpoint
    this.baseUrl = this.getStorageEndpoint();
  }

  /**
   * Get the appropriate storage endpoint based on region
   */
  getStorageEndpoint() {
    const regions = {
      'de': 'https://storage.bunnycdn.com',
      'ny': 'https://ny.storage.bunnycdn.com',
      'la': 'https://la.storage.bunnycdn.com',
      'sg': 'https://sg.storage.bunnycdn.com',
      'syd': 'https://syd.storage.bunnycdn.com',
      'uk': 'https://uk.storage.bunnycdn.com'
    };
    return regions[this.storageZoneRegion] || regions['de'];
  }

  /**
   * Upload image to BunnyCDN storage
   * @param {Buffer} imageData - Image buffer
   * @param {string} filename - Filename for the uploaded image
   * @param {string} mimeType - MIME type of the image
   * @returns {Promise<string>} - CDN URL of the uploaded image
   */
  async uploadImage(imageData, filename, mimeType = 'image/jpeg') {
    try {
      // Create folder structure by date
      const now = new Date();
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');

      const folderPath = `swiss-tryon/${year}/${month}/${day}`;
      const fullPath = `${folderPath}/${filename}`;

      // Upload to BunnyCDN Storage
      const uploadUrl = `${this.baseUrl}/${this.storageZoneName}/${fullPath}`;

      console.log(`Uploading to BunnyCDN: ${uploadUrl}`);

      const response = await axios.put(uploadUrl, imageData, {
        headers: {
          'AccessKey': this.accessKey,
          'Content-Type': mimeType
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity
      });

      if (response.status === 201 || response.status === 200) {
        // Construct the CDN URL
        const cdnUrl = this.cdnHostname
          ? `https://${this.cdnHostname}/${fullPath}`
          : `https://${this.storageZoneName}.b-cdn.net/${fullPath}`;

        console.log(`Image uploaded successfully: ${cdnUrl}`);
        return cdnUrl;
      } else {
        throw new Error(`Upload failed with status: ${response.status}`);
      }

    } catch (error) {
      console.error('Error uploading to BunnyCDN:', error.message);
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
      }
      throw new Error(`BunnyCDN upload failed: ${error.message}`);
    }
  }

  /**
   * Delete image from BunnyCDN storage
   * @param {string} filePath - Path to the file in storage
   * @returns {Promise<boolean>} - Success status
   */
  async deleteImage(filePath) {
    try {
      const deleteUrl = `${this.baseUrl}/${this.storageZoneName}/${filePath}`;

      const response = await axios.delete(deleteUrl, {
        headers: {
          'AccessKey': this.accessKey
        }
      });

      return response.status === 200;
    } catch (error) {
      console.error('Error deleting from BunnyCDN:', error.message);
      return false;
    }
  }

  /**
   * List files in a directory
   * @param {string} path - Directory path
   * @returns {Promise<Array>} - List of files
   */
  async listFiles(path = '') {
    try {
      const listUrl = `${this.baseUrl}/${this.storageZoneName}/${path}`;

      const response = await axios.get(listUrl, {
        headers: {
          'AccessKey': this.accessKey
        }
      });

      return response.data;
    } catch (error) {
      console.error('Error listing files from BunnyCDN:', error.message);
      throw error;
    }
  }
}

module.exports = new BunnyCDNService();
