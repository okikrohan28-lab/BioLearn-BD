import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getChallenges, getMySubscription, getMyAttempts } from '../../services/contentService';
import {
  getContentLanguage,
  setContentLanguage,
  splitBilingualTitle,
  toBanglaNumber,
} from '../../utils/contentLanguage';
import {
  Trophy,
  Calendar,
  Clock,
  Lock,
  CheckCircle,
  Play,
  ArrowRight,
  Crown,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';

export const WeeklyChallengePage = () => {
  const { isAuthenticated, user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [contentLang, setContentLang] = useState(getContentLanguage());
  const [challenges, setChallenges] = useState([]);
  const [subscription, setSubscription] = useState(null);
  const [myAttempts, setMyAttempts] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const handleLangToggle = (lang) => {
    setContentLang(lang);
    setContentLanguage(lang);
  };

  useEffect(() => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const promises = [getChallenges()];
        if (!isAdmin) {
          promises.push(getMySubscription().catch(() => ({ data: null })));
          promises.push(getMyAttempts().catch(() => ({ data: [] })));
        } else {
          promises.push(Promise.resolve({ data: { status: 'active', is_admin: true } }));
          promises.push(Promise.resolve({ data: [] }));
        }

        const [chRes, subRes, attRes] = await Promise.all(promises);
        setChallenges(chRes.data || []);
        setSubscription(subRes?.data || null);

        const attemptsList = attRes?.data || [];
        const attemptMap = {};
        attemptsList.forEach((att) => {
          if (att.quiz_id) {
            const qId = typeof att.quiz_id === 'object' ? att.quiz_id._id : att.quiz_id;
            attemptMap[qId] = att;
          }
        });
        setMyAttempts(attemptMap);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to load weekly challenges.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [isAuthenticated, isAdmin]);

  const isPremiumActive =
    subscription &&
    subscription.status === 'active' &&
    new Date(subscription.end_date) > new Date();

  const now = new Date();

  return (
    <div className="relative min-h-screen py-10" style={{ backgroundColor: '#EAF3ED' }}>
      <div className="relative z-10 max-w-5xl mx-auto px-4 space-y-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="flex items-center justify-center gap-3">
            <div
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold"
              style={{ backgroundColor: '#DCEAE3', color: '#0F766E' }}
            >
              <Trophy className="w-4 h-4 text-[#0F766E]" />
              <span>{contentLang === 'bn' ? 'সাপ্তাহিক মডেল টেস্ট প্রতিযোগিতা' : 'Weekly Competitive Arena'}</span>
            </div>

            {/* Language Toggle for Challenge Content */}
            <div className="inline-flex items-center gap-1 bg-[#DCEAE3] p-1 rounded-xl border border-[#B8D8CF]">
              <button
                type="button"
                onClick={() => handleLangToggle('en')}
                className={`px-2.5 py-0.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                  contentLang === 'en'
                    ? 'bg-[#0F766E] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F766E]'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => handleLangToggle('bn')}
                className={`px-2.5 py-0.5 text-xs font-bold rounded-lg transition cursor-pointer ${
                  contentLang === 'bn'
                    ? 'bg-[#0F766E] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F766E]'
                }`}
              >
                বাংলা
              </button>
            </div>
          </div>

          <h1
            className="text-3xl sm:text-4xl font-extrabold tracking-tight"
            style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}
          >
            {contentLang === 'bn' ? 'জীববিজ্ঞান সাপ্তাহিক চ্যালেঞ্জ' : 'Biology Weekly Challenges'}
          </h1>

          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: '#475569' }}>
            {contentLang === 'bn'
              ? 'শিক্ষকদের দ্বারা প্রণীত সময়সীমাবদ্ধ প্রতিযোগিতামূলক মডেল টেস্ট। জাতীয় বেঞ্চমার্কে আপনার উদ্ভিদবিজ্ঞান ও প্রাণিবিজ্ঞানের দক্ষতা যাচাই করুন।'
              : 'Timed competitive model tests curated by educators. Test your Botany and Zoology mastery against official benchmarks.'}
          </p>
        </div>

        {!isAuthenticated ? (
          <div
            className="p-8 sm:p-12 text-center rounded-3xl border space-y-6 max-w-2xl mx-auto shadow-sm"
            style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
          >
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-xs">
              <Trophy className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h3 className="text-xl sm:text-2xl font-bold" style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}>
                Weekly Competitive Arena
              </h3>
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed max-w-lg mx-auto">
                Weekly challenges are timed model tests designed for verified BioLearn BD Premium subscribers. Compete with students nationwide, measure your speed and accuracy, and climb the leaderboard!
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/login"
                className="px-5 py-2.5 rounded-xl font-bold text-xs text-white transition shadow-sm hover:opacity-95"
                style={{ backgroundColor: '#0F766E' }}
              >
                Log In to Participate
              </Link>
              <Link
                to="/register"
                className="px-5 py-2.5 rounded-xl font-bold text-xs bg-white border border-[#0F766E] text-[#0F766E] transition hover:bg-[#EAF3ED]"
              >
                Sign Up
              </Link>
              <Link
                to="/premium"
                className="px-5 py-2.5 rounded-xl font-bold text-xs bg-amber-50 border border-amber-300 text-amber-800 transition hover:bg-amber-100 flex items-center gap-1.5"
              >
                <Crown className="w-3.5 h-3.5" />
                <span>Unlock Premium (99 BDT)</span>
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Subscription Status Callout Banner */}
            {!isPremiumActive ? (
              <div
                className="p-5 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 shadow-sm"
                style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold" style={{ color: '#134E4A' }}>
                      Premium Challenge Access
                    </h4>
                    <p className="text-xs mt-0.5" style={{ color: '#475569' }}>
                      Weekly challenges are gated for verified BioLearn BD Premium subscribers.
                    </p>
                  </div>
                </div>

                <Link
                  to="/premium"
                  className="px-5 py-2.5 rounded-xl font-bold text-xs text-white transition flex items-center gap-1.5 shadow-sm cursor-pointer shrink-0 hover:opacity-95"
                  style={{ backgroundColor: '#0F766E' }}
                >
                  <span>Unlock Premium (99 BDT)</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div
                className="p-4 rounded-2xl border text-xs flex items-center justify-between gap-3"
                style={{ backgroundColor: '#ECFDF5', borderColor: '#A7F3D0', color: '#065F46' }}
              >
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>
                    <strong>Premium Active:</strong> You are fully authorized to attempt all active weekly challenges.
                  </span>
                </div>
                <span className="font-semibold text-emerald-700 hidden sm:inline">30-Day Pass Active</span>
              </div>
            )}

            {error && (
              <div
                className="p-4 rounded-xl border text-xs flex items-center gap-2"
                style={{ backgroundColor: '#FEF2F2', borderColor: '#FECACA', color: '#DC2626' }}
              >
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Challenge Cards Grid */}
            {loading ? (
              <div className="py-20 text-center space-y-3">
                <div
                  className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin mx-auto"
                  style={{ borderColor: '#0F766E', borderTopColor: 'transparent' }}
                />
                <p className="text-xs" style={{ color: '#475569' }}>Retrieving published challenges...</p>
              </div>
            ) : challenges.length === 0 ? (
              <div
                className="p-12 text-center rounded-3xl border space-y-3 max-w-md mx-auto"
                style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
              >
                <Trophy className="w-12 h-12 mx-auto" style={{ color: '#8BBDB0' }} />
                <h3 className="text-base font-bold" style={{ color: '#134E4A' }}>No Active Challenges</h3>
                <p className="text-xs" style={{ color: '#475569' }}>
                  The administrator has not published any weekly challenges for the current cycle. Please check back soon!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {challenges.map((ch) => {
              const startDate = new Date(ch.start_date);
              const endDate = new Date(ch.end_date);
              const isUpcoming = now < startDate;
              const hasEnded = now > endDate;
              const isLive = !isUpcoming && !hasEnded;
              const quiz = ch.quiz_id || {};
              const targetQuizId = quiz._id || (typeof ch.quiz_id === 'object' ? ch.quiz_id?._id : ch.quiz_id);
              const pastAttempt = targetQuizId ? myAttempts[targetQuizId] : null;
              const isSubmitted = pastAttempt && pastAttempt.status === 'submitted';

              return (
                <div
                  key={ch._id}
                  className="rounded-3xl border p-6 flex flex-col justify-between space-y-6 shadow-sm transition hover:shadow-md"
                  style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
                >
                  <div className="space-y-4">
                    {/* Status Badges */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {isSubmitted ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Completed
                          </span>
                        ) : isLive ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                            Live Now
                          </span>
                        ) : null}
                        {isUpcoming && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 border border-blue-300">
                            <Clock className="w-3.5 h-3.5" />
                            Upcoming
                          </span>
                        )}
                        {hasEnded && !isSubmitted && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-200 text-slate-700">
                            Ended
                          </span>
                        )}

                        {ch.is_premium_only && (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold"
                            style={{ backgroundColor: '#DCEAE3', color: '#0F766E' }}
                          >
                            <Crown className="w-3 h-3" /> Premium
                          </span>
                        )}
                      </div>

                      {quiz.total_marks ? (
                        <span className="text-xs font-semibold text-[#0F766E]">
                          {contentLang === 'bn'
                            ? `${toBanglaNumber(quiz.total_marks)} নম্বর`
                            : `${quiz.total_marks} Marks`}
                        </span>
                      ) : null}
                    </div>

                    {/* Challenge Title & Info */}
                    <div>
                      <h3
                        className="text-lg font-bold"
                        style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}
                      >
                        {contentLang === 'bn'
                          ? splitBilingualTitle(ch.title, 'bn')
                          : splitBilingualTitle(ch.title, 'en')}
                      </h3>
                      {ch.description && (
                        <p className="text-xs mt-1.5 leading-relaxed line-clamp-3" style={{ color: '#475569' }}>
                          {contentLang === 'bn'
                            ? splitBilingualTitle(ch.description, 'bn')
                            : splitBilingualTitle(ch.description, 'en')}
                        </p>
                      )}
                    </div>

                    {/* Window Timeline */}
                    <div
                      className="p-3.5 rounded-2xl border text-xs space-y-1.5"
                      style={{ backgroundColor: '#FFFFFF', borderColor: '#B8D8CF' }}
                    >
                      <div className="flex items-center gap-2" style={{ color: '#475569' }}>
                        <Calendar className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                        <span>
                          <strong>Starts:</strong>{' '}
                          {startDate.toLocaleString('en-US', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                      <div className="flex items-center gap-2" style={{ color: '#475569' }}>
                        <Clock className="w-3.5 h-3.5 text-[#0F766E] shrink-0" />
                        <span>
                          <strong>Ends:</strong>{' '}
                          {endDate.toLocaleString('en-US', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </span>
                      </div>
                      {quiz.time_limit_minutes && (
                        <div className="flex items-center gap-2 pt-1 text-[#0F766E] font-medium border-t" style={{ borderColor: '#F1F5F9' }}>
                          <span>Time Limit: {quiz.time_limit_minutes} Minutes</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-2">
                    {isSubmitted ? (
                      <Link
                        to={`/quiz/${targetQuizId}/result/${pastAttempt._id}`}
                        className="w-full py-2.5 rounded-xl text-xs font-bold border border-[#0F766E] text-[#0F766E] bg-white hover:bg-[#EAF3ED] transition flex items-center justify-center gap-1.5 shadow-2xs cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>View Result ({pastAttempt.obtained_marks !== undefined ? `${pastAttempt.obtained_marks}/${pastAttempt.total_marks || ch.total_marks}` : 'Completed'})</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    ) : hasEnded ? (
                      <button
                        disabled
                        className="w-full py-2.5 rounded-xl text-xs font-semibold border text-slate-400 bg-slate-100 cursor-not-allowed"
                      >
                        Challenge Closed
                      </button>
                    ) : isUpcoming ? (
                      <button
                        disabled
                        className="w-full py-2.5 rounded-xl text-xs font-semibold border text-blue-700 bg-blue-50 border-blue-200 cursor-not-allowed"
                      >
                        Opens Soon
                      </button>
                    ) : !isPremiumActive ? (
                      <Link
                        to="/premium"
                        className="w-full py-2.5 rounded-xl text-xs font-bold text-amber-900 bg-amber-100 hover:bg-amber-200 border border-amber-300 transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>{contentLang === 'bn' ? 'প্রিমিয়ামে আনলক করুন' : 'Unlock with Premium'}</span>
                      </Link>
                    ) : (
                      <button
                        onClick={() => {
                          if (!isAuthenticated) {
                            navigate('/login', { state: { from: { pathname: '/challenges' } } });
                            return;
                          }
                          navigate(`/quiz/${targetQuizId}/attempt`);
                        }}
                        className="w-full py-2.5 rounded-xl text-xs font-bold text-white transition flex items-center justify-center gap-2 shadow-sm cursor-pointer hover:opacity-95"
                        style={{ backgroundColor: '#0F766E' }}
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>{contentLang === 'bn' ? 'চ্যালেঞ্জ শুরু করুন' : 'Start Challenge Quiz'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        </>
      )}
    </div>
  </div>
);
};
