import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getLeaderboard, getMySubscription } from '../../services/contentService';
import {
  Trophy,
  Award,
  Crown,
  Medal,
  Calendar,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  TrendingUp,
  User,
  Lock,
} from 'lucide-react';

export const LeaderboardPage = () => {
  const { isAuthenticated, isAdmin } = useAuth();
  const [timeframe, setTimeframe] = useState('all_time');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subscription, setSubscription] = useState(null);
  const [isSubLoading, setIsSubLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check subscription first
  useEffect(() => {
    let isMounted = true;
    if (!isAuthenticated) {
      setIsSubLoading(false);
      setLoading(false);
      return;
    }

    if (isAdmin) {
      setSubscription({ status: 'active', is_admin: true });
      setIsSubLoading(false);
      return;
    }

    const checkSub = async () => {
      try {
        const subRes = await getMySubscription();
        if (isMounted) {
          setSubscription(subRes?.data || null);
        }
      } catch (e) {
        if (isMounted) setSubscription(null);
      } finally {
        if (isMounted) setIsSubLoading(false);
      }
    };
    checkSub();
    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, isAdmin]);

  const isPremiumActive =
    isAdmin ||
    (subscription &&
      subscription.status === 'active' &&
      new Date(subscription.end_date) > new Date());

  const fetchLeaderboard = async (selectedTimeframe = timeframe, selectedPage = page) => {
    if (!isAuthenticated || (!isAdmin && !isPremiumActive && !isSubLoading)) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await getLeaderboard({
        timeframe: selectedTimeframe,
        page: selectedPage,
        limit: 15,
      });
      const leaderboardData = res.data?.data || res.data || res;
      setData(leaderboardData);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load leaderboard.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isSubLoading && (isPremiumActive || isAdmin)) {
      fetchLeaderboard(timeframe, page);
    }
  }, [timeframe, page, isSubLoading, isPremiumActive, isAdmin]);

  const handleTimeframeChange = (newTimeframe) => {
    if (newTimeframe !== timeframe) {
      setTimeframe(newTimeframe);
      setPage(1);
    }
  };

  const podiumOrder = [1, 0, 2]; // 2nd, 1st, 3rd visual podium arrangement

  if (isSubLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-3">
        <div className="w-10 h-10 border-4 border-[#0F766E] border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-[#475569]">Verifying subscription status...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="p-8 sm:p-12 rounded-3xl border border-[#B8D8CF] bg-[#F5F8F4] space-y-6 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-xs">
            <Crown className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-[#134E4A] font-['Poppins']">
              Premium Leaderboard &amp; Rankings
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-md mx-auto">
              Leaderboard is exclusive to BioLearn BD Premium subscribers. Please log in with your premium account to view national rankings and competitive standings.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/login"
              state={{ from: { pathname: '/leaderboard' } }}
              className="px-6 py-2.5 rounded-xl font-bold text-xs text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-xs"
            >
              Log In
            </Link>
            <Link
              to="/register"
              state={{ from: { pathname: '/leaderboard' } }}
              className="px-6 py-2.5 rounded-xl font-bold text-xs bg-white border border-[#0F766E] text-[#0F766E] hover:bg-[#EAF3ED] transition"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isPremiumActive) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center">
        <div className="p-8 sm:p-12 rounded-3xl border border-amber-300 bg-[#FFFDF5] space-y-6 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-xs">
            <Crown className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              <Lock className="w-3.5 h-3.5" />
              <span>Premium Subscriber Only</span>
            </div>
            <h2 className="text-2xl font-bold text-[#134E4A] font-['Poppins']">
              Leaderboard is Only Shown to Premium Subscribers
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-lg mx-auto">
              Unlock BioLearn BD Premium to access full national ranking standings, track accuracy benchmarks, compare scores with top HSC biology scholars, and participate in weekly competitive challenges.
            </p>
          </div>
          <div className="pt-2">
            <Link
              to="/premium"
              className="inline-flex items-center gap-2 px-7 py-3 rounded-xl font-bold text-xs text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-md"
            >
              <Crown className="w-4 h-4 text-amber-300" />
              <span>Unlock Premium Subscription (99 BDT)</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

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
            <Trophy className="w-3.5 h-3.5" />
            <span>National Student Arena</span>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-extrabold tracking-tight"
            style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}
          >
            Leaderboard &amp; Rankings
          </h1>
          <p className="text-xs sm:text-sm mt-1 text-[#475569]">
            Measure your performance against biology students nationwide. Earn points from topic quizzes and weekly model challenges.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Timeframe Toggle Buttons */}
          <div className="bg-[#EAF3ED] p-1 rounded-2xl border border-[#B8D8CF] flex items-center">
            <button
              onClick={() => handleTimeframeChange('all_time')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                timeframe === 'all_time'
                  ? 'bg-[#0F766E] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F766E]'
              }`}
            >
              All-Time Scholars
            </button>
            <button
              onClick={() => handleTimeframeChange('weekly')}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                timeframe === 'weekly'
                  ? 'bg-[#0F766E] text-white shadow-xs'
                  : 'text-[#475569] hover:text-[#0F766E]'
              }`}
            >
              Weekly Arena
            </button>
          </div>

          <button
            onClick={() => fetchLeaderboard(timeframe, page)}
            className="p-2 rounded-xl text-[#0F766E] bg-white border border-[#B8D8CF] hover:bg-[#EAF3ED] transition cursor-pointer"
            title="Refresh Leaderboard"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {loading && (
        <div className="min-h-[50vh] flex flex-col items-center justify-center p-6 space-y-4">
          <div
            className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin"
            style={{ borderColor: '#0F766E', borderTopColor: 'transparent' }}
          />
          <p className="text-sm font-medium text-[#475569]">Calculating national standings...</p>
        </div>
      )}

      {error && !loading && (
        <div className="p-8 rounded-3xl border text-center space-y-4 shadow-sm bg-rose-50 border-rose-200">
          <AlertCircle className="w-12 h-12 mx-auto text-rose-500" />
          <h2 className="text-xl font-bold text-rose-900 font-['Poppins']">
            Could Not Load Rankings
          </h2>
          <p className="text-xs text-rose-700">{error}</p>
          <button
            onClick={() => fetchLeaderboard(timeframe, page)}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && data && (
        <>
          {/* 2. Top 3 Podium (Rendered on Page 1 if participants >= 3) */}
          {page === 1 && data.podium && data.podium.length > 0 && (
            <div className="pt-4 pb-2">
              <div className="text-center mb-6">
                <span className="text-xs uppercase font-extrabold tracking-wider text-[#0F766E]">
                  Hall of Excellence
                </span>
                <h3 className="text-xl font-bold text-[#134E4A] font-['Poppins'] mt-0.5">
                  Top Performing Scholars
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto items-end">
                {/* Visual Order: 2nd place, 1st place, 3rd place */}
                {podiumOrder.map((index) => {
                  const student = data.podium[index];
                  if (!student) return null;

                  const isFirst = student.rank === 1;
                  const isSecond = student.rank === 2;
                  const isThird = student.rank === 3;

                  return (
                    <div
                      key={student.student_name + student.rank}
                      className={`rounded-3xl border p-5 text-center flex flex-col items-center justify-between shadow-sm relative transition-transform hover:-translate-y-1 ${
                        isFirst
                          ? 'bg-gradient-to-b from-amber-50 to-white border-amber-300 sm:order-2 sm:-mt-6 ring-2 ring-amber-400/40'
                          : isSecond
                          ? 'bg-gradient-to-b from-slate-50 to-white border-slate-300 sm:order-1'
                          : 'bg-gradient-to-b from-amber-50/50 to-white border-amber-200 sm:order-3'
                      }`}
                    >
                      {/* Crown or Medal Badge */}
                      <div className="mb-2">
                        {isFirst ? (
                          <div className="w-12 h-12 rounded-2xl bg-amber-400 text-white flex items-center justify-center text-xl shadow-md mx-auto">
                            <Crown className="w-6 h-6 text-amber-950" />
                          </div>
                        ) : isSecond ? (
                          <div className="w-10 h-10 rounded-2xl bg-slate-300 text-slate-800 flex items-center justify-center text-lg shadow-xs mx-auto">
                            <Medal className="w-5 h-5 text-slate-700" />
                          </div>
                        ) : (
                          <div className="w-10 h-10 rounded-2xl bg-amber-700/20 text-amber-900 flex items-center justify-center text-lg shadow-xs mx-auto">
                            <Award className="w-5 h-5 text-amber-800" />
                          </div>
                        )}
                      </div>

                      <div className="space-y-1 my-1">
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                            isFirst
                              ? 'bg-amber-100 text-amber-900'
                              : isSecond
                              ? 'bg-slate-200 text-slate-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          Rank #{student.rank}
                        </span>

                        <h4 className="text-sm font-bold text-[#134E4A] truncate max-w-[180px]">
                          {student.student_name}
                          {student.is_current_student && ' (You)'}
                        </h4>

                        <p className="text-[11px] text-[#475569]">
                          {student.quizzes_completed} {student.quizzes_completed === 1 ? 'quiz' : 'quizzes'} &bull;{' '}
                          {student.perfect_scores_count} perfect
                        </p>
                      </div>

                      <div className="pt-2 mt-2 border-t w-full border-slate-100">
                        <span className="text-lg font-extrabold text-[#0F766E] font-['Poppins']">
                          {student.total_score} pts
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Current Student's Standing Banner */}
          {data.current_user_rank && (
            <div
              className="p-4 sm:p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm bg-gradient-to-r from-[#0F766E] to-[#14B8A6] text-white"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center font-bold text-lg shadow-xs shrink-0">
                  {data.current_user_rank.rank ? `#${data.current_user_rank.rank}` : '-'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs uppercase font-extrabold tracking-wider text-teal-100">
                      Your Standing
                    </span>
                    <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-semibold">
                      {timeframe === 'weekly' ? 'This Week' : 'All-Time'}
                    </span>
                  </div>
                  <h4 className="text-base font-bold text-white font-['Poppins']">
                    {data.current_user_rank.student_name}
                  </h4>
                </div>
              </div>

              <div className="flex items-center gap-6 text-center sm:text-right">
                <div>
                  <span className="text-xs text-teal-100 block">Quizzes Done</span>
                  <span className="text-base font-bold text-white">
                    {data.current_user_rank.quizzes_completed}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-teal-100 block">Total Score</span>
                  <span className="text-xl font-extrabold text-white font-['Poppins']">
                    {data.current_user_rank.total_score} pts
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* 4. Leaderboard Table */}
          <div
            className="rounded-3xl border bg-white overflow-hidden shadow-2xs border-[#B8D8CF]"
          >
            <div className="p-4 sm:p-5 border-b border-[#EAF3ED] flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#134E4A] font-['Poppins']">
                  Student Standings ({data.pagination.total} Total)
                </h3>
                <p className="text-xs text-[#475569]">
                  {timeframe === 'weekly'
                    ? 'Points earned in the current calendar week'
                    : 'Cumulative best scores across distinct quizzes'}
                </p>
              </div>

              <span className="text-xs font-semibold text-[#0F766E] bg-[#EAF3ED] px-2.5 py-1 rounded-lg border border-[#B8D8CF]">
                Page {data.pagination.page} of {data.pagination.totalPages}
              </span>
            </div>

            {data.rankings && data.rankings.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F5F8F4] text-[#475569] font-bold uppercase tracking-wider text-[10px] border-b border-[#EAF3ED]">
                    <tr>
                      <th className="py-3 px-4 w-16 text-center">Rank</th>
                      <th className="py-3 px-4">Student</th>
                      <th className="py-3 px-4 text-center">Quizzes Taken</th>
                      <th className="py-3 px-4 text-center">Perfect 100%</th>
                      <th className="py-3 px-4 text-right">Total Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAF3ED]">
                    {data.rankings.map((student) => (
                      <tr
                        key={student.student_name + student.rank}
                        className={`transition ${
                          student.is_current_student
                            ? 'bg-[#EAF3ED]/60 font-semibold text-[#0F766E]'
                            : 'hover:bg-slate-50 text-[#1E293B]'
                        }`}
                      >
                        <td className="py-3.5 px-4 text-center">
                          <span
                            className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold ${
                              student.rank === 1
                                ? 'bg-amber-100 text-amber-800'
                                : student.rank === 2
                                ? 'bg-slate-200 text-slate-800'
                                : student.rank === 3
                                ? 'bg-amber-100/70 text-amber-900'
                                : 'bg-[#EAF3ED] text-[#475569]'
                            }`}
                          >
                            {student.rank}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center font-bold text-[10px]">
                              {student.student_name[0]?.toUpperCase() || 'S'}
                            </div>
                            <span className="font-medium text-xs text-[#134E4A]">
                              {student.student_name}
                            </span>
                            {student.is_current_student && (
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0F766E] text-white">
                                You
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-center text-[#475569]">
                          {student.quizzes_completed}
                        </td>
                        <td className="py-3.5 px-4 text-center text-[#475569]">
                          {student.perfect_scores_count > 0 ? (
                            <span className="inline-flex items-center gap-1 text-amber-600 font-bold">
                              <span>★</span>
                              <span>{student.perfect_scores_count}</span>
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <span className="font-extrabold text-[#0F766E] text-sm font-['Poppins']">
                            {student.total_score}
                          </span>
                          <span className="text-[10px] text-[#475569] ml-1">pts</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-8 text-center space-y-2">
                <p className="text-xs text-[#475569]">
                  No quiz scores recorded for this timeframe yet.
                </p>
                <Link
                  to="/challenges"
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F766E] hover:underline"
                >
                  <span>Take a challenge to set the first score &rarr;</span>
                </Link>
              </div>
            )}

            {/* Pagination Controls */}
            {data.pagination && data.pagination.totalPages > 1 && (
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
                  Page {data.pagination.page} of {data.pagination.totalPages}
                </span>

                <button
                  disabled={page >= data.pagination.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-lg border border-[#B8D8CF] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EAF3ED] transition cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
