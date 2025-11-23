const axios = require('axios');
const fs = require('fs');
const path = require('path');

class BunnyCDNService {
  constructor() {
    this.storageZone = process.env.BUNNY_STORAGE_ZONE;
    this.accessKey = process.env.BUNNY_ACCESS_KEY;
    this.cdnHostname = process.env.BUNNY_CDN_HOSTNAME;
    this.storageEndpoint = process.env.BUNNY_STORAGE_ENDPOINT || 'storage.bunnycdn.com';
  }

  /**
   * Upload a file to BunnyCDN storage
   * @param {string} localFilePath - Local path to the file
   * @param {string} remoteFileName - Desired filename in BunnyCDN
   * @returns {Promise<string>} - CDN URL of the uploaded file
   */
  async uploadFile(localFilePath, remoteFileName) {
    try {
      // Read the file
      const fileBuffer = fs.readFileSync(localFilePath);

      // Construct the upload URL
      const uploadUrl = `https://${this.storageEndpoint}/${this.storageZone}/${remoteFileName}`;

      // Upload to BunnyCDN
      const response = await axios.put(uploadUrl, fileBuffer, {
        headers: {
          'AccessKey': this.accessKey,
          'Content-Type': 'application/octet-stream'
        }
      });

      if (response.status === 201 || response.status === 200) {
        // Return the CDN URL
        const cdnUrl = `https://${this.cdnHostname}/${remoteFileName}`;
        return cdnUrl;
      } else {
        throw new Error(`Upload failed with status: ${response.status}`);
      }
    } catch (error) {
      console.error('BunnyCDN upload error:', error.message);
      throw new Error(`Failed to upload to BunnyCDN: ${error.message}`);
    }
  }

  /**
   * Delete a file from BunnyCDN storage
   * @param {string} remoteFileName - Filename in BunnyCDN to delete
   */
  async deleteFile(remoteFileName) {
    try {
      const deleteUrl = `https://${this.storageEndpoint}/${this.storageZone}/${remoteFileName}`;

      await axios.delete(deleteUrl, {
        headers: {
          'AccessKey': this.accessKey
        }
      });

      return true;
    } catch (error) {
      console.error('BunnyCDN delete error:', error.message);
      throw new Error(`Failed to delete from BunnyCDN: ${error.message}`);
    }
  }
}

module.exports = new BunnyCDNService();
