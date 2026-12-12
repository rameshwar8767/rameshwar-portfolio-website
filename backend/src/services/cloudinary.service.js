import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config/env.js';

let isConfigured = false;

export const configureCloudinary = () => {
  if (isConfigured) return;
  if (config.cloudinary.cloudName && config.cloudinary.apiKey && config.cloudinary.apiSecret) {
    cloudinary.config({
      cloud_name: config.cloudinary.cloudName,
      api_key: config.cloudinary.apiKey,
      api_secret: config.cloudinary.apiSecret
    });
    isConfigured = true;
  }
};

export const uploadToCloudinary = (buffer, mimetype, folder = 'portfolio', customResourceType = null) => {
  return new Promise((resolve, reject) => {
    configureCloudinary();
    if (!isConfigured) {
      return reject(new Error('Cloudinary is not configured. Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'));
    }

    let resource_type = customResourceType || 'auto';
    if (!customResourceType) {
      if (mimetype === 'application/pdf' || mimetype.includes('word') || mimetype.includes('document')) {
        resource_type = 'raw';
      } else if (mimetype.startsWith('image/')) {
        resource_type = 'image';
      }
    }

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type,
        use_filename: true,
        unique_filename: true
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
};

export const deleteFromCloudinary = async (publicId, preferredResourceType = 'image') => {
  if (!publicId) return;
  configureCloudinary();
  try {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: preferredResourceType });
    } catch {
      // Fallback to raw if image fails
      const fallbackType = preferredResourceType === 'image' ? 'raw' : 'image';
      await cloudinary.uploader.destroy(publicId, { resource_type: fallbackType });
    }
  } catch (err) {
    console.error('Error deleting asset from Cloudinary:', err.message);
  }
};
