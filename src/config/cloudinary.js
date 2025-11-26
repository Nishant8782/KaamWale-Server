// config/cloudinary.js
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import dotenv from 'dotenv';

// Force reload env variables
dotenv.config();

// Debug - ye dekho console mein
console.log('=== CLOUDINARY ENV CHECK ===');
console.log('CLOUD_NAME:', process.env.CLOUDINARY_CLOUD_NAME || '❌ MISSING');
console.log('API_KEY:', process.env.CLOUDINARY_API_KEY || '❌ MISSING');
console.log('API_SECRET:', process.env.CLOUDINARY_API_SECRET ? '✅ EXISTS' : '❌ MISSING');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Verify config
const config = cloudinary.config();
console.log('Cloudinary configured with cloud:', config.cloud_name);

const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'posts',
    resource_type: 'auto'
  }
});

const upload = multer({ storage });

export { upload, cloudinary };