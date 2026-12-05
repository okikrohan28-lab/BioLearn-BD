const Resource = require('../models/Resource');

const extractYoutubeVideoId = (url) => {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
};

const isValidYoutubeUrl = (url) => /^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\/.+/.test(url);

const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Abstract Creator in the Factory Method pattern for Learning Resources.
 */
class ResourceCreator {
  // Factory method to be overridden by concrete resource creators
  buildPayload(_data, _fileMeta) {
    throw new Error('buildPayload() must be implemented by a concrete ResourceCreator');
  }

  extractFileMeta(data) {
    if (data.file) {
      return {
        file_url: `/uploads/resources/${data.file.filename}`,
        file_name: data.file.originalname,
        file_type: data.file.mimetype,
        file_size: data.file.size,
      };
    }
    return {
      file_url: data.file_url || '',
      file_name: data.file_name || '',
      file_type: data.file_type || '',
      file_size: data.file_size || 0,
    };
  }

  async create(data) {
    const fileMeta = this.extractFileMeta(data);
    const payload = this.buildPayload(data, fileMeta);
    return await Resource.create(payload);
  }
}

class YoutubeResourceCreator extends ResourceCreator {
  buildPayload(data) {
    const { topic_id, title, youtube_url, order, status } = data;
    if (!youtube_url || !isValidYoutubeUrl(youtube_url)) {
      const error = new Error('A valid YouTube URL (youtube.com or youtu.be) is required for video resources');
      error.statusCode = 400;
      throw error;
    }
    const videoId = extractYoutubeVideoId(youtube_url);
    if (!videoId) {
      const error = new Error('Could not extract video ID from the provided YouTube URL');
      error.statusCode = 400;
      throw error;
    }
    return {
      topic_id,
      resource_type: 'youtube',
      title,
      youtube_url,
      youtube_video_id: videoId,
      order: order || 0,
      status: status || 'published',
    };
  }
}

class DiagramResourceCreator extends ResourceCreator {
  buildPayload(data, fileMeta) {
    const { topic_id, title, image_url, order, status } = data;
    const finalImageUrl = fileMeta.file_url || image_url;
    if (!finalImageUrl) {
      const error = new Error('Please upload an image file (JPEG, PNG) or provide an image URL for the diagram');
      error.statusCode = 400;
      throw error;
    }
    if (!fileMeta.file_url && image_url && !isValidUrl(image_url)) {
      const error = new Error('A valid image URL is required for diagram resources');
      error.statusCode = 400;
      throw error;
    }
    return {
      topic_id,
      resource_type: 'diagram',
      title,
      image_url: finalImageUrl,
      ...fileMeta,
      order: order || 0,
      status: status || 'published',
    };
  }
}

class NoteResourceCreator extends ResourceCreator {
  buildPayload(data, fileMeta) {
    const { topic_id, title, content, order, status } = data;
    return {
      topic_id,
      resource_type: 'note',
      title,
      content: content || '',
      ...fileMeta,
      order: order || 0,
      status: status || 'published',
    };
  }
}

class ResourceCreatorFactory {
  static getCreator(resourceType) {
    const normType = resourceType === 'video' ? 'youtube' : resourceType;
    switch (normType) {
      case 'youtube':
        return new YoutubeResourceCreator();
      case 'diagram':
        return new DiagramResourceCreator();
      case 'note':
      default:
        return new NoteResourceCreator();
    }
  }
}

module.exports = {
  ResourceCreator,
  YoutubeResourceCreator,
  DiagramResourceCreator,
  NoteResourceCreator,
  ResourceCreatorFactory,
  extractYoutubeVideoId,
  isValidYoutubeUrl,
  isValidUrl,
};
