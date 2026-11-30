import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  getAdminQuizAttempts,
  getAdminQuizMonitoringMetrics,
  getAdminQuizAttemptDetail,
} from '../../services/contentService';
import {
  ShieldCheck,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  X,
  Calendar,
  AlertCircle,
  Users,
  Award,
  Layers,
  ArrowRight,
} from 'lucide-react';

export const AdminQuizMonitoringPage = () => {
  const [attempts, setAttempts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, totalPages: 1 });
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [quizType, setQuizType] = useState('');
  const [status, setStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [page, setPage] = useState(1);

  // Modal State for Inspection
  const [selectedAttemptId, setSelectedAttemptId] = useState(null);
  const [attemptDetail, setAttemptDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState(null);

  const fetchAttemptsAndMetrics = async () => {
    setLoading(true);
    setError(null);
    try {
      const [attemptsRes, metricsRes] = await Promise.all([
        getAdminQuizAttempts({
          page,
          limit: 15,
          search: search.trim() || undefined,
          quiz_type: quizType || undefined,
          status: status || undefined,
          start_date: startDate || undefined,
          end_date: endDate || undefined,
        }),
        getAdminQuizMonitoringMetrics(),
      ]);

      const attData = attemptsRes.data?.data || attemptsRes.data || attemptsRes;
      setAttempts(attData.attempts || []);
      setPagination(attData.pagination || { total: 0, page: 1, limit: 15, totalPages: 1 });

      const metData = metricsRes.data?.data || metricsRes.data || metricsRes;
      setMetrics(metData);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load quiz monitoring data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttemptsAndMetrics();
  }, [page, quizType, status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchAttemptsAndMetrics();
  };

  const handleResetFilters = () => {
    setSearch('');
    setQuizType('');
    setStatus('');
    setStartDate('');
    setEndDate('');
    setPage(1);
  };

  const handleOpenDetail = async (attemptId) => {
    setSelectedAttemptId(attemptId);
    setLoadingDetail(true);
    setDetailError(null);
    try {
      const res = await getAdminQuizAttemptDetail(attemptId);
      const data = res.data?.data || res.data || res;
      setAttemptDetail(data);
    } catch (err) {
      setDetailError(err.response?.data?.message || err.message || 'Failed to load attempt details.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCloseDetail = () => {
    setSelectedAttemptId(null);
    setAttemptDetail(null);
  };

  return (
    <div className="space-y-6 py-6 max-w-7xl mx-auto px-4" style={{ color: '#1E293B' }}>
      {/* 1. Header Navigation & Breadcrumbs */}
      <div
        className="border-b pb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
        style={{ borderColor: '#B8D8CF' }}
      >
        <div>
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2"
            style={{ backgroundColor: '#DCEAE3', color: '#0F766E' }}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Academic Performance Control</span>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-extrabold tracking-tight"
            style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}
          >
            Monitor Student Quiz Results
          </h1>
          <p className="text-xs sm:text-sm mt-1 text-[#475569]">
            Audit all assessment attempts, score distributions, submitted student answers, and educational explanations.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EAF3ED] text-[#0F766E] border border-[#B8D8CF] hover:bg-[#DCEAE3] transition shadow-2xs"
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Workspace</span>
          </Link>
          <button
            onClick={() => fetchAttemptsAndMetrics()}
            className="p-2 rounded-xl text-[#0F766E] bg-white border border-[#B8D8CF] hover:bg-[#EAF3ED] transition cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Top Summary Metrics Cards */}
      {metrics && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {/* Total Attempts */}
          <div
            className="p-4 rounded-2xl border shadow-2xs space-y-1"
            style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#475569]">
              Total Attempts
            </span>
            <div className="text-2xl font-extrabold text-[#134E4A] font-['Poppins']">
              {metrics.total_attempts}
            </div>
            <p className="text-[11px] text-[#475569]">
              {metrics.submitted_attempts} submitted &bull; {metrics.in_progress_attempts} active
            </p>
          </div>

          {/* Participating Students */}
          <div
            className="p-4 rounded-2xl border shadow-2xs space-y-1"
            style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#475569]">
              Students
            </span>
            <div className="text-2xl font-extrabold text-[#0F766E] font-['Poppins']">
              {metrics.total_participating_students}
            </div>
            <p className="text-[11px] text-[#475569]">Distinct active examinees</p>
          </div>

          {/* Average Score */}
          <div
            className="p-4 rounded-2xl border shadow-2xs space-y-1"
            style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#475569]">
              Average Score
            </span>
            <div className="text-2xl font-extrabold text-[#134E4A] font-['Poppins']">
              {metrics.average_score}%
            </div>
            <p className="text-[11px] text-[#475569]">Platform-wide mean</p>
          </div>

          {/* Highest & Lowest Score */}
          <div
            className="p-4 rounded-2xl border shadow-2xs space-y-1"
            style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#475569]">
              Score Extremes
            </span>
            <div className="flex items-baseline gap-2 text-2xl font-extrabold text-[#134E4A] font-['Poppins']">
              <span className="text-emerald-700">{metrics.highest_score}%</span>
              <span className="text-xs text-[#475569]">/</span>
              <span className="text-rose-600">{metrics.lowest_score}%</span>
            </div>
            <p className="text-[11px] text-[#475569]">Max vs Min submitted</p>
          </div>

          {/* Pass Rate */}
          <div
            className="p-4 rounded-2xl border shadow-2xs space-y-1 col-span-2 sm:col-span-1"
            style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#475569]">
              Pass Rate (&ge;60%)
            </span>
            <div className="text-2xl font-extrabold text-emerald-800 font-['Poppins']">
              {metrics.pass_rate}%
            </div>
            <p className="text-[11px] text-[#475569]">Meets mastery threshold</p>
          </div>
        </div>
      )}

      {/* 3. Search & Filter Bar */}
      <div
        className="p-4 sm:p-5 rounded-3xl border shadow-2xs space-y-4"
        style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
      >
        <form onSubmit={handleSearchSubmit} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-[#475569]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search student name or email..."
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-white border border-[#B8D8CF] focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
              />
            </div>

            {/* Quiz Type Dropdown */}
            <div>
              <select
                value={quizType}
                onChange={(e) => {
                  setQuizType(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-[#B8D8CF] focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
              >
                <option value="">All Assessment Types</option>
                <option value="topic">Topic Quizzes</option>
                <option value="chapter">Chapter Quizzes</option>
                <option value="weekly">Weekly Challenges</option>
              </select>
            </div>

            {/* Status Dropdown */}
            <div>
              <select
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
                className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-[#B8D8CF] focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
              >
                <option value="">All Attempt Statuses</option>
                <option value="submitted">Submitted Only</option>
                <option value="in_progress">In Progress</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2 px-4 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-2xs cursor-pointer"
              >
                Filter Results
              </button>
              {(search || quizType || status || startDate || endDate) && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="py-2 px-3 rounded-xl text-xs font-semibold text-[#475569] bg-white border border-[#B8D8CF] hover:bg-[#EAF3ED] transition cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Date Range Row */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#DCEAE3] text-xs text-[#475569]">
            <span className="font-semibold text-[#134E4A]">Date Range:</span>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px]">From:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                className="px-2 py-1 text-xs rounded-lg bg-white border border-[#B8D8CF]"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[11px]">To:</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                className="px-2 py-1 text-xs rounded-lg bg-white border border-[#B8D8CF]"
              />
            </div>
          </div>
        </form>
      </div>

      {/* 4. Results Table */}
      <div className="rounded-3xl border bg-white overflow-hidden shadow-2xs border-[#B8D8CF]">
        <div className="p-4 sm:p-5 border-b border-[#EAF3ED] flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-[#134E4A] font-['Poppins']">
              Assessment Attempt Records ({pagination.total})
            </h3>
            <p className="text-xs text-[#475569]">
              Showing page {pagination.page} of {pagination.totalPages}
            </p>
          </div>

          <span className="text-xs font-semibold text-[#0F766E] bg-[#EAF3ED] px-2.5 py-1 rounded-lg border border-[#B8D8CF]">
            {attempts.length} loaded
          </span>
        </div>

        {loading ? (
          <div className="p-12 text-center space-y-3">
            <div
              className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin mx-auto"
              style={{ borderColor: '#0F766E', borderTopColor: 'transparent' }}
            />
            <p className="text-xs text-[#475569]">Querying database records...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center text-rose-600 text-xs">{error}</div>
        ) : attempts.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-xs text-[#475569]">No quiz attempt records match the chosen filter.</p>
            <button
              onClick={handleResetFilters}
              className="text-xs font-bold text-[#0F766E] hover:underline"
            >
              Reset filters to view all records
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F8F4] text-[#475569] font-bold uppercase tracking-wider text-[10px] border-b border-[#EAF3ED]">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Quiz &amp; Type</th>
                  <th className="py-3 px-4">Curriculum Scope</th>
                  <th className="py-3 px-4 text-center">Score</th>
                  <th className="py-3 px-4 text-center">Breakdown (C / I / U)</th>
                  <th className="py-3 px-4">Attempt Date</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAF3ED]">
                {attempts.map((att) => (
                  <tr key={att._id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4">
                      <div>
                        <span className="font-bold text-xs text-[#134E4A] block">
                          {att.student.name}
                        </span>
                        <span className="text-[10px] text-[#475569]">{att.student.email}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div>
                        <span className="font-semibold text-xs text-[#134E4A] block">
                          {att.quiz.title}
                        </span>
                        <span className="inline-block mt-0.5 text-[9px] uppercase font-extrabold px-1.5 py-0.5 rounded bg-[#EAF3ED] text-[#0F766E] border border-[#B8D8CF]">
                          {att.quiz.quiz_type}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-[11px] text-[#475569]">
                      <div className="max-w-[180px] truncate" title={att.hierarchy.paper_title}>
                        <span className="font-medium text-[#134E4A]">
                          {att.hierarchy.paper_title}
                        </span>
                        {att.hierarchy.chapter_title && (
                          <span className="block text-[10px]">
                            &bull; {att.hierarchy.chapter_title}
                          </span>
                        )}
                        {att.hierarchy.topic_title && (
                          <span className="block text-[10px] text-[#0F766E]">
                            &bull; {att.hierarchy.topic_title}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded-lg border ${
                          att.score >= 80
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : att.score >= 60
                            ? 'bg-teal-50 text-[#0F766E] border-teal-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        {att.score}%
                      </span>
                      <span className="block text-[10px] text-[#475569] mt-0.5">
                        {att.obtained_marks}/{att.total_marks} marks
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-center text-[11px]">
                      <div className="inline-flex items-center gap-1.5 text-[11px]">
                        <span className="text-emerald-700 font-bold" title="Correct">
                          ✓ {att.correct_count}
                        </span>
                        <span className="text-[#475569]">&bull;</span>
                        <span className="text-rose-600 font-bold" title="Incorrect">
                          ✗ {att.incorrect_count}
                        </span>
                        <span className="text-[#475569]">&bull;</span>
                        <span className="text-amber-600 font-bold" title="Unanswered">
                          ? {att.unanswered_count}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-[11px] text-[#475569]">
                      {att.submitted_at
                        ? new Date(att.submitted_at).toLocaleString()
                        : new Date(att.created_at).toLocaleString()}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${
                          att.status === 'submitted'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {att.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenDetail(att._id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg bg-[#EAF3ED] text-[#0F766E] hover:bg-[#DCEAE3] transition cursor-pointer"
                        title="View Detailed Student Submission"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Inspect</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Controls */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-[#EAF3ED] flex items-center justify-between">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#B8D8CF] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EAF3ED] transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous</span>
            </button>

            <span className="text-xs text-[#475569]">
              Page {pagination.page} of {pagination.totalPages}
            </span>

            <button
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#B8D8CF] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EAF3ED] transition cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* 5. Detailed Attempt Review Modal */}
      {selectedAttemptId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="bg-white rounded-3xl border border-[#B8D8CF] shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden"
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-[#EAF3ED] flex items-center justify-between bg-[#F5F8F4]">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F766E]">
                  Submission Audit
                </span>
                <h3 className="text-base font-bold text-[#134E4A] font-['Poppins']">
                  Detailed Attempt Inspection
                </h3>
              </div>
              <button
                onClick={handleCloseDetail}
                className="p-1.5 rounded-xl text-[#475569] hover:bg-[#EAF3ED] hover:text-[#0F766E] transition cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {loadingDetail ? (
                <div className="py-12 text-center space-y-3">
                  <div
                    className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin mx-auto"
                    style={{ borderColor: '#0F766E', borderTopColor: 'transparent' }}
                  />
                  <p className="text-xs text-[#475569]">Loading student submission details...</p>
                </div>
              ) : detailError ? (
                <div className="p-4 rounded-xl text-xs bg-rose-50 text-rose-800 border border-rose-200">
                  {detailError}
                </div>
              ) : attemptDetail ? (
                <>
                  {/* Student & Quiz Summary */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-[#F5F8F4] border border-[#B8D8CF]">
                    <div>
                      <span className="text-[10px] font-bold uppercase text-[#475569]">
                        Student Information
                      </span>
                      <h4 className="text-sm font-bold text-[#134E4A]">
                        {attemptDetail.student?.name}
                      </h4>
                      <p className="text-xs text-[#475569]">{attemptDetail.student?.email}</p>
                      {attemptDetail.student?.phone && (
                        <p className="text-xs text-[#475569]">{attemptDetail.student?.phone}</p>
                      )}
                    </div>

                    <div>
                      <span className="text-[10px] font-bold uppercase text-[#475569]">
                        Quiz &amp; Scope
                      </span>
                      <h4 className="text-sm font-bold text-[#134E4A]">
                        {attemptDetail.quiz?.title}
                      </h4>
                      <p className="text-xs text-[#475569]">
                        {attemptDetail.quiz?.hierarchy?.paper_title}
                        {attemptDetail.quiz?.hierarchy?.chapter_title &&
                          ` • ${attemptDetail.quiz?.hierarchy?.chapter_title}`}
                      </p>
                    </div>
                  </div>

                  {/* Performance Badges */}
                  <div className="grid grid-cols-4 gap-2 text-center">
                    <div className="p-3 rounded-xl bg-teal-50 border border-teal-200">
                      <span className="text-[10px] text-[#475569] block">Score</span>
                      <span className="text-lg font-extrabold text-[#0F766E] font-['Poppins']">
                        {attemptDetail.attempt.score}%
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                      <span className="text-[10px] text-[#475569] block">Correct</span>
                      <span className="text-lg font-extrabold text-emerald-800 font-['Poppins']">
                        {attemptDetail.attempt.correct_count}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
                      <span className="text-[10px] text-[#475569] block">Incorrect</span>
                      <span className="text-lg font-extrabold text-rose-800 font-['Poppins']">
                        {attemptDetail.attempt.incorrect_count}
                      </span>
                    </div>
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
                      <span className="text-[10px] text-[#475569] block">Unanswered</span>
                      <span className="text-lg font-extrabold text-amber-800 font-['Poppins']">
                        {attemptDetail.attempt.unanswered_count}
                      </span>
                    </div>
                  </div>

                  {/* Question by Question Review */}
                  <div className="space-y-4">
                    <h4 className="text-sm font-bold text-[#134E4A] font-['Poppins']">
                      Question-by-Question Evaluation ({attemptDetail.questions?.length || 0})
                    </h4>

                    {attemptDetail.questions && attemptDetail.questions.length > 0 ? (
                      attemptDetail.questions.map((q) => (
                        <div
                          key={q._id}
                          className="p-4 rounded-2xl border space-y-3"
                          style={{
                            background: q.is_correct
                              ? '#F0FDF4'
                              : q.is_unanswered
                              ? '#FFFBEB'
                              : '#FFF1F2',
                            borderColor: q.is_correct
                              ? '#BBF7D0'
                              : q.is_unanswered
                              ? '#FDE68A'
                              : '#FECDD3',
                          }}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <span className="text-xs font-bold text-[#134E4A]">
                              Q{q.question_no}: {q.question_text}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${
                                q.is_correct
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                                  : q.is_unanswered
                                  ? 'bg-amber-100 text-amber-800 border-amber-300'
                                  : 'bg-rose-100 text-rose-800 border-rose-300'
                              }`}
                            >
                              {q.is_correct
                                ? `+${q.positive_marks} Marks`
                                : q.is_unanswered
                                ? 'Unanswered (0)'
                                : 'Incorrect (0)'}
                            </span>
                          </div>

                          {/* Options grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                            {q.options &&
                              q.options.map((opt) => {
                                const isChosen = q.student_choice === opt.option_label;
                                const isRightAnswer = q.correct_answer === opt.option_label;

                                return (
                                  <div
                                    key={opt.option_label}
                                    className={`p-2.5 rounded-xl border flex items-center gap-2 ${
                                      isRightAnswer
                                        ? 'bg-emerald-100/70 border-emerald-400 font-semibold text-emerald-900'
                                        : isChosen
                                        ? 'bg-rose-100 border-rose-400 font-semibold text-rose-900'
                                        : 'bg-white border-slate-200 text-slate-700'
                                    }`}
                                  >
                                    <span className="w-5 h-5 rounded-md bg-white/80 border border-black/10 flex items-center justify-center text-[10px] font-bold">
                                      {opt.option_label}
                                    </span>
                                    <span className="flex-1">{opt.option_text}</span>
                                    {isRightAnswer && (
                                      <span className="text-[10px] font-bold text-emerald-800">
                                        ✓ Correct
                                      </span>
                                    )}
                                    {isChosen && !isRightAnswer && (
                                      <span className="text-[10px] font-bold text-rose-800">
                                        ✗ Selected
                                      </span>
                                    )}
                                  </div>
                                );
                              })}
                          </div>

                          {/* Explanation */}
                          {q.explanation && (
                            <div className="p-2.5 rounded-xl bg-white/80 border border-black/5 text-[11px] text-[#475569]">
                              <span className="font-bold text-[#134E4A]">Explanation: </span>
                              {q.explanation}
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[#475569]">No questions recorded for this quiz.</p>
                    )}
                  </div>
                </>
              ) : null}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-[#EAF3ED] bg-[#F5F8F4] flex justify-end">
              <button
                onClick={handleCloseDetail}
                className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#134E4A] transition cursor-pointer"
              >
                Close Inspection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
