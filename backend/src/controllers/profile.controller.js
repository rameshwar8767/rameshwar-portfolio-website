import Profile from '../models/Profile.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../services/cloudinary.service.js';

export const getProfile = async (req, res, next) => {
  try {
    let profile = await Profile.findOne();
    if (!profile) {
      profile = await Profile.create({ name: 'Admin', title: 'Developer' });
    }
    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    let profile = await Profile.findOne();
    let updateData = { ...req.body };

    // Handle Profile Image Upload
    if (req.files && req.files['profileImage']) {
      const file = req.files['profileImage'][0];
      const uploadResult = await uploadToCloudinary(
        file.buffer,
        file.mimetype,
        'portfolio/profile',
        'image'
      );
      updateData.profileImageUrl = uploadResult.secure_url;
      updateData.profileImagePublicId = uploadResult.public_id;

      if (profile && profile.profileImagePublicId) {
        await deleteFromCloudinary(profile.profileImagePublicId, 'image');
      }
    }

    // Handle Resume Upload
    if (req.files && req.files['resumeFile']) {
      const file = req.files['resumeFile'][0];
      const uploadResult = await uploadToCloudinary(
        file.buffer,
        file.mimetype,
        'portfolio/profile',
        'raw'
      );
      updateData.resumeUrl = uploadResult.secure_url;
      updateData.resumePublicId = uploadResult.public_id;

      if (profile && profile.resumePublicId) {
        await deleteFromCloudinary(profile.resumePublicId, 'raw');
      }
    }

    if (profile) {
      profile = await Profile.findByIdAndUpdate(profile._id, updateData, {
        new: true,
        runValidators: true
      });
    } else {
      profile = await Profile.create(updateData);
    }

    res.status(200).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
};
