import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { v2 as cloudinary } from 'cloudinary';
import Profile from '../src/models/Profile.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env'), override: true });

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

async function fix() {
  await mongoose.connect(process.env.MONGODB_URI);
  const profile = await Profile.findOne();
  if (!profile || !profile.resumeUrl) {
    console.log("No profile or resumeUrl found.");
    process.exit(0);
  }

  console.log("Current URL:", profile.resumeUrl);

  if (profile.resumeUrl.includes('/image/upload/')) {
    console.log("Found /image/upload/ in URL. Re-uploading as raw...");
    
    let fetchUrl = profile.resumeUrl.replace('/image/upload/', '/image/upload/fl_attachment/');
    const res = await fetch(fetchUrl);
    
    if (!res.ok) {
       console.log("Failed to download PDF from Cloudinary:", res.status, res.statusText);
       process.exit(1);
    }
    
    const buffer = Buffer.from(await res.arrayBuffer());
    console.log("Downloaded buffer length:", buffer.length);
    
    const uploadResult = await new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: 'portfolio/profile', resource_type: 'raw', use_filename: true, unique_filename: true },
            (error, result) => {
                if (error) reject(error);
                else resolve(result);
            }
        );
        stream.end(buffer);
    });
    
    console.log("New upload result:", uploadResult.secure_url);
    
    profile.resumeUrl = uploadResult.secure_url;
    profile.resumePublicId = uploadResult.public_id;
    await profile.save();
    
    console.log("Profile updated successfully!");
  } else {
    console.log("URL does not contain /image/upload/. It looks fine.");
  }
  
  process.exit(0);
}

fix();
