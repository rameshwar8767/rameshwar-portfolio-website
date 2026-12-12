import Project from '../models/Project.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../services/cloudinary.service.js';

export const getProjects = async (req, res, next) => {
  try {
    const isAdmin = req.cookies?.token || (req.headers.authorization && req.headers.authorization.startsWith('Bearer'));
    const query = isAdmin ? {} : { status: 'Published' };
    const projects = await Project.find(query).sort({ order: 1, createdAt: -1 });
    res.status(200).json({ success: true, data: projects });
  } catch (error) {
    next(error);
  }
};

export const getProjectBySlug = async (req, res, next) => {
  try {
    const project = await Project.findOne({ slug: req.params.slug });
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }
    res.status(200).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const createProject = async (req, res, next) => {
  try {
    let projectData = { ...req.body };

    // Parse array if sent as JSON string in multipart form
    if (typeof projectData.technologies === 'string') {
      try {
        projectData.technologies = JSON.parse(projectData.technologies);
      } catch {
        projectData.technologies = projectData.technologies.split(',').map(t => t.trim()).filter(Boolean);
      }
    }

    const uploadedFile = req.file || req.files?.image?.[0] || req.files?.imageFile?.[0];
    if (uploadedFile) {
      const uploadResult = await uploadToCloudinary(uploadedFile.buffer, uploadedFile.mimetype, 'portfolio/projects');
      projectData.imageUrl = uploadResult.secure_url;
      projectData.imagePublicId = uploadResult.public_id;
    }

    const project = await Project.create(projectData);
    res.status(201).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    let project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    let updateData = { ...req.body };

    if (typeof updateData.technologies === 'string') {
      try {
        updateData.technologies = JSON.parse(updateData.technologies);
      } catch {
        updateData.technologies = updateData.technologies.split(',').map(t => t.trim()).filter(Boolean);
      }
    }

    const uploadedFile = req.file || req.files?.image?.[0] || req.files?.imageFile?.[0];
    if (uploadedFile) {
      const uploadResult = await uploadToCloudinary(uploadedFile.buffer, uploadedFile.mimetype, 'portfolio/projects');
      updateData.imageUrl = uploadResult.secure_url;
      updateData.imagePublicId = uploadResult.public_id;

      if (project.imagePublicId) {
        await deleteFromCloudinary(project.imagePublicId, 'image');
      }
    }

    project = await Project.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    });

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({ success: false, error: 'Project not found' });
    }

    if (project.imagePublicId) {
      await deleteFromCloudinary(project.imagePublicId, 'image');
    }

    await Project.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};
