const resourceService = require('../services/resource.service');

const getResources = async (req, res, next) => {
  try {
    const isAdmin = ['admin', 'superadmin', 'content_manager'].includes(req.role);
    const resources = await resourceService.getResources(req.query.topicId, isAdmin);
    res.status(200).json({ success: true, data: resources });
  } catch (error) {
    next(error);
  }
};

const createResource = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (req.file) {
      payload.file = req.file;
    }
    const resource = await resourceService.createResource(payload);
    res.status(201).json({ success: true, message: 'Resource created successfully', data: resource });
  } catch (error) {
    next(error);
  }
};

const updateResource = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if (req.file) {
      payload.file = req.file;
    }
    const resource = await resourceService.updateResource(req.params.id, payload);
    res.status(200).json({ success: true, message: 'Resource updated successfully', data: resource });
  } catch (error) {
    next(error);
  }
};

const deleteResource = async (req, res, next) => {
  try {
    await resourceService.deleteResource(req.params.id);
    res.status(200).json({ success: true, message: 'Resource deleted successfully' });
  } catch (error) {
    next(error);
  }
};

const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image file to upload.' });
    }
    const imageUrl = `/uploads/resources/${req.file.filename}`;
    res.status(201).json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        url: imageUrl,
        file_name: req.file.originalname,
        file_type: req.file.mimetype,
        file_size: req.file.size,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { getResources, createResource, updateResource, deleteResource, uploadImage };
