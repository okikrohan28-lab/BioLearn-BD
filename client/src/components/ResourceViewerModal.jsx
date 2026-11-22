import { useState, useEffect } from 'react';
import {
  X,
  Download,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Minimize2,
  FileText,
  Image as ImageIcon,
  Video as VideoIcon,
  ExternalLink,
  File,
  AlertCircle,
  RotateCcw,
} from 'lucide-react';
import { resolveFileUrl } from '../services/contentService';

export const ResourceViewerModal = ({ resource, isOpen, onClose }) => {
  const [zoom, setZoom] = useState(1);
  const [imageError, setImageError] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setZoom(1);
    setImageError(false);
    setIsFullscreen(false);
  }, [resource, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !resource) return null;

  const rawUrl = resource.file_url || resource.image_url || resource.youtube_url;
  const fileUrl = resolveFileUrl(rawUrl);
  const fileName = resource.file_name || resource.title || 'resource';
  const type = resource.resource_type || (resource.file_type?.includes('image') ? 'diagram' : 'note');

  const isPdf =
    resource.file_type === 'application/pdf' ||
    fileName.toLowerCase().endsWith('.pdf') ||
    (fileUrl && fileUrl.toLowerCase().endsWith('.pdf'));

  const isWord =
    resource.file_type?.includes('word') ||
    fileName.toLowerCase().endsWith('.doc') ||
    fileName.toLowerCase().endsWith('.docx');

  const isImage =
    type === 'diagram' ||
    resource.file_type?.includes('image') ||
    /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(fileName) ||
    /\.(jpg|jpeg|png|webp|gif|svg)$/i.test(fileUrl);

  const isVideo = type === 'youtube' || type === 'video' || resource.youtube_url;

  const extractYoutubeId = (url) => {
    if (!url) return null;
    const match = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|v\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : null;
  };

  const videoId = isVideo ? extractYoutubeId(resource.youtube_url || fileUrl) : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        className={`relative w-full ${
          isFullscreen ? 'max-w-[98vw] h-[96vh]' : 'max-w-5xl max-h-[92vh]'
        } bg-[#F5F8F4] border border-[#8BBDB0] rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all duration-200`}
        style={{ color: '#1E293B' }}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#B8D8CF] bg-white/95">
          <div className="flex items-center gap-2.5 min-w-0 pr-4">
            <div className="w-8 h-8 rounded-lg bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center shrink-0">
              {isImage ? (
                <ImageIcon className="w-4 h-4" />
              ) : isVideo ? (
                <VideoIcon className="w-4 h-4" />
              ) : (
                <FileText className="w-4 h-4" />
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold truncate text-[#134E4A] font-['Poppins']">
                {resource.title}
              </h3>
              <p className="text-[11px] font-semibold text-[#0F766E] truncate">
                {isImage
                  ? 'Biological Diagram'
                  : isVideo
                  ? 'Video Lesson'
                  : isPdf
                  ? 'PDF Document'
                  : isWord
                  ? 'Word Document'
                  : 'Study Note'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isImage && !imageError && (
              <div className="hidden sm:flex items-center gap-1 bg-[#EAF3ED] rounded-lg p-1 border border-[#B8D8CF]">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.25).toFixed(2)))}
                  className="p-1 rounded hover:bg-white text-[#0F766E] transition cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-semibold text-[#0F766E] px-1.5 min-w-[3rem] text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(3, +(z + 0.25).toFixed(2)))}
                  className="p-1 rounded hover:bg-white text-[#0F766E] transition cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="p-1 rounded hover:bg-white text-[#0F766E] transition cursor-pointer text-[10px] font-bold"
                  title="Reset Zoom"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {isImage && (
              <button
                type="button"
                onClick={() => setIsFullscreen((prev) => !prev)}
                className="hidden sm:inline-flex p-1.5 rounded-lg text-[#475569] hover:text-[#0F766E] hover:bg-[#EAF3ED] border border-[#B8D8CF] transition cursor-pointer"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>
            )}

            {fileUrl && !isVideo && (
              <a
                href={fileUrl}
                download={fileName}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
                title="Download file to computer"
              >
                <Download className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Download</span>
              </a>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-[#475569] hover:text-[#134E4A] hover:bg-white border border-[#B8D8CF] transition cursor-pointer"
              title="Close (ESC)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-[#EAF3ED]/60 min-h-[320px]">
          {isImage ? (
            imageError ? (
              <div className="p-8 text-center bg-white rounded-2xl border border-rose-200 max-w-md space-y-3 shadow-sm">
                <AlertCircle className="w-10 h-10 text-rose-500 mx-auto" />
                <h4 className="font-bold text-sm text-[#134E4A]">Image Preview Unavailable</h4>
                <p className="text-xs text-[#475569]">
                  The uploaded image file could not be rendered directly in the browser. You can still download the original file to view it on your device.
                </p>
                {fileUrl && (
                  <a
                    href={fileUrl}
                    download={fileName}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download File</span>
                  </a>
                )}
              </div>
            ) : (
              <div className="overflow-auto max-h-[78vh] w-full flex items-center justify-center p-2">
                <img
                  src={fileUrl}
                  alt={resource.title}
                  onError={() => setImageError(true)}
                  style={{ transform: `scale(${zoom})`, transformOrigin: 'center center' }}
                  className="max-h-[72vh] max-w-full object-contain rounded-lg transition-transform duration-150 shadow-md border border-[#B8D8CF] bg-white"
                />
              </div>
            )
          ) : isPdf ? (
            <div className="w-full h-[76vh] flex flex-col rounded-lg overflow-hidden border border-[#B8D8CF] bg-white shadow-sm">
              <div className="px-4 py-2 bg-slate-100 border-b border-slate-200 flex items-center justify-between text-xs text-[#475569]">
                <span>Embedded PDF Viewer</span>
                <a
                  href={fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#0F766E] font-semibold hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open in New Tab</span>
                </a>
              </div>
              <iframe
                src={`${fileUrl}#toolbar=1`}
                title={resource.title}
                className="w-full flex-1 border-0"
              />
            </div>
          ) : isVideo ? (
            <div className="w-full max-w-3xl aspect-video rounded-xl overflow-hidden shadow-lg border border-[#B8D8CF] bg-black">
              {videoId ? (
                <iframe
                  className="w-full h-full"
                  src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
                  title={resource.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <video controls src={fileUrl} className="w-full h-full" autoPlay />
              )}
            </div>
          ) : isWord ? (
            <div className="text-center p-8 bg-white rounded-2xl border border-[#B8D8CF] max-w-md space-y-4 shadow-sm">
              <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-700 flex items-center justify-center mx-auto">
                <File className="w-8 h-8" />
              </div>
              <div>
                <h4 className="font-bold text-base text-[#134E4A]">{resource.title}</h4>
                <p className="text-xs text-[#475569] mt-1">
                  Microsoft Word document format (.doc, .docx). Direct in-browser document preview is not supported for native Word binaries.
                </p>
              </div>
              <a
                href={fileUrl}
                download={fileName}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-md"
              >
                <Download className="w-4 h-4" />
                <span>Download Word Document</span>
              </a>
            </div>
          ) : (
            <div className="text-center p-6 bg-white rounded-xl border border-[#B8D8CF] max-w-md">
              <p className="text-sm text-[#1E293B]">{resource.content || 'No text content available.'}</p>
            </div>
          )}
        </div>

        {/* Footer Notes if any */}
        {resource.content && (isImage || isPdf || isVideo) && (
          <div className="px-5 py-2.5 bg-white border-t border-[#B8D8CF] text-xs text-[#475569] max-h-24 overflow-y-auto">
            <span className="font-semibold text-[#134E4A]">Description: </span>
            {resource.content}
          </div>
        )}
      </div>
    </div>
  );
};
