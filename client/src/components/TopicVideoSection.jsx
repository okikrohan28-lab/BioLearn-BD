import { useState } from 'react';
import { Play, Video as VideoIcon, ExternalLink, X } from 'lucide-react';
import { resolveFileUrl } from '../services/contentService';

export const TopicVideoSection = ({ topic, videoResources = [] }) => {
  const [isPlaying, setIsPlaying] = useState(false);

  // Extract from topic fields first, or fallback to first video resource
  const directUrl = topic?.youtube_url;
  const fallbackResource = videoResources.find(
    (r) => r.resource_type === 'youtube' || r.resource_type === 'video' || r.youtube_url
  );

  const activeUrl = directUrl || fallbackResource?.youtube_url;
  const videoTitle =
    topic?.video_title || fallbackResource?.title || `${topic?.title || 'Topic'} Video Lesson`;

  if (!activeUrl) return null;

  const extractYoutubeId = (url) => {
    if (!url) return null;
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : null;
  };

  const videoId = topic?.youtube_video_id || extractYoutubeId(activeUrl);

  const thumbnail =
    topic?.video_thumbnail ||
    (videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null);

  return (
    <section className="rounded-2xl border border-[#8BBDB0] bg-[#F5F8F4] p-5 sm:p-7 space-y-4 shadow-xs">
      <div className="border-b border-[#DCEAE3] pb-3 flex items-center justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#DCEAE3] text-[#0F766E] mb-1">
            <VideoIcon className="w-3.5 h-3.5" />
            <span>Interactive Video Tutorial</span>
          </div>
          <h3 className="text-xl font-extrabold text-[#134E4A] font-['Poppins']">
            {videoTitle}
          </h3>
        </div>

        {isPlaying && (
          <button
            onClick={() => setIsPlaying(false)}
            className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-[#B8D8CF] bg-white text-[#475569] hover:bg-[#EAF3ED] transition cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close Player</span>
          </button>
        )}
      </div>

      {isPlaying ? (
        <div className="relative w-full rounded-2xl overflow-hidden shadow-lg border border-[#B8D8CF] bg-black aspect-video">
          {videoId ? (
            <iframe
              className="absolute inset-0 w-full h-full"
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`}
              title={videoTitle}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <video controls src={resolveFileUrl(activeUrl)} className="w-full h-full" autoPlay />
          )}
        </div>
      ) : (
        <div
          onClick={() => setIsPlaying(true)}
          className="group relative rounded-2xl overflow-hidden border border-[#B8D8CF] bg-slate-900 aspect-video max-h-[420px] flex items-center justify-center cursor-pointer shadow-md"
        >
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={videoTitle}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-80"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-tr from-[#134E4A] to-[#0F766E] flex items-center justify-center" />
          )}

          {/* Dark Overlay with Play Button */}
          <div className="absolute inset-0 bg-black/35 group-hover:bg-black/20 transition-colors flex flex-col items-center justify-center gap-3">
            <div className="w-16 h-16 rounded-full bg-[#0F766E] text-white flex items-center justify-center shadow-xl group-hover:scale-110 group-hover:bg-[#14B8A6] transition-transform duration-200">
              <Play className="w-7 h-7 fill-current ml-1" />
            </div>
            <div className="text-center px-4">
              <span className="inline-block px-4 py-1.5 rounded-full text-xs font-bold text-white bg-black/60 backdrop-blur-xs shadow-xs">
                Watch Video Lesson
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
