import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getAdminAnalyticsSummary } from '../../services/contentService';
import {
  BarChart3,
  Users,
  CheckCircle,
  TrendingUp,
  Award,
  BookOpen,
  Calendar,
  AlertTriangle,
  Layers,
  Crown,
  FileQuestion,
  HelpCircle,
  Sparkles,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';

export const AdminAnalyticsPage = () => {
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminAnalyticsSummary({ period });
      setData(res.data);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load analytics dashboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [period]);

  const metrics = data?.metrics || {};
  const students = metrics.students || {};
  const attempts = metrics.quiz_attempts || {};
  const performance = metrics.academic_performance || {};
  const assets = metrics.curriculum_assets || {};
  const hardestChapters = metrics.hardest_chapters || [];
  const subs = metrics.subscriptions || {};
  const scoreDist = performance.score_distribution || { high: 0, medium: 0, low: 0 };

  const totalEvaluated = (scoreDist.high || 0) + (scoreDist.medium || 0) + (scoreDist.low || 0);
  const highPercent = totalEvaluated > 0 ? Math.round((scoreDist.high / totalEvaluated) * 100) : 0;
  const medPercent = totalEvaluated > 0 ? Math.round((scoreDist.medium / totalEvaluated) * 100) : 0;
  const lowPercent = totalEvaluated > 0 ? Math.round((scoreDist.low / totalEvaluated) * 100) : 0;

  return (
    <div className="py-8 max-w-7xl mx-auto px-4 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b pb-6 border-[#B8D8CF]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#DCEAE3] text-[#0F766E] mb-2">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Executive Analytics &amp; KPIs</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#134E4A] font-['Poppins']">
            Platform Analytics Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Real-time telemetry on student registrations, quiz submissions, academic scoring distribution, and curriculum difficulty.
          </p>
        </div>

        {/* Time Period Filter Pills */}
        <div className="flex items-center gap-2 bg-white p-1 rounded-2xl border border-[#B8D8CF] shadow-xs">
          {[
            { label: 'All Time', val: 'all' },
            { label: 'Last 7 Days', val: '7d' },
            { label: 'Last 30 Days', val: '30d' },
            { label: 'Last 90 Days', val: '90d' },
          ].map((pill) => (
            <button
              key={pill.val}
              onClick={() => setPeriod(pill.val)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition cursor-pointer ${
                period === pill.val
                  ? 'bg-[#0F766E] text-white shadow-xs'
                  : 'text-[#475569] hover:bg-[#F5F8F4]'
              }`}
            >
              {pill.label}
            </button>
          ))}
          <button
            onClick={fetchAnalytics}
            title="Refresh"
            className="p-1.5 text-[#0F766E] hover:bg-[#EAF3ED] rounded-xl transition cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl text-xs flex items-center gap-2 bg-rose-50 text-rose-800 border border-rose-200">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="p-16 text-center space-y-3">
          <div className="w-8 h-8 border-3 border-[#0F766E] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-[#475569]">Compiling administrative telemetry...</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Top Row: Primary Key Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Registrations */}
            <div className="p-5 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span className="font-semibold">Student Accounts</span>
                <div className="w-8 h-8 rounded-xl bg-teal-50 text-[#0F766E] flex items-center justify-center">
                  <Users className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-[#134E4A]">{students.total || 0}</div>
              <div className="text-[11px] text-[#475569] flex items-center justify-between pt-1 border-t border-[#EAF3ED]">
                <span>Active: <strong>{students.active || 0}</strong></span>
                <span className="text-[#0F766E] font-bold">+{students.period_new || 0} in period</span>
              </div>
              <p className="text-[9px] text-slate-400 italic">Formula: Total verified student records in period.</p>
            </div>

            {/* Quiz Attempts */}
            <div className="p-5 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span className="font-semibold">Total Quiz Attempts</span>
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <CheckCircle className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-[#134E4A]">{attempts.total || 0}</div>
              <div className="text-[11px] text-[#475569] flex items-center justify-between pt-1 border-t border-[#EAF3ED]">
                <span>Submitted: <strong>{attempts.submitted || 0}</strong></span>
                <span>In Progress: <strong>{attempts.in_progress || 0}</strong></span>
              </div>
              <p className="text-[9px] text-slate-400 italic">Formula: Total student attempts initialized &amp; submitted.</p>
            </div>

            {/* Platform Average Score */}
            <div className="p-5 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span className="font-semibold">Platform Average Score</span>
                <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-emerald-700">{performance.average_score || 0}%</div>
              <div className="text-[11px] text-[#475569] flex items-center justify-between pt-1 border-t border-[#EAF3ED]">
                <span>Pass Rate: <strong>{performance.pass_rate || 0}%</strong></span>
                <span>Distinction: <strong>{performance.distinction_rate || 0}%</strong></span>
              </div>
              <p className="text-[9px] text-slate-400 italic">Formula: Sum of scores / total submitted attempts.</p>
            </div>

            {/* Premium Revenue */}
            <div className="p-5 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-2">
              <div className="flex items-center justify-between text-xs text-[#475569]">
                <span className="font-semibold">Premium Subscribers</span>
                <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <Crown className="w-4 h-4" />
                </div>
              </div>
              <div className="text-3xl font-extrabold text-[#134E4A]">{subs.active || 0}</div>
              <div className="text-[11px] text-[#475569] flex items-center justify-between pt-1 border-t border-[#EAF3ED]">
                <span>Total Orders: <strong>{subs.total || 0}</strong></span>
                <span className="text-emerald-700 font-bold">{subs.total_revenue_bdt || 0} BDT</span>
              </div>
              <p className="text-[9px] text-slate-400 italic">Formula: Active paid passes with valid end_date.</p>
            </div>
          </div>

          {/* Second Row: Score Distribution & Assessment Volume */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Score Distribution Breakdown */}
            <div className="p-6 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-[#0F766E]" />
                  <h3 className="text-sm font-bold text-[#134E4A]">Score Distribution Analysis</h3>
                </div>
                <span className="text-xs text-[#475569] font-medium">{totalEvaluated} Total Submissions</span>
              </div>

              <div className="space-y-3">
                {/* High Tier */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-emerald-800">Distinction (80% - 100%)</span>
                    <span className="font-bold text-emerald-800">{scoreDist.high} ({highPercent}%)</span>
                  </div>
                  <div className="w-full bg-[#EAF3ED] h-2.5 rounded-full overflow-hidden">
                    <div className="bg-emerald-600 h-full rounded-full" style={{ width: `${highPercent}%` }} />
                  </div>
                </div>

                {/* Medium Tier */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-amber-800">Passing (50% - 79%)</span>
                    <span className="font-bold text-amber-800">{scoreDist.medium} ({medPercent}%)</span>
                  </div>
                  <div className="w-full bg-[#EAF3ED] h-2.5 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${medPercent}%` }} />
                  </div>
                </div>

                {/* Low Tier */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-rose-800">Needs Focus (&lt; 50%)</span>
                    <span className="font-bold text-rose-800">{scoreDist.low} ({lowPercent}%)</span>
                  </div>
                  <div className="w-full bg-[#EAF3ED] h-2.5 rounded-full overflow-hidden">
                    <div className="bg-rose-500 h-full rounded-full" style={{ width: `${lowPercent}%` }} />
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#F5F8F4] border border-[#DCEAE3] text-[11px] text-[#475569] space-y-1">
                <div className="font-bold text-[#134E4A]">Metric Documentation:</div>
                <div>&bull; Pass Rate: Numerator: Attempts scoring &gt;= 50% | Denominator: Total submitted attempts.</div>
                <div>&bull; Distinction Rate: Numerator: Attempts scoring &gt;= 80% | Denominator: Total submitted attempts.</div>
              </div>
            </div>

            {/* Assessment Types & Question Bank Statistics */}
            <div className="p-6 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileQuestion className="w-4 h-4 text-[#0F766E]" />
                  <h3 className="text-sm font-bold text-[#134E4A]">Question Bank &amp; Curriculum Assets</h3>
                </div>
                <Link to="/admin/quizzes" className="text-xs font-bold text-[#0F766E] hover:underline flex items-center gap-1">
                  <span>Manage</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3 text-center">
                <div className="p-3 rounded-xl bg-[#F5F8F4] border border-[#DCEAE3]">
                  <div className="text-xl font-extrabold text-[#134E4A]">{assets.questions?.total || 0}</div>
                  <div className="text-[11px] text-[#475569] mt-0.5">Total Questions in Bank</div>
                  <div className="text-[10px] text-emerald-700 mt-1 font-semibold">
                    {assets.questions?.published || 0} Published &bull; {assets.questions?.ai_drafts || 0} AI Drafts
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#F5F8F4] border border-[#DCEAE3]">
                  <div className="text-xl font-extrabold text-[#134E4A]">{assets.resources || 0}</div>
                  <div className="text-[11px] text-[#475569] mt-0.5">Learning Resources</div>
                  <div className="text-[10px] text-[#0F766E] mt-1 font-semibold">Notes, PDFs &amp; Videos</div>
                </div>

                <div className="p-3 rounded-xl bg-[#F5F8F4] border border-[#DCEAE3]">
                  <div className="text-xl font-extrabold text-[#134E4A]">{assets.chapters || 0}</div>
                  <div className="text-[11px] text-[#475569] mt-0.5">Syllabus Chapters</div>
                  <div className="text-[10px] text-slate-500 mt-1">{assets.topics || 0} Topics Defined</div>
                </div>

                <div className="p-3 rounded-xl bg-[#F5F8F4] border border-[#DCEAE3]">
                  <div className="text-xl font-extrabold text-[#134E4A]">{assets.quizzes || 0}</div>
                  <div className="text-[11px] text-[#475569] mt-0.5">Published Quizzes</div>
                  <div className="text-[10px] text-slate-500 mt-1">Topic, Chapter &amp; Weekly</div>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-[#475569] pt-2 border-t border-[#EAF3ED]">
                <span>Attempts: <strong>{attempts.by_type?.topic || 0}</strong> Topic &bull; <strong>{attempts.by_type?.chapter || 0}</strong> Chapter &bull; <strong>{attempts.by_type?.weekly || 0}</strong> Challenge</span>
              </div>
            </div>
          </div>

          {/* Third Row: Curriculum Difficulty Index (Hardest Chapters) */}
          <div className="p-6 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <h3 className="text-sm font-bold text-[#134E4A]">
                  Curriculum Difficulty Index: Chapters with Lowest Student Scores
                </h3>
              </div>
              <span className="text-xs text-[#475569]">Pedagogical revision priorities</span>
            </div>

            {hardestChapters.length === 0 ? (
              <p className="text-xs text-[#475569] italic py-3">
                No chapter assessment score data recorded yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#EAF3ED] text-[#134E4A] uppercase text-[10px] font-bold">
                    <tr>
                      <th className="px-4 py-2.5 rounded-l-lg">Chapter Title</th>
                      <th className="px-4 py-2.5">Paper</th>
                      <th className="px-4 py-2.5 text-center">Attempt Count</th>
                      <th className="px-4 py-2.5 text-center">Student Avg Score</th>
                      <th className="px-4 py-2.5 text-right rounded-r-lg">Curriculum Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAF3ED]">
                    {hardestChapters.map((ch, idx) => (
                      <tr key={ch.chapter_id} className="hover:bg-[#F5F8F4] transition">
                        <td className="px-4 py-3 font-semibold text-[#134E4A]">
                          #{idx + 1} {ch.chapter_no ? `Ch ${ch.chapter_no}: ` : ''}{ch.title}
                        </td>
                        <td className="px-4 py-3 text-[#475569]">{ch.paper_title}</td>
                        <td className="px-4 py-3 text-center">{ch.attempt_count}</td>
                        <td className="px-4 py-3 text-center font-bold text-rose-600">
                          {ch.average_score !== null ? `${ch.average_score}%` : 'N/A'}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-100 text-rose-800">
                            High Struggle Area
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
