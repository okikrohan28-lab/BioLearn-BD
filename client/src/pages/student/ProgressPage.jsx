import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getStudentProgress } from '../../services/contentService';
import {
  BookOpen,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Award,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  HelpCircle,
  Compass,
  FileText,
} from 'lucide-react';

export const ProgressPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedPapers, setExpandedPapers] = useState({});
  const [expandedChapters, setExpandedChapters] = useState({});
  const navigate = useNavigate();

  const fetchProgress = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getStudentProgress();
      const progressData = res.data?.data || res.data || res;
      setData(progressData);

      // Auto-expand first paper by default
      if (progressData.papers && progressData.papers.length > 0) {
        const initialPapers = {};
        initialPapers[progressData.papers[0].paper_id] = true;
        setExpandedPapers(initialPapers);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load progress data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const togglePaper = (paperId) => {
    setExpandedPapers((prev) => ({ ...prev, [paperId]: !prev[paperId] }));
  };

  const toggleChapter = (chapterId) => {
    setExpandedChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 space-y-4">
        <div
          className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: '#0F766E', borderTopColor: 'transparent' }}
        />
        <p className="text-sm font-medium" style={{ color: '#475569' }}>
          Compiling your curriculum progress and performance metrics...
        </p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
        <div
          className="p-8 rounded-3xl border max-w-md w-full space-y-4 shadow-sm"
          style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
        >
          <AlertCircle className="w-12 h-12 mx-auto text-rose-500" />
          <h2 className="text-xl font-bold text-[#134E4A] font-['Poppins']">
            Could Not Load Progress
          </h2>
          <p className="text-xs text-[#475569]">{error || 'An unexpected error occurred.'}</p>
          <button
            onClick={fetchProgress}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
          >
            Retry Loading
          </button>
        </div>
      </div>
    );
  }

  const { summary, papers, weak_areas, recently_completed } = data;
  const hasAttempts = summary.total_quizzes_attempted > 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8" style={{ color: '#1E293B' }}>
      {/* 1. Header Banner */}
      <div
        className="border-b pb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        style={{ borderColor: '#B8D8CF' }}
      >
        <div>
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2"
            style={{ backgroundColor: '#DCEAE3', color: '#0F766E' }}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Personal Learning Analytics</span>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-extrabold tracking-tight"
            style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}
          >
            Curriculum Progress &amp; Weak Areas
          </h1>
          <p className="text-xs sm:text-sm mt-1 text-[#475569]">
            Monitor your syllabus completion across Botany and Zoology, diagnose weak topics, and reinforce mastery.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/performance-report"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#134E4A] text-white hover:bg-[#0F766E] transition shadow-xs"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Detailed Report</span>
          </Link>
          <button
            onClick={fetchProgress}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EAF3ED] text-[#0F766E] border border-[#B8D8CF] hover:bg-[#DCEAE3] transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh Stats</span>
          </button>
          <Link
            to="/leaderboard"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-xs"
          >
            <Award className="w-3.5 h-3.5" />
            <span>Leaderboard</span>
          </Link>
        </div>
      </div>

      {/* 2. Top Summary Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Overall Completion */}
        <div
          className="p-5 rounded-2xl border shadow-2xs space-y-2"
          style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              Overall Progress
            </span>
            <div className="w-8 h-8 rounded-lg bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center font-bold text-xs">
              %
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#0F766E] font-['Poppins']">
              {summary.overall_percentage}%
            </span>
            <span className="text-xs text-[#475569]">
              ({summary.completed_topics}/{summary.total_topics} topics)
            </span>
          </div>
          {/* Progress Bar */}
          <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0F766E] to-[#14B8A6] rounded-full transition-all duration-500"
              style={{ width: `${summary.overall_percentage}%` }}
            />
          </div>
        </div>

        {/* Average Quiz Score */}
        <div
          className="p-5 rounded-2xl border shadow-2xs space-y-2"
          style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              Average Score
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xs">
              ★
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#134E4A] font-['Poppins']">
              {summary.average_score}%
            </span>
            <span className="text-xs text-[#475569]">across all quizzes</span>
          </div>
          <p className="text-[11px] text-[#475569]">
            {summary.average_score >= 80
              ? '🌟 Excellent retention & accuracy'
              : summary.average_score >= 60
              ? '👍 Satisfactory performance'
              : '⚡ Room for reinforcement'}
          </p>
        </div>

        {/* Quizzes Completed */}
        <div
          className="p-5 rounded-2xl border shadow-2xs space-y-2"
          style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#475569]">
              Assessments Taken
            </span>
            <div className="w-8 h-8 rounded-lg bg-teal-100 text-[#0F766E] flex items-center justify-center">
              <CheckCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-[#134E4A] font-['Poppins']">
              {summary.total_quizzes_attempted}
            </span>
            <span className="text-xs text-[#475569]">completed</span>
          </div>
          <p className="text-[11px] text-[#475569]">
            {summary.in_progress_topics} in-progress • {summary.not_started_topics} not started
          </p>
        </div>

        {/* Weak Areas Detected */}
        <div
          className="p-5 rounded-2xl border shadow-2xs space-y-2"
          style={{
            background: summary.weak_topics_count > 0 ? '#FFFBEB' : '#F5F8F4',
            borderColor: summary.weak_topics_count > 0 ? '#FCD34D' : '#B8D8CF',
          }}
        >
          <div className="flex items-center justify-between">
            <span
              className="text-xs font-bold uppercase tracking-wider"
              style={{ color: summary.weak_topics_count > 0 ? '#B45309' : '#475569' }}
            >
              Weak Topics
            </span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs ${
                summary.weak_topics_count > 0 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span
              className="text-3xl font-extrabold font-['Poppins']"
              style={{ color: summary.weak_topics_count > 0 ? '#B45309' : '#0F766E' }}
            >
              {summary.weak_topics_count}
            </span>
            <span className="text-xs text-[#475569]">
              {summary.weak_topics_count === 1 ? 'topic flagged' : 'topics flagged'}
            </span>
          </div>
          <p className="text-[11px] text-[#475569]">
            {summary.weak_topics_count > 0
              ? 'Quiz scores < 60% requiring review'
              : '✅ No weak areas identified! Great job!'}
          </p>
        </div>
      </div>

      {/* 3. Empty State for Brand New Students */}
      {!hasAttempts && (
        <div
          className="p-8 rounded-3xl border text-center space-y-4 shadow-sm"
          style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
        >
          <div className="w-16 h-16 rounded-2xl bg-[#EAF3ED] text-[#0F766E] flex items-center justify-center mx-auto shadow-2xs">
            <Compass className="w-8 h-8" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-lg font-bold text-[#134E4A] font-['Poppins']">
              Begin Your Learning Journey
            </h3>
            <p className="text-xs text-[#475569]">
              You haven&apos;t completed any topic quizzes yet. As you study lessons and complete quizzes, your progress, scores, and targeted improvement suggestions will automatically appear here!
            </p>
          </div>
          <Link
            to="/learn"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-xs"
          >
            <BookOpen className="w-4 h-4" />
            <span>Explore Biology Curriculum</span>
          </Link>
        </div>
      )}

      {/* 4. Weak Areas Highlight Section */}
      {weak_areas && weak_areas.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#134E4A] font-['Poppins']">
                Topics Needing Reinforcement ({weak_areas.length})
              </h2>
              <p className="text-xs text-[#475569]">
                These topics had quiz scores under 60%. Review the explanations and diagrams to boost your confidence.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {weak_areas.map((w) => (
              <div
                key={w.topic_id}
                className="p-5 rounded-2xl border shadow-2xs flex flex-col justify-between space-y-4 transition hover:shadow-sm"
                style={{
                  background: w.is_critical ? '#FFF1F2' : '#FFFBEB',
                  borderColor: w.is_critical ? '#FECDD3' : '#FDE68A',
                }}
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#475569]">
                        {w.paper_title} &bull; {w.chapter_title}
                      </span>
                      <h4 className="text-sm font-bold text-[#134E4A] mt-0.5">
                        Topic {w.topic_no}: {w.title}
                      </h4>
                    </div>
                    <span
                      className={`text-xs font-extrabold px-2.5 py-1 rounded-lg border shrink-0 ${
                        w.is_critical
                          ? 'bg-rose-100 text-rose-800 border-rose-300'
                          : 'bg-amber-100 text-amber-800 border-amber-300'
                      }`}
                    >
                      {w.average_score}% Avg
                    </span>
                  </div>

                  <p className="text-xs text-[#475569]">{w.reason}</p>
                </div>

                <div className="pt-3 border-t flex items-center justify-between" style={{ borderColor: w.is_critical ? '#FFE4E6' : '#FEF3C7' }}>
                  <span className="text-[11px] text-[#475569]">
                    {w.attempt_count} {w.attempt_count === 1 ? 'attempt' : 'attempts'} recorded
                  </span>
                  <Link
                    to={`/learn/${w.paper_id}/${w.chapter_id}/${w.topic_id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-lg text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
                  >
                    <span>Review Lesson</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Paper-wise & Chapter-wise Breakdown */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-[#0F766E]" />
          <h2 className="text-lg font-bold text-[#134E4A] font-['Poppins']">
            Curriculum Breakdown by Paper &amp; Chapter
          </h2>
        </div>

        <div className="space-y-4">
          {papers.map((p) => {
            const isPaperExpanded = expandedPapers[p.paper_id];

            return (
              <div
                key={p.paper_id}
                className="rounded-3xl border overflow-hidden shadow-2xs"
                style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
              >
                {/* Paper Header Card */}
                <div
                  onClick={() => togglePaper(p.paper_id)}
                  className="p-5 sm:p-6 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 select-none hover:bg-black/2 transition"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0F766E] to-[#14B8A6] text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0">
                      {p.title?.toLowerCase().includes('1st') ? '1' : '2'}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#134E4A] font-['Poppins']">
                        {p.title}
                      </h3>
                      <p className="text-xs text-[#475569]">
                        {p.completed_topics} of {p.total_topics} topics mastered
                        {p.average_score !== null && ` • Average score: ${p.average_score}%`}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Paper Progress Bar */}
                    <div className="w-36 hidden sm:block">
                      <div className="flex justify-between text-[11px] font-semibold text-[#134E4A] mb-1">
                        <span>Mastery</span>
                        <span>{p.percentage}%</span>
                      </div>
                      <div className="w-full bg-[#E2E8F0] h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#0F766E] rounded-full transition-all duration-500"
                          style={{ width: `${p.percentage}%` }}
                        />
                      </div>
                    </div>

                    <span className="sm:hidden text-xs font-bold text-[#0F766E]">
                      {p.percentage}% Completed
                    </span>

                    <button
                      type="button"
                      className="p-1 rounded-lg text-[#0F766E] hover:bg-[#EAF3ED]"
                    >
                      {isPaperExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Chapters List */}
                {isPaperExpanded && (
                  <div className="border-t border-[#B8D8CF] bg-white/60 p-4 sm:p-6 space-y-3">
                    {p.chapters && p.chapters.length > 0 ? (
                      p.chapters.map((ch) => {
                        const isChapterExpanded = expandedChapters[ch.chapter_id];

                        return (
                          <div
                            key={ch.chapter_id}
                            className="rounded-2xl border border-[#DCEAE3] bg-white overflow-hidden shadow-2xs"
                          >
                            {/* Chapter Header */}
                            <div
                              onClick={() => toggleChapter(ch.chapter_id)}
                              className="p-4 flex items-center justify-between gap-3 cursor-pointer select-none hover:bg-[#EAF3ED]/40 transition"
                            >
                              <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-md bg-[#EAF3ED] text-[#0F766E] text-xs font-bold flex items-center justify-center shrink-0">
                                  {ch.chapter_no}
                                </span>
                                <div>
                                  <h4 className="text-xs sm:text-sm font-bold text-[#134E4A]">
                                    {ch.title}
                                  </h4>
                                  <p className="text-[11px] text-[#475569]">
                                    {ch.completed_topics} / {ch.total_topics} topics completed
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3">
                                <span className="text-xs font-bold text-[#0F766E]">
                                  {ch.percentage}%
                                </span>
                                {isChapterExpanded ? (
                                  <ChevronDown className="w-4 h-4 text-[#475569]" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-[#475569]" />
                                )}
                              </div>
                            </div>

                            {/* Topics List Inside Chapter */}
                            {isChapterExpanded && (
                              <div className="border-t border-[#EAF3ED] p-3 space-y-2 bg-[#F5F8F4]/50">
                                {ch.topics && ch.topics.length > 0 ? (
                                  ch.topics.map((top) => (
                                    <div
                                      key={top.topic_id}
                                      className="p-3 rounded-xl bg-white border border-[#EAF3ED] flex items-center justify-between gap-3"
                                    >
                                      <div className="flex items-center gap-2.5">
                                        <div className="w-2 h-2 rounded-full shrink-0">
                                          {top.status === 'completed' ? (
                                            <div className="w-2 h-2 rounded-full bg-emerald-500" />
                                          ) : top.status === 'in_progress' ? (
                                            <div className="w-2 h-2 rounded-full bg-amber-500" />
                                          ) : (
                                            <div className="w-2 h-2 rounded-full bg-slate-300" />
                                          )}
                                        </div>
                                        <div>
                                          <span className="text-xs font-semibold text-[#134E4A]">
                                            Topic {top.topic_no}: {top.title}
                                          </span>
                                          {top.best_score !== null && (
                                            <p className="text-[10px] text-[#475569]">
                                              Best Score: {top.best_score}% &bull; Attempts: {top.attempt_count}
                                            </p>
                                          )}
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-2">
                                        <span
                                          className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                                            top.status === 'completed'
                                              ? 'bg-emerald-100 text-emerald-800'
                                              : top.status === 'in_progress'
                                              ? 'bg-amber-100 text-amber-800'
                                              : 'bg-slate-100 text-slate-600'
                                          }`}
                                        >
                                          {top.status === 'completed'
                                            ? 'Completed'
                                            : top.status === 'in_progress'
                                            ? 'In Progress'
                                            : 'Not Started'}
                                        </span>

                                        <Link
                                          to={`/learn/${p.paper_id}/${ch.chapter_id}/${top.topic_id}`}
                                          className="text-xs font-semibold text-[#0F766E] hover:underline px-2 py-1 rounded"
                                        >
                                          Study &rarr;
                                        </Link>
                                      </div>
                                    </div>
                                  ))
                                ) : (
                                  <p className="text-xs text-[#475569] p-2">
                                    No topics listed for this chapter yet.
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-[#475569] p-2">No chapters found for this paper.</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 6. Recently Completed Topics */}
      {recently_completed && recently_completed.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-[#0F766E]" />
            <h2 className="text-lg font-bold text-[#134E4A] font-['Poppins']">
              Recently Completed Topics
            </h2>
          </div>

          <div className="rounded-3xl border bg-white overflow-hidden shadow-2xs border-[#B8D8CF]">
            <div className="divide-y divide-[#EAF3ED]">
              {recently_completed.map((rc) => (
                <div
                  key={rc.topic_id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#EAF3ED]/30 transition"
                >
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-bold text-[#475569] uppercase tracking-wider">
                      {rc.paper_title} &bull; {rc.chapter_title}
                    </span>
                    <h4 className="text-xs sm:text-sm font-bold text-[#134E4A]">
                      Topic {rc.topic_no}: {rc.title}
                    </h4>
                    <p className="text-[11px] text-[#475569]">
                      Completed {rc.completed_at ? new Date(rc.completed_at).toLocaleDateString() : 'recently'}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      Score: {rc.score}%
                    </span>
                    <Link
                      to={`/learn/${rc.paper_id}/${rc.chapter_id}/${rc.topic_id}`}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
                    >
                      <span>Study Again</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
