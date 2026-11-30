import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  getStudentPerformanceReport,
  getPapers,
} from '../../services/contentService';
import {
  FileText,
  Calendar,
  Filter,
  CheckCircle,
  XCircle,
  AlertCircle,
  Award,
  TrendingUp,
  Clock,
  Printer,
  ChevronRight,
  BookOpen,
  HelpCircle,
  BarChart2,
  Layers,
} from 'lucide-react';

export const PerformanceReportPage = () => {
  const [report, setReport] = useState(null);
  const [papers, setPapers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [quizType, setQuizType] = useState('all');
  const [paperId, setPaperId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const fetchInitial = async () => {
      try {
        const pRes = await getPapers();
        setPapers(pRes.data || []);
      } catch {
        // Silently catch
      }
    };
    fetchInitial();
  }, []);

  const loadReport = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (quizType !== 'all') params.quizType = quizType;
      if (paperId) params.paperId = paperId;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;

      const res = await getStudentPerformanceReport(params);
      setReport(res.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load performance report.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [quizType, paperId, startDate, endDate]);

  const handlePrint = () => {
    window.print();
  };

  const summary = report?.summary || {};
  const paperBreakdown = report?.paper_breakdown || [];
  const chapterBreakdown = report?.chapter_breakdown || [];
  const attemptHistory = report?.attempt_history || [];
  const topicStrengths = report?.topic_strengths || { mastered: [], developing: [], weak: [] };

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 space-y-6 print:py-0 print:px-0">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-6 border-[#B8D8CF]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCEAE3] text-[#0F766E] mb-2">
            <FileText className="w-3.5 h-3.5" />
            <span>Academic Performance Record</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#134E4A] font-['Poppins']">
            Student Performance Report
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Comprehensive audit of assessment scores, accuracy percentages, chapter mastery, and attempt timelines.
          </p>
        </div>

        <div className="flex items-center gap-3 print:hidden">
          <Link
            to="/progress"
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-white text-[#134E4A] border border-[#B8D8CF] hover:bg-[#EAF3ED] transition"
          >
            Syllabus Tracker
          </Link>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Report</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="p-4 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-3 print:hidden">
        <div className="flex items-center gap-2 text-xs font-bold text-[#134E4A]">
          <Filter className="w-4 h-4 text-[#0F766E]" />
          <span>Filter Report Data</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Assessment Type */}
          <div>
            <label className="block text-[11px] font-semibold text-[#475569] mb-1">
              Assessment Type
            </label>
            <select
              value={quizType}
              onChange={(e) => setQuizType(e.target.value)}
              className="w-full text-xs rounded-lg border border-[#B8D8CF] px-3 py-2 bg-[#F5F8F4] focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
            >
              <option value="all">All Quizzes</option>
              <option value="topic">Topic Quizzes</option>
              <option value="chapter">Chapter-End Quizzes</option>
              <option value="weekly">Weekly Challenges</option>
            </select>
          </div>

          {/* Paper */}
          <div>
            <label className="block text-[11px] font-semibold text-[#475569] mb-1">
              Curriculum Paper
            </label>
            <select
              value={paperId}
              onChange={(e) => setPaperId(e.target.value)}
              className="w-full text-xs rounded-lg border border-[#B8D8CF] px-3 py-2 bg-[#F5F8F4] focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
            >
              <option value="">All Papers</option>
              {papers.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.title}
                </option>
              ))}
            </select>
          </div>

          {/* Start Date */}
          <div>
            <label className="block text-[11px] font-semibold text-[#475569] mb-1">
              From Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full text-xs rounded-lg border border-[#B8D8CF] px-3 py-2 bg-[#F5F8F4] focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-[11px] font-semibold text-[#475569] mb-1">
              To Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full text-xs rounded-lg border border-[#B8D8CF] px-3 py-2 bg-[#F5F8F4] focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
            />
          </div>
        </div>

        {(quizType !== 'all' || paperId || startDate || endDate) && (
          <div className="pt-2 flex justify-end">
            <button
              onClick={() => {
                setQuizType('all');
                setPaperId('');
                setStartDate('');
                setEndDate('');
              }}
              className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl text-xs flex items-center gap-2 bg-rose-50 text-rose-800 border border-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="p-16 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-[#0F766E] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-[#475569]">Aggregating performance calculations...</p>
        </div>
      ) : report?.is_empty ? (
        <div className="p-12 text-center rounded-3xl border border-[#B8D8CF] bg-white space-y-4 max-w-md mx-auto">
          <BookOpen className="w-12 h-12 text-[#8BBDB0] mx-auto" />
          <h3 className="text-base font-bold text-[#134E4A]">No Assessment History Found</h3>
          <p className="text-xs text-[#475569] leading-relaxed">
            You have not attempted or submitted any quizzes matching the selected date range or category filters.
          </p>
          <Link
            to="/learn"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition"
          >
            <span>Start Learning &amp; Take a Quiz</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Key KPI Metrics Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-1">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span>Average Score</span>
                <TrendingUp className="w-4 h-4 text-[#0F766E]" />
              </div>
              <div className="text-2xl font-extrabold text-[#134E4A]">
                {summary.average_score}%
              </div>
              <p className="text-[10px] text-slate-500">Across {summary.submitted_attempts} submitted attempts</p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-1">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span>Question Accuracy</span>
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-extrabold text-emerald-700">
                {summary.accuracy_rate}%
              </div>
              <p className="text-[10px] text-slate-500">
                {summary.correct_count} correct / {summary.correct_count + summary.incorrect_count} answered
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-1">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span>Highest Score</span>
                <Award className="w-4 h-4 text-amber-600" />
              </div>
              <div className="text-2xl font-extrabold text-[#134E4A]">
                {summary.highest_score}%
              </div>
              <p className="text-[10px] text-slate-500">Pass rate: {summary.pass_rate}% (&gt;= 50%)</p>
            </div>

            <div className="p-4 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-1">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span>Total Marks</span>
                <BarChart2 className="w-4 h-4 text-[#0F766E]" />
              </div>
              <div className="text-2xl font-extrabold text-[#134E4A]">
                {summary.total_marks_obtained}
                <span className="text-xs text-[#475569] font-normal"> / {summary.total_possible_marks}</span>
              </div>
              <p className="text-[10px] text-slate-500">{summary.unanswered_count} questions left unanswered</p>
            </div>
          </div>

          {/* Paper Mastery Summary */}
          {paperBreakdown.length > 0 && (
            <div className="p-5 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-4">
              <div className="flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#0F766E]" />
                <h3 className="text-sm font-bold text-[#134E4A]">Curriculum Paper Performance</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paperBreakdown.map((pb) => (
                  <div key={pb.paper_id} className="p-4 rounded-xl bg-[#F5F8F4] border border-[#DCEAE3] space-y-2">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-[#134E4A]">{pb.paper_title}</h4>
                      <span className="text-xs font-extrabold text-[#0F766E]">{pb.average_score}% Avg</span>
                    </div>
                    <div className="w-full bg-[#DCEAE3] h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-[#0F766E] h-full rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(100, pb.average_score)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#475569] pt-1">
                      <span>{pb.attempts_count} assessments taken</span>
                      <span>Best score: {pb.best_score}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Chapter Mastery Breakdown */}
          {chapterBreakdown.length > 0 && (
            <div className="p-5 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#0F766E]" />
                  <h3 className="text-sm font-bold text-[#134E4A]">Chapter-Level Mastery Breakdown</h3>
                </div>
                <div className="text-[11px] text-[#475569]">
                  {topicStrengths.mastered.length} Mastered &bull; {topicStrengths.developing.length} Developing &bull; {topicStrengths.weak.length} Needs Focus
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#EAF3ED] text-[#134E4A] uppercase text-[10px] font-bold">
                    <tr>
                      <th className="px-4 py-2.5 rounded-l-lg">Chapter</th>
                      <th className="px-4 py-2.5">Paper</th>
                      <th className="px-4 py-2.5 text-center">Attempts</th>
                      <th className="px-4 py-2.5 text-center">Avg Score</th>
                      <th className="px-4 py-2.5 text-center">Best Score</th>
                      <th className="px-4 py-2.5 text-right rounded-r-lg">Mastery Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAF3ED]">
                    {chapterBreakdown.map((cb) => (
                      <tr key={cb.chapter_id} className="hover:bg-[#F5F8F4] transition">
                        <td className="px-4 py-3 font-semibold text-[#134E4A]">
                          {cb.chapter_no ? `Ch ${cb.chapter_no}: ` : ''}{cb.chapter_title}
                        </td>
                        <td className="px-4 py-3 text-[#475569]">{cb.paper_title}</td>
                        <td className="px-4 py-3 text-center">{cb.attempts_count}</td>
                        <td className="px-4 py-3 text-center font-bold text-[#0F766E]">{cb.average_score}%</td>
                        <td className="px-4 py-3 text-center">{cb.best_score}%</td>
                        <td className="px-4 py-3 text-right">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              cb.mastery_status === 'Mastered'
                                ? 'bg-emerald-100 text-emerald-800'
                                : cb.mastery_status === 'Developing'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {cb.mastery_status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Chronological Attempt History */}
          <div className="p-5 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#0F766E]" />
                <h3 className="text-sm font-bold text-[#134E4A]">Chronological Assessment History</h3>
              </div>
              <span className="text-[11px] text-[#475569]">
                Showing {attemptHistory.length} attempt(s)
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#EAF3ED] text-[#134E4A] uppercase text-[10px] font-bold">
                  <tr>
                    <th className="px-4 py-2.5 rounded-l-lg">Date &amp; Time</th>
                    <th className="px-4 py-2.5">Assessment Title</th>
                    <th className="px-4 py-2.5 text-center">Type</th>
                    <th className="px-4 py-2.5 text-center">Score</th>
                    <th className="px-4 py-2.5 text-center">Marks</th>
                    <th className="px-4 py-2.5 text-center">Correct/Wrong</th>
                    <th className="px-4 py-2.5 text-right rounded-r-lg print:hidden">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAF3ED]">
                  {attemptHistory.map((att) => (
                    <tr key={att.attempt_id} className="hover:bg-[#F5F8F4] transition">
                      <td className="px-4 py-3 text-[#475569] whitespace-nowrap">
                        {new Date(att.submitted_at).toLocaleString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="px-4 py-3 font-semibold text-[#134E4A]">
                        {att.quiz_title}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="capitalize px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EAF3ED] text-[#0F766E]">
                          {att.quiz_type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-center font-bold text-[#0F766E]">
                        {att.score}%
                      </td>
                      <td className="px-4 py-3 text-center text-[#475569]">
                        {att.obtained_marks} / {att.total_marks}
                      </td>
                      <td className="px-4 py-3 text-center text-[11px]">
                        <span className="text-emerald-700 font-bold">{att.correct_count}</span>
                        <span className="text-slate-400"> / </span>
                        <span className="text-rose-600 font-bold">{att.incorrect_count}</span>
                      </td>
                      <td className="px-4 py-3 text-right print:hidden">
                        {att.quiz_id ? (
                          <Link
                            to={`/quiz/${att.quiz_id}/result/${att.attempt_id}`}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F766E] hover:underline"
                          >
                            <span>Review</span>
                            <ChevronRight className="w-3 h-3" />
                          </Link>
                        ) : (
                          <span className="text-slate-400 text-[10px]">Archived</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
