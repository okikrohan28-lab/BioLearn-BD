import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  getPapers,
  getChapters,
  getTopics,
  getTopicById,
  getResources,
  resolveFileUrl,
} from '../../services/contentService';
import { TopicExerciseSection } from '../../components/TopicExerciseSection';
import { TopicQuizSection } from '../../components/TopicQuizSection';
import { TopicVideoSection } from '../../components/TopicVideoSection';
import { ResourceViewerModal } from '../../components/ResourceViewerModal';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  FileText,
  Image as ImageIcon,
  Video as VideoIcon,
  Download,
  Eye,
  Lock,
  Sparkles,
  Layers,
  Search,
  AlertCircle,
  HelpCircle,
  FolderOpen,
  ChevronDown,
  Info,
  CheckCircle,
} from 'lucide-react';

export const LearnPage = () => {
  const { paperId: paramPaperId, chapterId: paramChapterId, topicId: paramTopicId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  // Navigation states
  const [papers, setPapers] = useState([]);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [topicDetail, setTopicDetail] = useState(null);
  const [topicResources, setTopicResources] = useState([]);

  // Sidebar & Resources state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [topicSearchQuery, setTopicSearchQuery] = useState('');
  const [resourcesExpanded, setResourcesExpanded] = useState(false);
  const [resourceTopicSelected, setResourceTopicSelected] = useState(null);
  const [selectedResourceForModal, setSelectedResourceForModal] = useState(null);

  // Loading & error states
  const [loadingPapers, setLoadingPapers] = useState(true);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [loadingTopicDetail, setLoadingTopicDetail] = useState(false);
  const [accessRestricted, setAccessRestricted] = useState(false);
  const [error, setError] = useState('');

  // Horizontal chapter scroll ref
  const chapterNavRef = useRef(null);

  // 1. Load Papers on mount
  useEffect(() => {
    let isMounted = true;
    const fetchPapers = async () => {
      setLoadingPapers(true);
      try {
        const res = await getPapers();
        const pList = res.data || [];
        if (!isMounted) return;
        setPapers(pList);

        // Determine which paper to pick
        let targetPaper = null;

        if (paramTopicId) {
          try {
            const tRes = await getTopicById(paramTopicId);
            const tData = tRes.data;
            if (tData && tData.chapter_id) {
              const chParent = tData.chapter_id;
              const pId = typeof chParent === 'object' ? chParent.paper_id : null;
              if (pId) {
                const matchedPaper = pList.find((p) => p._id === (pId._id || pId));
                if (matchedPaper) targetPaper = matchedPaper;
              }
            }
          } catch (e) {
            // fallback
          }
        }

        if (!targetPaper && paramPaperId) {
          targetPaper = pList.find((p) => p._id === paramPaperId);
        }
        if (!targetPaper) {
          const queryPaperNum = searchParams.get('paper');
          if (queryPaperNum === '2') {
            targetPaper = pList.find(
              (p) =>
                p.title.toLowerCase().includes('2nd') ||
                p.title.toLowerCase().includes('zoology')
            ) || pList[1];
          } else {
            targetPaper = pList.find(
              (p) =>
                p.title.toLowerCase().includes('1st') ||
                p.title.toLowerCase().includes('botany')
            ) || pList[0];
          }
        }
        setSelectedPaper(targetPaper || pList[0]);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load papers');
      } finally {
        if (isMounted) setLoadingPapers(false);
      }
    };
    fetchPapers();
    return () => {
      isMounted = false;
    };
  }, [paramPaperId, searchParams]);

  // 2. When Selected Paper changes, load Chapters
  useEffect(() => {
    if (!selectedPaper?._id) return;
    let isMounted = true;
    const fetchChapters = async () => {
      setLoadingChapters(true);
      try {
        const res = await getChapters(selectedPaper._id);
        const cList = (res.data || []).filter((c) => c.status === 'published');
        if (!isMounted) return;
        setChapters(cList);

        let targetChapter = null;
        if (paramChapterId) {
          targetChapter = cList.find((c) => c._id === paramChapterId);
        }
        if (!targetChapter && paramTopicId) {
          try {
            const tRes = await getTopicById(paramTopicId);
            const tCh = tRes.data?.chapter_id;
            const chId = typeof tCh === 'object' ? tCh?._id : tCh;
            if (chId) {
              targetChapter = cList.find((c) => c._id === chId);
            }
          } catch (e) {
            // fallback
          }
        }
        if (!targetChapter && cList.length > 0) {
          targetChapter = cList[0];
        }
        setSelectedChapter(targetChapter || null);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load chapters');
      } finally {
        if (isMounted) setLoadingChapters(false);
      }
    };
    fetchChapters();
    return () => {
      isMounted = false;
    };
  }, [selectedPaper?._id, paramChapterId]);

  // 3. When Selected Chapter changes, load Topics
  useEffect(() => {
    if (!selectedChapter?._id) {
      setTopics([]);
      setSelectedTopic(null);
      return;
    }
    let isMounted = true;
    const fetchTopics = async () => {
      setLoadingTopics(true);
      try {
        const res = await getTopics(selectedChapter._id);
        const tList = (res.data || []).filter((t) => t.status === 'published');
        if (!isMounted) return;
        setTopics(tList);

        let targetTopic = null;
        if (paramTopicId) {
          targetTopic = tList.find((t) => t._id === paramTopicId);
        }
        if (!targetTopic && tList.length > 0) {
          targetTopic = tList[0];
        }
        setSelectedTopic(targetTopic || null);
        setResourceTopicSelected(targetTopic?._id || (tList[0]?._id || null));
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load topics');
      } finally {
        if (isMounted) setLoadingTopics(false);
      }
    };
    fetchTopics();
    return () => {
      isMounted = false;
    };
  }, [selectedChapter?._id, paramTopicId]);

  // 4. When Selected Topic changes, load full Topic details and resources
  useEffect(() => {
    if (!selectedTopic?._id) {
      setTopicDetail(null);
      setTopicResources([]);
      return;
    }
    let isMounted = true;
    const fetchTopicData = async () => {
      setLoadingTopicDetail(true);
      setAccessRestricted(false);
      try {
        const [detailRes, resRes] = await Promise.all([
          getTopicById(selectedTopic._id),
          getResources(selectedTopic._id),
        ]);
        if (!isMounted) return;
        setTopicDetail(detailRes.data || selectedTopic);
        setTopicResources(resRes.data || []);
      } catch (err) {
        if (!isMounted) return;
        const respData = err.response?.data || {};
        const isAuthError = err.response?.status === 401 || err.status === 401;
        const isForbidden = err.response?.status === 403 || err.status === 403;
        if (isAuthError || isForbidden || respData.is_premium || respData.requires_login) {
          setAccessRestricted({
            isPremium: Boolean(respData.is_premium || selectedTopic?.access_level === 'premium'),
            requiresLogin: Boolean(respData.requires_login || isAuthError || !isAuthenticated),
            message: respData.message || (isAuthError ? 'Log in to your BioLearn BD account to access this topic.' : 'This topic requires an active BioLearn BD Premium subscription.'),
          });
        } else {
          setError(err.message || 'Failed to load topic content.');
        }
      } finally {
        if (isMounted) setLoadingTopicDetail(false);
      }
    };
    fetchTopicData();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return () => {
      isMounted = false;
    };
  }, [selectedTopic?._id]);

  // Horizontal scroll for chapter bar
  const scrollChapters = (direction) => {
    if (chapterNavRef.current) {
      const offset = direction === 'left' ? -220 : 220;
      chapterNavRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  // Previous and Next topic navigation
  const currentIndex = topics.findIndex((t) => t._id === selectedTopic?._id);
  const prevTopic = currentIndex > 0 ? topics[currentIndex - 1] : null;
  const nextTopic = currentIndex >= 0 && currentIndex < topics.length - 1 ? topics[currentIndex + 1] : null;

  // Filter topics in sidebar
  const filteredTopics = topics.filter((t) => {
    if (!topicSearchQuery.trim()) return true;
    const q = topicSearchQuery.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q))
    );
  });

  return (
    <div className="relative min-h-screen bg-[#EAF3ED] text-[#1E293B] flex flex-col">
      {/* 2. SUB HORIZONTAL CHAPTER NAVIGATION BAR */}
      <div className="sticky top-16 z-40 bg-[#134E4A] text-white shadow-md border-b border-[#0F766E]">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 flex items-center justify-between">
          {/* Scroll Left Button */}
          <button
            onClick={() => scrollChapters('left')}
            className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition shrink-0 cursor-pointer"
            title="Scroll Left"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Chapter Tabs Container */}
          <div
            ref={chapterNavRef}
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-2.5 px-1 scroll-smooth"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {loadingChapters ? (
              <div className="flex items-center gap-2 text-xs text-white/60 py-1 px-4">
                <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                <span>Loading chapters...</span>
              </div>
            ) : chapters.length === 0 ? (
              <span className="text-xs text-white/60 px-3 py-1">No chapters found for this paper.</span>
            ) : (
              chapters.map((chapter) => {
                const isActive = selectedChapter?._id === chapter._id;
                return (
                  <button
                    key={chapter._id}
                    onClick={() => {
                      setSelectedChapter(chapter);
                      setSidebarOpen(false);
                    }}
                    className={`whitespace-nowrap px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#0F766E] text-white shadow-xs border border-[#14B8A6]/40'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span>Chapter {chapter.chapter_no}</span>
                    <span className="hidden sm:inline opacity-90 truncate max-w-[140px]">
                      : {chapter.title}
                    </span>
                  </button>
                );
              })
            )}
          </div>

          {/* Scroll Right Button */}
          <button
            onClick={() => scrollChapters('right')}
            className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition shrink-0 cursor-pointer"
            title="Scroll Right"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Toggle Strip */}
      <div className="lg:hidden bg-white/90 border-b border-[#B8D8CF] px-4 py-2 flex items-center justify-between sticky top-[108px] z-30 backdrop-blur-xs">
        <button
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0F766E] px-3 py-1.5 rounded-lg bg-[#EAF3ED] border border-[#B8D8CF] cursor-pointer"
        >
          {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span>{sidebarOpen ? 'Close Topic Menu' : 'Browse Topics'}</span>
        </button>
        <div className="text-xs font-semibold text-[#134E4A] truncate max-w-[200px]">
          {selectedTopic ? `Topic ${selectedTopic.topic_no}: ${selectedTopic.title}` : 'Select Topic'}
        </div>
      </div>

      {/* MAIN CONTAINER: Left Sidebar + Central Educational Content */}
      <div className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex gap-6 items-start">
        {/* 3. LEFT TOPIC SIDEBAR */}
        <aside
          className={`w-72 shrink-0 bg-[#F5F8F4] border border-[#B8D8CF] rounded-2xl shadow-sm flex flex-col max-h-[calc(100vh-140px)] sticky top-28 overflow-hidden transition-all duration-200 ${
            sidebarOpen
              ? 'fixed inset-y-24 left-4 right-4 z-50 w-auto max-h-[85vh] bg-white'
              : 'hidden lg:flex'
          }`}
        >
          {/* Chapter Header in Sidebar */}
          <div className="p-4 border-b border-[#DCEAE3] bg-white">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                {selectedPaper?.title || 'Biology Paper'}
              </span>
              {sidebarOpen && (
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="lg:hidden p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <h3 className="text-sm font-bold text-[#134E4A] font-['Poppins'] line-clamp-2 mt-0.5">
              {selectedChapter ? `Chapter ${selectedChapter.chapter_no}: ${selectedChapter.title}` : 'Chapters'}
            </h3>

            {/* Quick Topic Search */}
            <div className="mt-3 relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Filter topics..."
                value={topicSearchQuery}
                onChange={(e) => setTopicSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#B8D8CF] bg-[#EAF3ED]/60 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
              />
            </div>
          </div>

          {/* Topics List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            <div className="px-3 py-1 text-[10px] uppercase font-bold text-[#475569] tracking-wider">
              Topics ({filteredTopics.length})
            </div>

            {loadingTopics ? (
              <div className="p-4 space-y-2">
                <div className="h-4 bg-slate-200 rounded animate-pulse" />
                <div className="h-4 bg-slate-200 rounded animate-pulse" />
                <div className="h-4 bg-slate-200 rounded animate-pulse" />
              </div>
            ) : filteredTopics.length === 0 ? (
              <div className="p-4 text-center text-xs text-[#475569]">No topics available.</div>
            ) : (
              filteredTopics.map((topic) => {
                const isActive = selectedTopic?._id === topic._id;
                return (
                  <button
                    key={topic._id}
                    onClick={() => {
                      setSelectedTopic(topic);
                      setSidebarOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition cursor-pointer flex items-center justify-between group ${
                      isActive
                        ? 'bg-[#0F766E] text-white shadow-xs'
                        : 'text-[#1E293B] hover:bg-[#EAF3ED] hover:text-[#0F766E]'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <span
                        className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 font-bold ${
                          isActive ? 'bg-white/20 text-white' : 'bg-[#0F766E]/10 text-[#0F766E]'
                        }`}
                      >
                        {topic.topic_no}
                      </span>
                      <span className="truncate">{topic.title}</span>
                    </div>

                    {topic.access_level === 'premium' && (
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9px] font-bold uppercase tracking-wider shrink-0 ${
                          isActive ? 'bg-amber-400 text-amber-950' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        Pro
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* 4. COLLAPSIBLE RESOURCES MENU AT BOTTOM OF SIDEBAR */}
          <div className="border-t border-[#DCEAE3] bg-white">
            <button
              onClick={() => setResourcesExpanded((prev) => !prev)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold text-[#134E4A] hover:bg-[#EAF3ED] transition cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-[#0F766E]" />
                <span>Topic Resources</span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#0F766E] transition-transform duration-200 ${
                  resourcesExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>

            {resourcesExpanded && (
              <div className="p-3 bg-[#F5F8F4] border-t border-[#EAF3ED] max-h-56 overflow-y-auto space-y-2 animate-in fade-in duration-150">
                <div className="text-[10px] font-semibold text-[#475569] uppercase tracking-wider px-1">
                  Topic Attachments
                </div>
                {topicResources.length === 0 ? (
                  <p className="text-[11px] text-[#475569] px-1 italic">
                    No learning attachments for this topic.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {topicResources.map((res) => {
                      const isDiagram = res.resource_type === 'diagram';
                      const isVideo = res.resource_type === 'youtube' || res.resource_type === 'video';
                      const isDoc = !isDiagram && !isVideo;

                      return (
                        <div
                          key={res._id}
                          onClick={() => setSelectedResourceForModal(res)}
                          className="p-2 rounded-lg bg-white border border-[#B8D8CF] hover:border-[#0F766E] flex items-center justify-between gap-2 text-xs transition cursor-pointer hover:shadow-xs group"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {isDiagram ? (
                              <ImageIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                            ) : isVideo ? (
                              <VideoIcon className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                            ) : (
                              <FileText className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                            )}
                            <span className="truncate font-medium text-[#134E4A] group-hover:text-[#0F766E]">
                              {res.title}
                            </span>
                          </div>
                          <span className="text-[10px] uppercase font-bold text-[#0F766E] bg-[#EAF3ED] px-1.5 py-0.5 rounded shrink-0">
                            View
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </aside>

        {/* 5. CENTRAL EDUCATIONAL CONTENT AREA */}
        <main className="flex-1 min-w-0 space-y-8">
          {/* Top Reading Navigation Bar */}
          <div className="rounded-2xl border border-[#B8D8CF] bg-white p-4 sm:p-5 shadow-xs flex flex-wrap items-center justify-between gap-4">
            {/* Breadcrumb Info */}
            <div>
              <div className="flex items-center gap-2 text-xs text-[#475569] mb-1">
                <span>{selectedPaper?.title || 'Biology'}</span>
                <span>&rsaquo;</span>
                <span>Chapter {selectedChapter?.chapter_no}</span>
                <span>&rsaquo;</span>
                <span className="font-semibold text-[#0F766E]">
                  Topic {selectedTopic?.topic_no}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#134E4A] font-['Poppins']">
                {selectedTopic?.title || 'Biology Learning Topic'}
              </h1>
            </div>

            {/* Previous & Next Buttons (W3Schools Style) */}
            <div className="flex items-center gap-2">
              <button
                disabled={!prevTopic}
                onClick={() => prevTopic && setSelectedTopic(prevTopic)}
                className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-bold rounded-xl border border-[#B8D8CF] bg-[#F5F8F4] text-[#134E4A] hover:bg-[#EAF3ED] disabled:opacity-40 transition cursor-pointer disabled:cursor-not-allowed shadow-xs"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                disabled={!nextTopic}
                onClick={() => nextTopic && setSelectedTopic(nextTopic)}
                className="inline-flex items-center gap-1 px-4 py-1.5 text-xs font-bold rounded-xl text-white bg-[#0F766E] hover:bg-[#134E4A] disabled:opacity-40 transition cursor-pointer disabled:cursor-not-allowed shadow-xs"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Access Restriction Notice: distinguishes between Login Required and Premium Subscription */}
          {accessRestricted ? (
            <div
              className={`rounded-3xl border p-8 text-center space-y-4 shadow-sm ${
                accessRestricted.isPremium && isAuthenticated
                  ? 'border-amber-300 bg-amber-50/70'
                  : 'border-[#B8D8CF] bg-[#F5F8F4]'
              }`}
            >
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center mx-auto shadow-xs ${
                  accessRestricted.isPremium && isAuthenticated
                    ? 'bg-amber-200 text-amber-800'
                    : 'bg-[#DCEAE3] text-[#0F766E]'
                }`}
              >
                <Lock className="w-7 h-7" />
              </div>
              <div className="max-w-md mx-auto space-y-1.5">
                <h3
                  className={`text-lg font-bold font-['Poppins'] ${
                    accessRestricted.isPremium && isAuthenticated ? 'text-amber-950' : 'text-[#134E4A]'
                  }`}
                >
                  {accessRestricted.isPremium && isAuthenticated
                    ? 'BioLearn BD Premium Exclusive Topic'
                    : 'Login Required'}
                </h3>
                <p
                  className={`text-xs leading-relaxed ${
                    accessRestricted.isPremium && isAuthenticated ? 'text-amber-800' : 'text-[#475569]'
                  }`}
                >
                  {accessRestricted.isPremium && isAuthenticated
                    ? 'This topic contains advanced admission-level explanations and requires an active BioLearn BD Premium subscription.'
                    : 'Log in to your BioLearn BD account to access this topic.'}
                </p>
              </div>

              <div className="pt-2 flex items-center justify-center gap-3">
                {accessRestricted.isPremium && isAuthenticated ? (
                  <Link
                    to="/premium"
                    className="px-6 py-2.5 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-md inline-flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Activate Premium (99 BDT)</span>
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      state={{ from: { pathname: `/learn/${selectedPaper?._id}/${selectedChapter?._id}/${selectedTopic?._id}` } }}
                      className="px-5 py-2.5 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-md"
                    >
                      Log In
                    </Link>
                    <Link
                      to="/register"
                      className="px-5 py-2.5 rounded-xl text-xs font-bold bg-white text-[#0F766E] border border-[#0F766E] hover:bg-[#EAF3ED] transition shadow-xs"
                    >
                      Create Free Account
                    </Link>
                  </>
                )}
              </div>
            </div>
          ) : loadingTopicDetail ? (
            /* Loading State */
            <div className="p-8 rounded-3xl border border-[#B8D8CF] bg-white space-y-6 animate-pulse">
              <div className="h-6 w-3/4 bg-slate-200 rounded" />
              <div className="h-20 bg-slate-100 rounded-xl" />
              <div className="h-40 bg-slate-100 rounded-xl" />
              <div className="h-48 bg-slate-200 rounded-2xl" />
            </div>
          ) : !selectedTopic ? (
            /* Empty State */
            <div className="p-12 text-center rounded-3xl border border-[#B8D8CF] bg-white space-y-3">
              <BookOpen className="w-12 h-12 text-[#8BBDB0] mx-auto" />
              <h3 className="text-base font-bold text-[#134E4A]">No Topic Selected</h3>
              <p className="text-xs text-[#475569]">Please select a chapter and topic from the navigation.</p>
            </div>
          ) : (
            /* Actual Topic Content */
            <div className="space-y-8">
              {/* 1. TOPIC INTRODUCTION */}
              {(topicDetail?.introduction || topicDetail?.description) && (
                <div className="p-5 sm:p-6 rounded-2xl border border-[#8BBDB0] bg-white space-y-2 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" />
                    <span>Topic Overview & Objective</span>
                  </div>
                  <p className="text-sm text-[#1E293B] leading-relaxed font-medium">
                    {topicDetail?.introduction || topicDetail?.description}
                  </p>
                </div>
              )}

              {/* 2. DETAILED EXPLANATION & RICH CONTENT BLOCKS */}
              <div className="rounded-3xl border border-[#B8D8CF] bg-white p-6 sm:p-8 space-y-6 shadow-xs leading-relaxed text-[#1E293B]">
                {/* If Topic has Structured Content Blocks */}
                {Array.isArray(topicDetail?.content_blocks) && topicDetail.content_blocks.length > 0 ? (
                  topicDetail.content_blocks
                    .slice()
                    .sort((a, b) => (a.order || 0) - (b.order || 0))
                    .map((block, idx) => {
                      if (block.block_type === 'heading') {
                        return (
                          <h2
                            key={idx}
                            className="text-xl sm:text-2xl font-extrabold text-[#134E4A] font-['Poppins'] pt-2 border-b border-[#DCEAE3] pb-2"
                          >
                            {block.content}
                          </h2>
                        );
                      }
                      if (block.block_type === 'subheading') {
                        return (
                          <h3
                            key={idx}
                            className="text-base sm:text-lg font-bold text-[#0F766E] font-['Poppins'] pt-1"
                          >
                            {block.content}
                          </h3>
                        );
                      }
                      if (block.block_type === 'paragraph') {
                        return (
                          <p key={idx} className="text-sm sm:text-base leading-relaxed text-[#1E293B]">
                            {block.content}
                          </p>
                        );
                      }
                      if (block.block_type === 'note') {
                        return (
                          <div
                            key={idx}
                            className="p-4 rounded-xl border border-[#0F766E]/30 bg-[#EAF3ED] text-xs sm:text-sm text-[#134E4A] leading-relaxed flex items-start gap-3 shadow-2xs"
                          >
                            <Sparkles className="w-5 h-5 text-[#0F766E] shrink-0 mt-0.5" />
                            <div>{block.content}</div>
                          </div>
                        );
                      }
                      if (block.block_type === 'image') {
                        const imgUrl = resolveFileUrl(block.image_url);
                        return (
                          <div
                            key={idx}
                            className="my-4 rounded-2xl overflow-hidden border border-[#B8D8CF] bg-[#F5F8F4] p-3 shadow-xs"
                          >
                            <img
                              src={imgUrl}
                              alt={block.image_caption || 'Biology Diagram'}
                              onClick={() =>
                                setSelectedResourceForModal({
                                  title: block.image_caption || 'Diagram',
                                  file_url: imgUrl,
                                  resource_type: 'diagram',
                                })
                              }
                              className="max-h-[460px] w-auto mx-auto object-contain rounded-xl hover:scale-[1.01] transition-transform duration-200 cursor-pointer"
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                            {block.image_caption && (
                              <p className="text-center text-xs text-[#475569] font-medium mt-2.5 italic">
                                {block.image_caption}
                              </p>
                            )}
                          </div>
                        );
                      }
                      if (block.block_type === 'table') {
                        return (
                          <div key={idx} className="my-4 overflow-x-auto rounded-xl border border-[#B8D8CF]">
                            {block.content && (
                              <div className="px-4 py-2 bg-[#EAF3ED] font-bold text-xs text-[#134E4A] border-b border-[#B8D8CF]">
                                {block.content}
                              </div>
                            )}
                            <table className="w-full text-left text-xs">
                              {Array.isArray(block.table_headers) && block.table_headers.length > 0 && (
                                <thead className="bg-[#DCEAE3] text-[#134E4A] font-bold">
                                  <tr>
                                    {block.table_headers.map((h, hIdx) => (
                                      <th key={hIdx} className="px-4 py-2.5 border-b border-[#B8D8CF]">
                                        {h}
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                              )}
                              <tbody className="divide-y divide-[#EAF3ED]">
                                {Array.isArray(block.table_rows) &&
                                  block.table_rows.map((row, rIdx) => (
                                    <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-[#F5F8F4]'}>
                                      {Array.isArray(row) ? (
                                        row.map((cell, cIdx) => (
                                          <td key={cIdx} className="px-4 py-2 text-[#1E293B]">
                                            {cell}
                                          </td>
                                        ))
                                      ) : (
                                        <td className="px-4 py-2">{row}</td>
                                      )}
                                    </tr>
                                  ))}
                              </tbody>
                            </table>
                          </div>
                        );
                      }
                      if (block.block_type === 'list') {
                        return (
                          <ul key={idx} className="list-disc pl-5 space-y-1.5 text-sm sm:text-base text-[#1E293B]">
                            {Array.isArray(block.list_items) &&
                              block.list_items.map((li, lIdx) => <li key={lIdx}>{li}</li>)}
                          </ul>
                        );
                      }
                      return null;
                    })
                ) : (
                  /* Fallback rich_content or description */
                  <div className="space-y-4">
                    <p className="text-base leading-relaxed text-[#1E293B] whitespace-pre-line">
                      {topicDetail?.rich_content ||
                        topicDetail?.description ||
                        'Educational notes and explanation for this topic are being compiled.'}
                    </p>
                  </div>
                )}
              </div>

              {/* 3. MCQ EXERCISE SECTION ("TEST YOURSELF WITH EXERCISES") */}
              <TopicExerciseSection
                topicId={selectedTopic._id}
                topicTitle={selectedTopic.title}
              />

              {/* 4. TOPIC QUIZ SECTION ("TEST YOUR KNOWLEDGE") */}
              <TopicQuizSection
                topicId={selectedTopic._id}
                topicTitle={selectedTopic.title}
              />

              {/* 5. YOUTUBE VIDEO SECTION */}
              <TopicVideoSection
                topic={topicDetail}
                videoResources={topicResources}
              />

              {/* BOTTOM PREV & NEXT NAVIGATION */}
              <div className="border-t border-[#B8D8CF] pt-6 flex items-center justify-between gap-4">
                {prevTopic ? (
                  <button
                    onClick={() => setSelectedTopic(prevTopic)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#B8D8CF] bg-white text-[#134E4A] hover:bg-[#EAF3ED] text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>Previous: {prevTopic.title}</span>
                  </button>
                ) : (
                  <div />
                )}

                {nextTopic ? (
                  <button
                    onClick={() => setSelectedTopic(nextTopic)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] text-white hover:bg-[#134E4A] text-xs font-bold transition shadow-md cursor-pointer ml-auto"
                  >
                    <span>Next: {nextTopic.title}</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div />
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Global Resource Viewer Modal (Images Fullscreen, PDFs, Word, Video) */}
      <ResourceViewerModal
        resource={selectedResourceForModal}
        isOpen={!!selectedResourceForModal}
        onClose={() => setSelectedResourceForModal(null)}
      />
    </div>
  );
};
