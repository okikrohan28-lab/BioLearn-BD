const fs = require('fs');
const path = require('path');
const Resource = require('../models/Resource');
const {
  ResourceCreatorFactory,
  extractYoutubeVideoId,
  isValidYoutubeUrl,
  isValidUrl,
} = require('../factories/resource.factory');

const getResources = async (topicId, isAdmin = false) => {
  if (!topicId) {
    const error = new Error('topicId query parameter is required');
    error.statusCode = 400;
    throw error;
  }
  const filter = { topic_id: topicId };
  if (!isAdmin) filter.status = 'published';
  return await Resource.find(filter).sort({ order: 1, createdAt: 1 });
};

const createResource = async (data) => {
  const creator = ResourceCreatorFactory.getCreator(data.resource_type);
  return await creator.create(data);
};

const updateResource = async (id, data) => {
  const resource = await Resource.findById(id);
  if (!resource) {
    const error = new Error('Resource not found');
    error.statusCode = 404;
    throw error;
  }

  const rawType = data.resource_type || resource.resource_type;
  const normType = rawType === 'video' ? 'youtube' : rawType;
  data.resource_type = normType;

  // Handle uploaded file if present
  if (data.file) {
    data.file_url = `/uploads/resources/${data.file.filename}`;
    data.file_name = data.file.originalname;
    data.file_type = data.file.mimetype;
    data.file_size = data.file.size;
    if (normType === 'diagram') {
      data.image_url = data.file_url;
    }
  }

  if (normType === 'youtube' && data.youtube_url) {
    if (!isValidYoutubeUrl(data.youtube_url)) {
      const error = new Error('A valid YouTube URL (youtube.com or youtu.be) is required');
      error.statusCode = 400;
      throw error;
    }
    const videoId = extractYoutubeVideoId(data.youtube_url);
    if (!videoId) {
      const error = new Error('Could not extract video ID from the provided YouTube URL');
      error.statusCode = 400;
      throw error;
    }
    data.youtube_video_id = videoId;
  }

  if (normType === 'diagram' && data.image_url && !data.file) {
    if (!isValidUrl(data.image_url)) {
      const error = new Error('A valid image URL is required');
      error.statusCode = 400;
      throw error;
    }
  }

  // Remove data.file object before passing to Mongoose
  delete data.file;

  return await Resource.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true });
};

const deleteResource = async (id) => {
  const resource = await Resource.findByIdAndDelete(id);
  if (!resource) {
    const error = new Error('Resource not found');
    error.statusCode = 404;
    throw error;
  }

  // If local file was uploaded, attempt to unlink it safely
  if (resource.file_url && resource.file_url.startsWith('/uploads/resources/')) {
    try {
      const localPath = path.join(__dirname, '../../', resource.file_url);
      if (fs.existsSync(localPath)) {
        fs.unlinkSync(localPath);
      }
    } catch (err) {
      console.warn('Could not unlink resource file:', err.message);
    }
  }

  return resource;
};

module.exports = {
  getResources,
  createResource,
  updateResource,
  deleteResource,
};
