const extractYoutubeId = (url) => {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  return match ? match[1] : null;
};

const getYoutubeThumbnail = (url, customThumbnail = '') => {
  if (customThumbnail && customThumbnail.trim()) {
    return customThumbnail.trim();
  }
  const videoId = extractYoutubeId(url);
  if (videoId) {
    return `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`;
  }
  return '';
};

module.exports = {
  extractYoutubeId,
  getYoutubeThumbnail,
};
