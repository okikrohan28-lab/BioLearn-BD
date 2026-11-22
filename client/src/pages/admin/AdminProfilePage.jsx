import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getCurriculumProgress } from '../../services/contentService';
import {
  User,
  Mail,
  Shield,
  LogOut,
  Layers,
  FileText,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ClipboardList,
  Video,
  FileSpreadsheet,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
} from 'lucide-react';

export const AdminProfilePage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const fetchProgress = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getCurriculumProgress();
        if (isMounted) {
          setProgressData(res.data);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to calculate curriculum progress.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProgress();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const overview = progressData?.overview || {
    totalPapers: 0,
    totalChapters: 0,
    totalTopics: 0,
    chaptersCompleted: 0,
    topicsCompleted: 0,
    completionPercentage: 0,
    missingExplanations: 0,
    withoutExercises: 0,
    withoutQuizzes: 0,
    withoutNotes: 0,
    withoutDiagrams: 0,
    withoutVideos: 0,
  };

  return (
    <div className="relative min-h-[90vh] py-10" style={{ backgroundColor: '#EAF3ED' }}>
      <div className="relative z-10 max-w-5xl mx-auto px-4 space-y-8">
        {/* Admin Profile Summary Card */}
        <div
          className="p-6 sm:p-8 rounded-3xl border shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
          style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
        >
          <div className="flex items-center gap-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-md shrink-0"
              style={{ backgroundColor: '#0F766E' }}
            >
              {user?.name ? user.name[0].toUpperCase() : 'A'}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h2
                  className="text-2xl font-bold tracking-tight"
                  style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}
                >
                  {user?.name || 'Administrator'}
                </h2>
                <span
                  className="text-xs px-2.5 py-0.5 rounded-full font-bold"
                  style={{ backgroundColor: '#DCEAE3', color: '#0F766E' }}
                >
                  System Admin
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-[#475569]">
                <Mail className="w-3.5 h-3.5 text-[#0F766E]" />
                <span>{user?.email || 'admin@biolearnbd.com'}</span>
                <span>&bull;</span>
                <span className="capitalize">{user?.role || 'admin'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-stretch sm:self-auto justify-end border-t sm:border-t-0 pt-4 sm:pt-0 border-[#DCEAE3]">
            <Link
              to="/admin"
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-xs"
            >
              Open Workspace
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Section: Curriculum Progress */}
        <div
          className="p-6 sm:p-8 rounded-3xl border shadow-sm space-y-6"
          style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#B8D8CF] pb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold mb-1.5 bg-[#DCEAE3] text-[#0F766E]">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>Syllabus Health &amp; Analytics</span>
              </div>
              <h3
                className="text-xl sm:text-2xl font-bold tracking-tight text-[#134E4A]"
                style={{ fontFamily: 'Poppins, sans-serif' }}
              >
                Curriculum Progress
              </h3>
              <p className="text-xs text-[#475569] mt-0.5">
                Real-time completion criteria calculated from actual lessons, exercises, quizzes, and resources.
              </p>
            </div>

            {/* Overall Completion Gauge */}
            <div className="flex items-center gap-3 bg-white px-4 py-3 rounded-2xl border border-[#B8D8CF] shadow-2xs">
              <div className="text-right">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#475569]">
                  Total Readiness
                </div>
                <div className="text-xl font-extrabold text-[#0F766E] font-['Poppins']">
                  {overview.completionPercentage}%
                </div>
              </div>
              <div className="w-12 h-12 rounded-full border-4 border-[#DCEAE3] border-t-[#0F766E] flex items-center justify-center font-bold text-xs text-[#0F766E]">
                {overview.topicsCompleted}/{overview.totalTopics}
              </div>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-semibold text-[#134E4A]">
              <span>Biology Syllabus Overall Completion</span>
              <span>{overview.completionPercentage}% Complete</span>
            </div>
            <div className="w-full h-3 rounded-full bg-[#DCEAE3] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0F766E] to-[#14B8A6] rounded-full transition-all duration-500"
                style={{ width: `${overview.completionPercentage}%` }}
              />
            </div>
          </div>

          {/* Core Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-3.5 bg-white rounded-xl border border-[#B8D8CF] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#475569]">Total Papers</span>
              <div className="text-xl font-extrabold text-[#134E4A]">{overview.totalPapers}</div>
              <span className="text-[10px] text-emerald-700 font-medium">Both Papers Active</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-[#B8D8CF] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#475569]">Total Chapters</span>
              <div className="text-xl font-extrabold text-[#134E4A]">{overview.totalChapters}</div>
              <span className="text-[10px] text-emerald-700 font-medium">{overview.chaptersCompleted} completed</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-[#B8D8CF] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#475569]">Total Topics</span>
              <div className="text-xl font-extrabold text-[#134E4A]">{overview.totalTopics}</div>
              <span className="text-[10px] text-emerald-700 font-medium">{overview.topicsCompleted} completed</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-[#B8D8CF] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#475569]">No Exercises</span>
              <div className="text-xl font-extrabold text-amber-700">{overview.withoutExercises}</div>
              <span className="text-[10px] text-[#475569]">Topics needing MCQs</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-[#B8D8CF] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#475569]">No Quizzes</span>
              <div className="text-xl font-extrabold text-amber-700">{overview.withoutQuizzes}</div>
              <span className="text-[10px] text-[#475569]">Topics needing quiz</span>
            </div>

            <div className="p-3.5 bg-white rounded-xl border border-[#B8D8CF] space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#475569]">No Diagrams/Notes</span>
              <div className="text-xl font-extrabold text-rose-700">{overview.withoutDiagrams + overview.withoutNotes}</div>
              <span className="text-[10px] text-[#475569]">Topics needing media</span>
            </div>
          </div>

          {/* Detailed Papers & Chapters Breakdown */}
          <div className="space-y-4 pt-2">
            <h4 className="text-sm font-bold text-[#134E4A] uppercase tracking-wider">
              Curriculum Breakdown by Paper &amp; Chapter
            </h4>

            {loading ? (
              <div className="py-12 text-center text-xs text-[#475569]">
                Computing syllabus completion metrics...
              </div>
            ) : error ? (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {error}
              </div>
            ) : (
              (progressData?.papers || []).map((paper) => (
                <div
                  key={paper._id}
                  className="rounded-2xl border border-[#B8D8CF] bg-white overflow-hidden shadow-2xs"
                >
                  <div className="px-5 py-3.5 bg-[#EAF3ED] border-b border-[#B8D8CF] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#0F766E]" />
                      <h5 className="text-sm font-bold text-[#134E4A]">{paper.title}</h5>
                    </div>
                    <span className="text-xs font-semibold text-[#0F766E] bg-white px-2.5 py-0.5 rounded-full border border-[#B8D8CF]">
                      {paper.chapters.length} Chapters
                    </span>
                  </div>

                  <div className="divide-y divide-[#EAF3ED]">
                    {paper.chapters.length === 0 ? (
                      <div className="p-4 text-xs text-[#475569] italic">
                        No chapters registered in this paper.
                      </div>
                    ) : (
                      paper.chapters.map((ch) => (
                        <div key={ch._id} className="p-4 sm:p-5 space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <span className="w-6 h-6 rounded-lg bg-[#DCEAE3] text-[#0F766E] font-bold text-xs flex items-center justify-center shrink-0">
                                {ch.chapter_no}
                              </span>
                              <h6 className="text-xs font-bold text-[#134E4A]">
                                {ch.title}
                              </h6>
                            </div>

                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                                ch.isComplete
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                                  : 'bg-amber-50 text-amber-800 border-amber-300'
                              }`}
                            >
                              {ch.statusText}
                            </span>
                          </div>

                          {/* Topics List under this Chapter */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
                            {ch.topics.map((t) => (
                              <div
                                key={t._id}
                                className={`p-2.5 rounded-xl border text-xs flex flex-col justify-between space-y-1.5 transition ${
                                  t.isComplete
                                    ? 'bg-emerald-50/50 border-emerald-200'
                                    : 'bg-[#F5F8F4] border-[#B8D8CF]'
                                }`}
                              >
                                <div className="flex items-start justify-between gap-1.5">
                                  <span className="font-semibold text-[#134E4A] line-clamp-1">
                                    {t.topic_no}. {t.title}
                                  </span>
                                  {t.isComplete ? (
                                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                                  ) : (
                                    <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-1 text-[10px]">
                                  {t.isComplete ? (
                                    <span className="text-emerald-700 font-bold">All components complete</span>
                                  ) : (
                                    t.missing.map((m, i) => (
                                      <span
                                        key={i}
                                        className="px-1.5 py-0.5 rounded bg-white text-rose-700 border border-rose-200"
                                      >
                                        {m}
                                      </span>
                                    ))
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
