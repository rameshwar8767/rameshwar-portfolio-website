import Certification from '../models/Certification.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../services/cloudinary.service.js';

export const getCertifications = async (req, res, next) => {
  try {
    const isAdmin = req.cookies?.token || (req.headers.authorization && req.headers.authorization.startsWith('Bearer'));
    const query = isAdmin ? {} : { status: 'Published' };
    const certifications = await Certification.find(query).sort({ order: 1, issueDate: -1 });
    res.status(200).json({ success: true, data: certifications });
  } catch (error) {
    next(error);
  }
};

export const createCertification = async (req, res, next) => {
  try {
    let certData = { ...req.body };

    if (req.file) {
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        req.file.mimetype,
        'portfolio/certificates'
      );
      certData.certificateUrl = uploadResult.secure_url;
      certData.certificatePublicId = uploadResult.public_id;
      certData.certificateFileName = req.file.originalname;
      certData.certificateMimeType = req.file.mimetype;
    }

    const certification = await Certification.create(certData);
    res.status(201).json({ success: true, data: certification });
  } catch (error) {
    next(error);
  }
};

export const updateCertification = async (req, res, next) => {
  try {
    let cert = await Certification.findById(req.params.id);
    if (!cert) {
      return res.status(404).json({ success: false, error: 'Certification not found' });
    }

    let updateData = { ...req.body };

    if (req.file) {
      const uploadResult = await uploadToCloudinary(
        req.file.buffer,
        req.file.mimetype,
        'portfolio/certificates'
      );
      updateData.certificateUrl = uploadResult.secure_url;
      updateData.certificatePublicId = uploadResult.public_id;
      updateData.certificateFileName = req.file.originalname;
      updateData.certificateMimeType = req.file.mimetype;

      if (cert.certificatePublicId) {
        await deleteFromCloudinary(cert.certificatePublicId, 'raw');
      }
    }

    cert = await Certification.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: cert });
  } catch (error) {
    next(error);
  }
};

export const deleteCertification = async (req, res, next) => {
  try {
    const cert = await Certification.findById(req.params.id);
    if (!cert) {
      return res.status(404).json({ success: false, error: 'Certification not found' });
    }

    if (cert.certificatePublicId) {
      await deleteFromCloudinary(cert.certificatePublicId, 'raw');
    }

    await Certification.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
