import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  getPapers,
  getChapters,
  getTopics,
  getTopicById,
  getSubtopics,
  getResources,
  resolveFileUrl,
} from '../../services/contentService';
import { TopicExerciseSection } from '../../components/TopicExerciseSection';
import { TopicQuizSection } from '../../components/TopicQuizSection';
import { TopicVideoSection } from '../../components/TopicVideoSection';
import { ResourceViewerModal } from '../../components/ResourceViewerModal';
import {
  getContentLanguage,
  setContentLanguage,
  splitBilingualTitle,
  translateText,
  getTopicContentTranslation,
  toBanglaNumber,
} from '../../utils/contentLanguage';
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
  CheckCircle2,
  ExternalLink,
} from 'lucide-react';

export const LearnPage = () => {
  const { paperId: paramPaperId, chapterId: paramChapterId, topicId: paramTopicId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  // Content Language State ('en' or 'bn')
  const [contentLang, setContentLang] = useState(getContentLanguage());

  // Navigation states
  const [papers, setPapers] = useState([]);
  const [selectedPaper, setSelectedPaper] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [topics, setTopics] = useState([]);
  const [subtopicsByTopicId, setSubtopicsByTopicId] = useState({});
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [topicDetail, setTopicDetail] = useState(null);
  const [topicResources, setTopicResources] = useState([]);

  // Hierarchical Sidebar Expansions (W3Schools Style)
  const [expandedChapterExercises, setExpandedChapterExercises] = useState(false);
  const [expandedTopicExercises, setExpandedTopicExercises] = useState({});
  const [expandedSubtopics, setExpandedSubtopics] = useState({});
  const [expandedSubtopicExercises, setExpandedSubtopicExercises] = useState({});

  // Active exercise view filter: null (full content), or 'mcq', 'short'
  const [activeExerciseTab, setActiveExerciseTab] = useState('all');

  // Sidebar & Resources state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [topicSearchQuery, setTopicSearchQuery] = useState('');
  const [resourcesExpanded, setResourcesExpanded] = useState(false);
  const [selectedResourceForModal, setSelectedResourceForModal] = useState(null);

  // Loading & error states
  const [loadingPapers, setLoadingPapers] = useState(true);
  const [loadingChapters, setLoadingChapters] = useState(false);
  const [loadingTopics, setLoadingTopics] = useState(false);
  const [loadingTopicDetail, setLoadingTopicDetail] = useState(false);
  const [error, setError] = useState('');

  // Horizontal chapter scroll ref
  const chapterNavRef = useRef(null);
  const exerciseSectionRef = useRef(null);

  const handleContentLangToggle = (lang) => {
    setContentLang(lang);
    setContentLanguage(lang);
  };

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
          } catch (e) {}
        }

        if (!targetPaper && paramPaperId) {
          targetPaper = pList.find((p) => p._id === paramPaperId);
        }
        if (!targetPaper) {
          const queryPaperNum = searchParams.get('paper');
          if (queryPaperNum === '2') {
            targetPaper =
              pList.find(
                (p) =>
                  p.title.toLowerCase().includes('2nd') ||
                  p.title.toLowerCase().includes('zoology')
              ) || pList[1];
          } else {
            targetPaper =
              pList.find(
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
    if (!selectedPaper?._id) {
      setChapters([]);
      setSelectedChapter(null);
      return;
    }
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
          } catch (e) {}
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

        // Fetch DB subtopics for all topics in this chapter
        const subMap = {};
        await Promise.all(
          tList.map(async (tp) => {
            try {
              const sRes = await getSubtopics(tp._id);
              subMap[tp._id] = (sRes.data || []).filter((s) => s.status === 'published');
            } catch {
              subMap[tp._id] = [];
            }
          })
        );
        if (isMounted) setSubtopicsByTopicId(subMap);

        let targetTopic = null;
        if (paramTopicId) {
          targetTopic = tList.find((t) => t._id === paramTopicId);
        }
        if (!targetTopic && tList.length > 0) {
          targetTopic = tList[0];
        }
        setSelectedTopic(targetTopic || null);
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

  // 4. When Selected Topic changes, load Topic details and resources (All Chapters/Topics Free!)
  useEffect(() => {
    if (!selectedTopic?._id) {
      setTopicDetail(null);
      setTopicResources([]);
      return;
    }
    let isMounted = true;
    const fetchTopicData = async () => {
      setLoadingTopicDetail(true);
      try {
        const [detailRes, resRes] = await Promise.all([
          getTopicById(selectedTopic._id),
          getResources(selectedTopic._id),
        ]);
        if (!isMounted) return;
        setTopicDetail(detailRes.data || selectedTopic);
        setTopicResources(resRes.data || []);
      } catch (err) {
        if (isMounted) setError(err.message || 'Failed to load topic content.');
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
  const nextTopic =
    currentIndex >= 0 && currentIndex < topics.length - 1 ? topics[currentIndex + 1] : null;

  // Filter topics in sidebar
  const filteredTopics = topics.filter((t) => {
    if (!topicSearchQuery.trim()) return true;
    const q = topicSearchQuery.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      (t.description && t.description.toLowerCase().includes(q))
    );
  });

  // Get translated curriculum data for currently selected topic
  const topicTranslation = selectedTopic
    ? getTopicContentTranslation(selectedTopic.title, contentLang)
    : null;

  // Determine subtopics for a topic (real DB subtopics first, then translation dictionary or content block subheadings)
  const getSubtopicsForTopic = (t) => {
    if (!t) return [];
    const dbSubs = subtopicsByTopicId[t._id];
    if (Array.isArray(dbSubs) && dbSubs.length > 0) {
      return dbSubs.map((s) => ({
        id: s._id,
        _id: s._id,
        subtopic_no: s.subtopic_no,
        title: s.title,
        description: s.description,
        content_blocks: s.content_blocks,
        isDbSubtopic: true,
      }));
    }
    const tTrans = getTopicContentTranslation(t.title, contentLang);
    if (tTrans?.subtopics && tTrans.subtopics.length > 0) {
      return tTrans.subtopics;
    }
    const blocks =
      t._id === selectedTopic?._id
        ? topicDetail?.content_blocks
        : t.content_blocks;
    if (blocks && Array.isArray(blocks) && blocks.length > 0) {
      const subheadings = blocks
        .filter((b) => b && b.block_type === 'subheading')
        .map((b, i) => ({
          id: `sub-${t._id || 't'}-${i}`,
          title: b.content,
        }));
      if (subheadings.length > 0) return subheadings;
    }
    return [
      {
        id: `sub-default-${t._id || 't'}-1`,
        title:
          contentLang === 'bn'
            ? 'মৌলিক তত্ত্ব ও বৈশিষ্ট্য'
            : 'Fundamental Concepts & Features',
      },
      {
        id: `sub-default-${t._id || 't'}-2`,
        title:
          contentLang === 'bn'
            ? 'কার্যপ্রণালী ও জীবতাত্ত্বিক গুরুত্ব'
            : 'Mechanism & Significance',
      },
    ];
  };

  // Scroll smoothly to exercises section
  const handleScrollToExercises = (mode = 'all') => {
    setActiveExerciseTab(mode);
    if (exerciseSectionRef.current) {
      exerciseSectionRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#F5F8F4] text-[#1E293B] flex flex-col font-['Inter',sans-serif]">
      {/* Top-Level Server Offline / Connection Error Banner */}
      {error && papers.length === 0 && (
        <div className="max-w-xl mx-auto my-12 p-8 bg-white border border-rose-200 rounded-3xl shadow-sm text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-7 h-7" />
          </div>
          <h3 className="text-lg font-bold text-[#134E4A] font-['Poppins']">Unable to Connect to Server</h3>
          <p className="text-xs text-[#475569] leading-relaxed max-w-md mx-auto">
            {error || 'The BioLearn BD API server could not be reached. Please make sure the backend server is running on port 5000.'}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* 1. TOP CHAPTER NAVIGATION BAR */}
      <div className="sticky top-16 z-40 bg-[#134E4A] text-white shadow-md border-b border-[#0F766E]">
        <div className="max-w-7xl mx-auto px-2 sm:px-4 flex items-center justify-between">
          <button
            onClick={() => scrollChapters('left')}
            className="p-1.5 text-white/70 hover:text-white hover:bg-white/10 rounded-lg transition shrink-0 cursor-pointer"
            title="Scroll Left"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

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
                const chapterTitle =
                  contentLang === 'bn'
                    ? splitBilingualTitle(chapter.title, 'bn')
                    : splitBilingualTitle(chapter.title, 'en');
                const chNumber = contentLang === 'bn' ? toBanglaNumber(chapter.chapter_no) : chapter.chapter_no;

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
                    <span>{contentLang === 'bn' ? `অধ্যায় ${chNumber}` : `Chapter ${chNumber}`}</span>
                    <span className="hidden sm:inline opacity-90 truncate max-w-[150px]">
                      : {chapterTitle}
                    </span>
                  </button>
                );
              })
            )}
          </div>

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
      <div className="lg:hidden bg-white/95 border-b border-[#B8D8CF] px-4 py-2 flex items-center justify-between sticky top-[108px] z-30 backdrop-blur-xs">
        <button
          onClick={() => setSidebarOpen((prev) => !prev)}
          className="inline-flex items-center gap-2 text-xs font-bold text-[#0F766E] px-3 py-1.5 rounded-lg bg-[#EAF3ED] border border-[#B8D8CF] cursor-pointer"
        >
          {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span>{sidebarOpen ? 'Close Menu' : 'Topics & Exercises'}</span>
        </button>
        <div className="text-xs font-semibold text-[#134E4A] truncate max-w-[200px]">
          {selectedTopic
            ? `${contentLang === 'bn' ? 'টপিক' : 'Topic'} ${selectedTopic.topic_no}: ${
                contentLang === 'bn'
                  ? splitBilingualTitle(selectedTopic.title, 'bn')
                  : splitBilingualTitle(selectedTopic.title, 'en')
              }`
            : 'Select Topic'}
        </div>
      </div>

      {/* 2. THREE-COLUMN W3SCHOOLS-STYLE CONTAINER */}
      <div className="relative z-10 flex-1 max-w-[1600px] w-full mx-auto px-2 sm:px-4 lg:px-6 py-6 flex gap-6 items-start">
        {/* COLUMN 1: W3SCHOOLS-STYLE LEFT NAVIGATION BAR */}
        <aside
          className={`w-72 shrink-0 bg-white border border-[#B8D8CF] rounded-2xl shadow-sm flex flex-col max-h-[calc(100vh-140px)] sticky top-28 overflow-hidden transition-all duration-200 z-30 ${
            sidebarOpen
              ? 'fixed inset-y-24 left-4 right-4 z-50 w-auto max-h-[85vh] shadow-2xl'
              : 'hidden lg:flex'
          }`}
        >
          {/* Chapter Header in Sidebar */}
          <div className="p-4 border-b border-[#DCEAE3] bg-[#F5F8F4]">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                {selectedPaper?.title || 'HSC Biology'}
              </span>
              {sidebarOpen && (
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="lg:hidden p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <h3 className="text-sm font-bold text-[#134E4A] font-['Poppins'] line-clamp-2 mt-1">
              {selectedChapter
                ? `${contentLang === 'bn' ? 'অধ্যায়' : 'Chapter'} ${
                    contentLang === 'bn'
                      ? toBanglaNumber(selectedChapter.chapter_no)
                      : selectedChapter.chapter_no
                  }: ${
                    contentLang === 'bn'
                      ? splitBilingualTitle(selectedChapter.title, 'bn')
                      : splitBilingualTitle(selectedChapter.title, 'en')
                  }`
                : 'Biology Topics'}
            </h3>

            {/* Topic Filter Search */}
            <div className="mt-3 relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder={contentLang === 'bn' ? 'টপিক খুঁজুন...' : 'Filter topics...'}
                value={topicSearchQuery}
                onChange={(e) => setTopicSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-[#B8D8CF] bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
              />
            </div>
          </div>

          {/* Collapsible Topics & Exercises Tree */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1 text-xs">
            {/* WHOLE CHAPTER EXERCISES SECTION (WITH DOWN ARROW) */}
            <div className="border-b border-[#EAF3ED] pb-2 mb-2">
              <button
                onClick={() => setExpandedChapterExercises((prev) => !prev)}
                className="w-full text-left px-2.5 py-1.5 rounded-lg font-bold text-[#0F766E] hover:bg-[#EAF3ED] flex items-center justify-between transition cursor-pointer"
              >
                <div className="flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-[#0F766E]" />
                  <span>
                    {contentLang === 'bn'
                      ? 'সম্পূর্ণ অধ্যায় অনুশীলনী'
                      : 'Chapter Exercises'}
                  </span>
                </div>
                {expandedChapterExercises ? (
                  <ChevronDown className="w-3.5 h-3.5 text-[#0F766E]" />
                ) : (
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                )}
              </button>

              {expandedChapterExercises && (
                <div className="pl-6 pr-2 py-1 space-y-1 bg-[#F5F8F4] rounded-lg mt-1">
                  <button
                    onClick={() => {
                      if (selectedChapter?._id) navigate(`/chapter/${selectedChapter._id}`);
                    }}
                    className="w-full text-left py-1 px-2 rounded text-[11px] font-medium text-slate-700 hover:text-[#0F766E] hover:bg-white transition flex items-center justify-between cursor-pointer"
                  >
                    <span>{contentLang === 'bn' ? 'অধ্যায় MCQ টেস্ট' : 'Chapter Quizzes & MCQs'}</span>
                    <span className="text-[10px] text-slate-400">Quiz</span>
                  </button>
                  <button
                    onClick={() => handleScrollToExercises('short')}
                    className="w-full text-left py-1 px-2 rounded text-[11px] font-medium text-slate-700 hover:text-[#0F766E] hover:bg-white transition flex items-center justify-between cursor-pointer"
                  >
                    <span>
                      {contentLang === 'bn' ? 'অধ্যায় সংক্ষিপ্ত প্রশ্ন' : 'Chapter Short Questions'}
                    </span>
                    <span className="text-[10px] text-slate-400">Q&A</span>
                  </button>
                </div>
              )}
            </div>

            {/* TOPICS OF THE CHAPTER */}
            <div className="px-2 py-1 text-[10px] uppercase font-bold text-[#475569] tracking-wider">
              {contentLang === 'bn' ? 'অধ্যায়ের বিষয়বস্তুসমূহ' : 'Chapter Topics'}
            </div>

            {loadingTopics ? (
              <div className="p-3 space-y-2">
                <div className="h-4 bg-slate-200 rounded animate-pulse" />
                <div className="h-4 bg-slate-200 rounded animate-pulse" />
                <div className="h-4 bg-slate-200 rounded animate-pulse" />
              </div>
            ) : filteredTopics.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-400">No topics found.</div>
            ) : (
              filteredTopics.map((topic) => {
                const isActive = selectedTopic?._id === topic._id;
                const topicTitle =
                  contentLang === 'bn'
                    ? splitBilingualTitle(topic.title, 'bn')
                    : splitBilingualTitle(topic.title, 'en');
                const tNum = contentLang === 'bn' ? toBanglaNumber(topic.topic_no) : topic.topic_no;

                const isExercisesExpanded = !!expandedTopicExercises[topic._id];
                const isSubtopicsExpanded = !!expandedSubtopics[topic._id];
                const subtopicsList = getSubtopicsForTopic(topic);

                return (
                  <div key={topic._id} className="space-y-0.5">
                    {/* Topic Row */}
                    <div
                      className={`rounded-xl transition flex items-center justify-between group ${
                        isActive
                          ? 'bg-[#0F766E] text-white shadow-xs'
                          : 'text-[#1E293B] hover:bg-[#EAF3ED]'
                      }`}
                    >
                      <button
                        onClick={() => {
                          setSelectedTopic(topic);
                          setSidebarOpen(false);
                        }}
                        className="flex-1 text-left px-2.5 py-2 font-semibold flex items-center gap-2 truncate cursor-pointer"
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 font-bold ${
                            isActive ? 'bg-white/20 text-white' : 'bg-[#0F766E]/10 text-[#0F766E]'
                          }`}
                        >
                          {tNum}
                        </span>
                        <span className="truncate">{topicTitle}</span>
                      </button>

                      {/* Expand / Collapse Button for Topic Tree */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setExpandedTopicExercises((prev) => ({
                            ...prev,
                            [topic._id]: !prev[topic._id],
                          }));
                          setExpandedSubtopics((prev) => ({
                            ...prev,
                            [topic._id]: !prev[topic._id],
                          }));
                        }}
                        className={`p-1.5 mr-1 rounded-md transition cursor-pointer ${
                          isActive
                            ? 'text-white/80 hover:text-white hover:bg-white/10'
                            : 'text-slate-400 hover:text-[#0F766E]'
                        }`}
                        title="Toggle Exercises & Subtopics"
                      >
                        {isExercisesExpanded || isSubtopicsExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {/* COLLAPSIBLE TOPIC TREE (EXERCISES & SUBTOPICS) */}
                    {(isExercisesExpanded || isSubtopicsExpanded) && (
                      <div className="pl-5 pr-1 py-1 space-y-1 bg-[#F5F8F4] rounded-lg border-l-2 border-[#8BBDB0] ml-2">
                        {/* WHOLE TOPIC EXERCISES (WITH DOWN ARROW) */}
                        <div className="space-y-0.5">
                          <button
                            onClick={() =>
                              setExpandedTopicExercises((prev) => ({
                                ...prev,
                                [topic._id]: !prev[topic._id],
                              }))
                            }
                            className="w-full text-left py-1 px-1.5 rounded text-[11px] font-bold text-[#0F766E] hover:bg-white flex items-center justify-between transition cursor-pointer"
                          >
                            <span className="flex items-center gap-1">
                              <HelpCircle className="w-3 h-3 text-[#0F766E]" />
                              <span>
                                {contentLang === 'bn'
                                  ? 'টপিক অনুশীলনী'
                                  : 'Topic Exercises'}
                              </span>
                            </span>
                            {isExercisesExpanded ? (
                              <ChevronDown className="w-3 h-3" />
                            ) : (
                              <ChevronRight className="w-3 h-3" />
                            )}
                          </button>

                          {isExercisesExpanded && (
                            <div className="pl-4 py-0.5 space-y-0.5">
                              <button
                                onClick={() => {
                                  setSelectedTopic(topic);
                                  handleScrollToExercises('mcq');
                                }}
                                className="w-full text-left py-0.5 px-1.5 rounded text-[11px] text-slate-700 hover:text-[#0F766E] hover:bg-white transition flex items-center justify-between cursor-pointer"
                              >
                                <span>{contentLang === 'bn' ? 'MCQ অনুশীলন' : 'Topic MCQs'}</span>
                                <span className="text-[9px] text-slate-400">MCQ</span>
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedTopic(topic);
                                  handleScrollToExercises('short');
                                }}
                                className="w-full text-left py-0.5 px-1.5 rounded text-[11px] text-slate-700 hover:text-[#0F766E] hover:bg-white transition flex items-center justify-between cursor-pointer"
                              >
                                <span>{contentLang === 'bn' ? 'সংক্ষিপ্ত প্রশ্ন' : 'Short Questions'}</span>
                                <span className="text-[9px] text-slate-400">Q&A</span>
                              </button>
                            </div>
                          )}
                        </div>

                        {/* SUBTOPICS (WITH DOWN ARROWS FOR SUBTOPIC EXERCISES) */}
                        {subtopicsList && subtopicsList.length > 0 && (
                          <div className="pt-1 border-t border-slate-200/60 space-y-1">
                            <div className="px-1 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                              {contentLang === 'bn' ? 'সাব-টপিকসমূহ' : 'Subtopics'}
                            </div>

                            {subtopicsList.map((sub, sIdx) => {
                              const isSubExerciseOpen = !!expandedSubtopicExercises[sub.id];

                              return (
                                <div key={sub.id || sIdx} className="space-y-0.5">
                                  <div className="flex items-center justify-between py-1 px-1.5 rounded text-[11px] text-slate-700 hover:bg-white group cursor-pointer">
                                    <span
                                      onClick={() => {
                                        setSelectedTopic(topic);
                                        const el = document.getElementById(`subtopic-section-${sub.id}`);
                                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                                      }}
                                      className="truncate flex-1 font-medium hover:text-[#0F766E]"
                                    >
                                      {sub.title}
                                    </span>

                                    {/* Down Arrow for Subtopic Exercises */}
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setExpandedSubtopicExercises((prev) => ({
                                          ...prev,
                                          [sub.id]: !prev[sub.id],
                                        }));
                                      }}
                                      className="p-1 text-slate-400 hover:text-[#0F766E] cursor-pointer"
                                      title="Toggle Subtopic Exercises"
                                    >
                                      {isSubExerciseOpen ? (
                                        <ChevronDown className="w-3 h-3" />
                                      ) : (
                                        <ChevronRight className="w-3 h-3" />
                                      )}
                                    </button>
                                  </div>

                                  {/* Subtopic Exercises (MCQ and Short Questions) */}
                                  {isSubExerciseOpen && (
                                    <div className="pl-4 py-0.5 space-y-0.5 bg-white/70 rounded">
                                      <button
                                        onClick={() => {
                                          setSelectedTopic(topic);
                                          handleScrollToExercises('mcq');
                                        }}
                                        className="w-full text-left py-0.5 px-1 rounded text-[10px] text-slate-600 hover:text-[#0F766E] transition cursor-pointer flex items-center justify-between"
                                      >
                                        <span>{contentLang === 'bn' ? 'সাবটপিক MCQs' : 'Subtopic MCQs'}</span>
                                        <span className="text-[9px] text-slate-400">MCQ</span>
                                      </button>
                                      <button
                                        onClick={() => {
                                          setSelectedTopic(topic);
                                          handleScrollToExercises('short');
                                        }}
                                        className="w-full text-left py-0.5 px-1 rounded text-[10px] text-slate-600 hover:text-[#0F766E] transition cursor-pointer flex items-center justify-between"
                                      >
                                        <span>
                                          {contentLang === 'bn' ? 'সাবটপিক সংক্ষিপ্ত' : 'Subtopic Short Qs'}
                                        </span>
                                        <span className="text-[9px] text-slate-400">Q&A</span>
                                      </button>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* TOPIC RESOURCES AT BOTTOM */}
          <div className="border-t border-[#DCEAE3] bg-[#F5F8F4]">
            <button
              onClick={() => setResourcesExpanded((prev) => !prev)}
              className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-[#134E4A] hover:bg-[#EAF3ED] transition cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <FolderOpen className="w-4 h-4 text-[#0F766E]" />
                <span>{contentLang === 'bn' ? 'টপিক রিসোর্স ও ডায়াগ্রাম' : 'Topic Attachments'}</span>
              </div>
              <ChevronDown
                className={`w-4 h-4 text-[#0F766E] transition-transform duration-200 ${
                  resourcesExpanded ? 'rotate-180' : ''
                }`}
              />
            </button>

            {resourcesExpanded && (
              <div className="p-3 bg-white border-t border-[#EAF3ED] max-h-48 overflow-y-auto space-y-1.5 animate-in fade-in duration-150">
                {topicResources.length === 0 ? (
                  <p className="text-[11px] text-slate-400 px-1 italic">
                    {contentLang === 'bn'
                      ? 'এই টপিকের জন্য কোনো আলাদা ফাইল নেই।'
                      : 'No attachments for this topic.'}
                  </p>
                ) : (
                  topicResources.map((res) => (
                    <div
                      key={res._id}
                      onClick={() => setSelectedResourceForModal(res)}
                      className="p-2 rounded-lg bg-[#F5F8F4] border border-[#B8D8CF] hover:border-[#0F766E] flex items-center justify-between gap-2 text-xs transition cursor-pointer hover:shadow-xs group"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {res.resource_type === 'diagram' ? (
                          <ImageIcon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        ) : res.resource_type === 'youtube' || res.resource_type === 'video' ? (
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
                  ))
                )}
              </div>
            )}
          </div>
        </aside>

        {/* COLUMN 2: MIDDLE PORTION (LEARNING CONTENT ONLY) */}
        <main className="flex-1 min-w-0 max-w-4xl space-y-6">
          {/* Header Bar with Language Toggle & Breadcrumb */}
          <div className="rounded-2xl border border-[#B8D8CF] bg-white p-5 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCEAE3] pb-3">
              {/* Breadcrumb Info */}
              <div className="flex items-center gap-2 text-xs text-[#475569]">
                <span>{selectedPaper?.title || 'Biology'}</span>
                <span>&rsaquo;</span>
                <span>
                  {contentLang === 'bn'
                    ? `অধ্যায় ${toBanglaNumber(selectedChapter?.chapter_no)}`
                    : `Chapter ${selectedChapter?.chapter_no}`}
                </span>
                <span>&rsaquo;</span>
                <span className="font-semibold text-[#0F766E]">
                  {contentLang === 'bn'
                    ? `টপিক ${toBanglaNumber(selectedTopic?.topic_no)}`
                    : `Topic ${selectedTopic?.topic_no}`}
                </span>
              </div>

              {/* BILINGUAL CONTENT LANGUAGE TOGGLE (BANGLA & ENGLISH) */}
              <div className="flex items-center gap-1.5 bg-[#EAF3ED] p-1 rounded-xl border border-[#B8D8CF]">
                <button
                  type="button"
                  onClick={() => handleContentLangToggle('en')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    contentLang === 'en'
                      ? 'bg-[#0F766E] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0F766E]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => handleContentLangToggle('bn')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition cursor-pointer ${
                    contentLang === 'bn'
                      ? 'bg-[#0F766E] text-white shadow-xs'
                      : 'text-[#475569] hover:text-[#0F766E]'
                  }`}
                >
                  বাংলা
                </button>
              </div>
            </div>

            {/* Topic Title */}
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#134E4A] font-['Poppins']">
                {selectedTopic
                  ? contentLang === 'bn'
                    ? splitBilingualTitle(selectedTopic.title, 'bn')
                    : splitBilingualTitle(selectedTopic.title, 'en')
                  : 'Biology Learning Content'}
              </h1>
            </div>

            {/* W3Schools-Style Previous & Next Buttons */}
            <div className="flex items-center justify-between pt-1">
              <button
                disabled={!prevTopic}
                onClick={() => prevTopic && setSelectedTopic(prevTopic)}
                className="inline-flex items-center gap-1 px-4 py-2 text-xs font-bold rounded-xl border border-[#B8D8CF] bg-[#F5F8F4] text-[#134E4A] hover:bg-[#EAF3ED] disabled:opacity-30 transition cursor-pointer disabled:cursor-not-allowed shadow-xs"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>{contentLang === 'bn' ? 'পূর্ববর্তী' : 'Previous'}</span>
              </button>

              <button
                disabled={!nextTopic}
                onClick={() => nextTopic && setSelectedTopic(nextTopic)}
                className="inline-flex items-center gap-1 px-5 py-2 text-xs font-bold rounded-xl text-white bg-[#0F766E] hover:bg-[#134E4A] disabled:opacity-30 transition cursor-pointer disabled:cursor-not-allowed shadow-xs"
              >
                <span>{contentLang === 'bn' ? 'পরবর্তী' : 'Next'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Main Learning Content Area */}
          {loadingTopicDetail ? (
            <div className="p-8 rounded-3xl border border-[#B8D8CF] bg-white space-y-6 animate-pulse">
              <div className="h-6 w-3/4 bg-slate-200 rounded" />
              <div className="h-20 bg-slate-100 rounded-xl" />
              <div className="h-40 bg-slate-100 rounded-xl" />
            </div>
          ) : !selectedTopic ? (
            <div className="p-12 text-center rounded-3xl border border-[#B8D8CF] bg-white space-y-3">
              <BookOpen className="w-12 h-12 text-[#8BBDB0] mx-auto" />
              <h3 className="text-base font-bold text-[#134E4A]">No Topic Selected</h3>
              <p className="text-xs text-[#475569]">Please select a chapter and topic from the left sidebar.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* 1. TOPIC OVERVIEW & INTRODUCTION (Bilingual) */}
              {(topicTranslation?.overview ||
                topicDetail?.introduction ||
                topicDetail?.description) && (
                <div className="p-5 sm:p-6 rounded-2xl border border-[#8BBDB0] bg-white space-y-2 shadow-xs">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5" />
                    <span>
                      {contentLang === 'bn'
                        ? 'টপিক পরিচিতি ও শিখনফল'
                        : 'Topic Overview & Key Objectives'}
                    </span>
                  </div>
                  <p className="text-sm text-[#1E293B] leading-relaxed font-medium">
                    {contentLang === 'bn'
                      ? topicTranslation?.overview ||
                        splitBilingualTitle(topicDetail?.introduction, 'bn') ||
                        splitBilingualTitle(topicDetail?.description, 'bn')
                      : splitBilingualTitle(topicDetail?.introduction, 'en') ||
                        splitBilingualTitle(topicDetail?.description, 'en')}
                  </p>
                </div>
              )}

              {/* 2. STRUCTURED CONTENT BLOCKS */}
              <div className="rounded-3xl border border-[#B8D8CF] bg-white p-6 sm:p-8 space-y-6 shadow-xs leading-relaxed text-[#1E293B]">
                {Array.isArray(topicDetail?.content_blocks) &&
                topicDetail.content_blocks.length > 0 ? (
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
                            {contentLang === 'bn'
                              ? splitBilingualTitle(block.content, 'bn')
                              : splitBilingualTitle(block.content, 'en')}
                          </h2>
                        );
                      }
                      if (block.block_type === 'subheading') {
                        return (
                          <h3
                            key={idx}
                            className="text-base sm:text-lg font-bold text-[#0F766E] font-['Poppins'] pt-1"
                          >
                            {contentLang === 'bn'
                              ? splitBilingualTitle(block.content, 'bn')
                              : splitBilingualTitle(block.content, 'en')}
                          </h3>
                        );
                      }
                      if (block.block_type === 'paragraph') {
                        return (
                          <p key={idx} className="text-sm sm:text-base leading-relaxed text-[#1E293B]">
                            {contentLang === 'bn'
                              ? splitBilingualTitle(block.content, 'bn')
                              : splitBilingualTitle(block.content, 'en')}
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
                            <div>
                              {contentLang === 'bn'
                                ? splitBilingualTitle(block.content, 'bn')
                                : splitBilingualTitle(block.content, 'en')}
                            </div>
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
                                {contentLang === 'bn'
                                  ? splitBilingualTitle(block.image_caption, 'bn')
                                  : splitBilingualTitle(block.image_caption, 'en')}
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
                                {contentLang === 'bn'
                                  ? splitBilingualTitle(block.content, 'bn')
                                  : splitBilingualTitle(block.content, 'en')}
                              </div>
                            )}
                            <table className="w-full text-left text-xs">
                              {Array.isArray(block.table_headers) && block.table_headers.length > 0 && (
                                <thead className="bg-[#DCEAE3] text-[#134E4A] font-bold">
                                  <tr>
                                    {block.table_headers.map((h, hIdx) => (
                                      <th key={hIdx} className="px-4 py-2.5 border-b border-[#B8D8CF]">
                                        {contentLang === 'bn'
                                          ? splitBilingualTitle(h, 'bn')
                                          : splitBilingualTitle(h, 'en')}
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
                                            {contentLang === 'bn'
                                              ? splitBilingualTitle(cell, 'bn')
                                              : splitBilingualTitle(cell, 'en')}
                                          </td>
                                        ))
                                      ) : (
                                        <td className="px-4 py-2">
                                          {contentLang === 'bn'
                                            ? splitBilingualTitle(row, 'bn')
                                            : splitBilingualTitle(row, 'en')}
                                        </td>
                                      )}
                                    </tr>
                                  ))}
                              </tbody>
                            </table>
                          </div>
                        );
                      }
                      return null;
                    })
                ) : (
                  <div className="space-y-4">
                    <p className="text-base leading-relaxed text-[#1E293B] whitespace-pre-line">
                      {contentLang === 'bn'
                        ? splitBilingualTitle(
                            topicDetail?.rich_content ||
                              topicDetail?.description ||
                              'এই টপিকের বিশদ বিবরণ সংকলিত হচ্ছে।',
                            'bn'
                          )
                        : splitBilingualTitle(
                            topicDetail?.rich_content ||
                              topicDetail?.description ||
                              'Educational notes and explanation for this topic are being compiled.',
                            'en'
                          )}
                    </p>
                  </div>
                )}
              </div>

              {/* 3. SUBTOPICS SECTION (DB SUBTOPICS FIRST, FALLBACK TO TRANSLATIONS) */}
              {(() => {
                const dbSubs = selectedTopic ? subtopicsByTopicId[selectedTopic._id] : [];
                const displaySubs =
                  Array.isArray(dbSubs) && dbSubs.length > 0
                    ? dbSubs.map((s) => ({ ...s, id: s._id, isDbSubtopic: true }))
                    : topicTranslation?.subtopics || [];

                if (!displaySubs || displaySubs.length === 0) return null;

                return (
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold text-[#134E4A] font-['Poppins']">
                      {contentLang === 'bn' ? 'সাব-টপিকসমূহ' : 'Detailed Subtopics'}
                    </h3>
                    <div className="grid grid-cols-1 gap-4">
                      {displaySubs.map((sub, idx) => (
                        <div
                          id={`subtopic-section-${sub.id}`}
                          key={sub.id}
                          className="p-5 rounded-2xl border border-[#B8D8CF] bg-white space-y-4 shadow-xs"
                        >
                          <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E] mb-0.5">
                              Subtopic {sub.subtopic_no || idx + 1}
                            </div>
                            <h4 className="text-base font-bold text-[#0F766E]">{sub.title}</h4>
                            {sub.description && (
                              <p className="text-xs text-[#475569] leading-relaxed mt-1">{sub.description}</p>
                            )}
                          </div>

                          {/* Subtopic Q&A Preview (for legacy translation subtopics) */}
                          {sub.shortQuestions && sub.shortQuestions.length > 0 && (
                            <div className="bg-[#F5F8F4] p-3 rounded-xl border border-[#DCEAE3] space-y-2 mt-2">
                              <span className="text-[10px] font-bold uppercase text-[#0F766E] tracking-wider">
                                {contentLang === 'bn' ? 'নমুনা প্রশ্নোত্তর' : 'Key Q&A'}
                              </span>
                              {sub.shortQuestions.map((qa, qIdx) => (
                                <div key={qIdx} className="text-xs space-y-1">
                                  <p className="font-semibold text-[#134E4A]">প্রশ্ন: {qa.q}</p>
                                  <p className="text-[#475569]">উত্তর: {qa.a}</p>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Scoped Subtopic Practice MCQs & Subtopic Quiz */}
                          {sub.isDbSubtopic && selectedTopic?._id && (
                            <div className="space-y-4 pt-2 border-t border-[#DCEAE3]">
                              <TopicExerciseSection
                                topicId={selectedTopic._id}
                                topicTitle={selectedTopic.title}
                                subtopicId={sub._id}
                                subtopicTitle={sub.title}
                                lang={contentLang}
                              />
                              <TopicQuizSection
                                topicId={selectedTopic._id}
                                topicTitle={selectedTopic.title}
                                subtopicId={sub._id}
                                subtopicTitle={sub.title}
                                lang={contentLang}
                              />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}

              {/* 4. EXERCISE SECTION (MCQS & SHORT QUESTIONS, REQUIRES LOGIN) */}
              <div ref={exerciseSectionRef}>
                <TopicExerciseSection
                  topicId={selectedTopic._id}
                  topicTitle={selectedTopic.title}
                  lang={contentLang}
                />
              </div>

              {/* 5. TOPIC FORMAL QUIZ SECTION */}
              <TopicQuizSection
                topicId={selectedTopic._id}
                topicTitle={selectedTopic.title}
                lang={contentLang}
              />

              {/* 6. YOUTUBE VIDEO SECTION */}
              <TopicVideoSection
                topic={topicDetail}
                videoResources={topicResources}
                lang={contentLang}
              />

              {/* BOTTOM PREVIOUS & NEXT NAVIGATION */}
              <div className="border-t border-[#B8D8CF] pt-6 flex items-center justify-between gap-4">
                {prevTopic ? (
                  <button
                    onClick={() => setSelectedTopic(prevTopic)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#B8D8CF] bg-white text-[#134E4A] hover:bg-[#EAF3ED] text-xs font-bold transition shadow-xs cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    <span>
                      {contentLang === 'bn' ? 'পূর্ববর্তী: ' : 'Previous: '}
                      {contentLang === 'bn'
                        ? splitBilingualTitle(prevTopic.title, 'bn')
                        : splitBilingualTitle(prevTopic.title, 'en')}
                    </span>
                  </button>
                ) : (
                  <div />
                )}

                {nextTopic ? (
                  <button
                    onClick={() => setSelectedTopic(nextTopic)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F766E] text-white hover:bg-[#134E4A] text-xs font-bold transition shadow-md cursor-pointer ml-auto"
                  >
                    <span>
                      {contentLang === 'bn' ? 'পরবর্তী: ' : 'Next: '}
                      {contentLang === 'bn'
                        ? splitBilingualTitle(nextTopic.title, 'bn')
                        : splitBilingualTitle(nextTopic.title, 'en')}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <div />
                )}
              </div>
            </div>
          )}
        </main>

        {/* COLUMN 3: RIGHT SIDE COMPLETELY EMPTY FOR ADVERTISEMENTS (W3SCHOOLS STYLE) */}
        <aside className="hidden xl:flex flex-col gap-5 w-72 shrink-0 sticky top-28 self-start">
          {/* Ad Slot 1 (Black/Dark Banner placeholder like W3Schools Black Week ad) */}
          <div className="rounded-2xl border border-slate-300 bg-[#1E293B] text-white p-5 text-center space-y-4 shadow-sm min-h-[300px] flex flex-col justify-between">
            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider">
                ADVERTISEMENT
              </span>
              <h4 className="text-sm font-extrabold text-amber-300 font-['Poppins']">
                Biology Admission Prep
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed pt-1">
                Comprehensive model tests, live mock exams & medical question bank for HSC scholars.
              </p>
            </div>

            <div className="py-2">
              <div className="w-full h-24 border border-dashed border-slate-600 rounded-xl flex items-center justify-center text-[11px] text-slate-400">
                Sponsor Banner Space (300 &times; 250)
              </div>
            </div>

            <div className="pt-2 border-t border-slate-700/80 flex items-center justify-between text-[10px] text-slate-400">
              <span>Verified Partner</span>
              <span className="hover:underline cursor-pointer">Ad Choices</span>
            </div>
          </div>

          {/* Ad Slot 2 (Clean Light Ad Placeholder) */}
          <div className="rounded-2xl border border-dashed border-[#B8D8CF] bg-white p-6 text-center space-y-3 min-h-[320px] flex flex-col items-center justify-center shadow-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              ADVERTISEMENT SPACE
            </span>
            <div className="w-12 h-12 rounded-xl bg-[#EAF3ED] text-[#0F766E] flex items-center justify-center">
              <Sparkles className="w-6 h-6" />
            </div>
            <p className="text-xs text-slate-500 max-w-[200px] leading-relaxed">
              Google AdSense &amp; Educational Partner Placements Reserved Area
            </p>
          </div>
        </aside>
      </div>

      {/* Global Resource Viewer Modal */}
      <ResourceViewerModal
        resource={selectedResourceForModal}
        isOpen={!!selectedResourceForModal}
        onClose={() => setSelectedResourceForModal(null)}
      />
    </div>
  );
};
