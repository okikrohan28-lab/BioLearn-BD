import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyAchievements } from '../../services/contentService';
import {
  Award,
  Lock,
  CheckCircle2,
  Trophy,
  Star,
  Compass,
  BookOpen,
  Zap,
  Sparkles,
  Layers,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

export const AchievementsPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  const fetchAchievements = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getMyAchievements();
      const achievementsData = res.data?.data || res.data || res;
      setData(achievementsData);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load achievements.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAchievements();
  }, []);

  const getBadgeIcon = (iconName, isUnlocked) => {
    const props = { className: `w-6 h-6 ${isUnlocked ? 'text-amber-500' : 'text-slate-400'}` };
    switch (iconName) {
      case 'star':
        return <Star {...props} />;
      case 'compass':
        return <Compass {...props} />;
      case 'book-open':
        return <BookOpen {...props} />;
      case 'trophy':
        return <Trophy {...props} />;
      case 'layers':
        return <Layers {...props} />;
      case 'zap':
        return <Zap {...props} />;
      case 'sparkles':
        return <Sparkles {...props} />;
      case 'award':
      default:
        return <Award {...props} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 space-y-4">
        <div
          className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin"
          style={{ borderColor: '#0F766E', borderTopColor: 'transparent' }}
        />
        <p className="text-sm font-medium text-[#475569]">
          Evaluating your learning achievements and unlocking badges...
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
            Could Not Load Badges
          </h2>
          <p className="text-xs text-[#475569]">{error || 'An unexpected error occurred.'}</p>
          <button
            onClick={fetchAchievements}
            className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const { summary, badges } = data;

  const categories = [
    { id: 'all', label: 'All Badges' },
    { id: 'quiz', label: 'Quizzes' },
    { id: 'milestone', label: 'Milestones' },
    { id: 'score', label: 'Accuracy' },
    { id: 'challenge', label: 'Arena' },
    { id: 'chapter', label: 'Curriculum' },
  ];

  const filteredBadges =
    selectedCategory === 'all'
      ? badges
      : badges.filter((b) => b.category === selectedCategory);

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
            <span>Honors &amp; Milestones</span>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-extrabold tracking-tight"
            style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}
          >
            Achievements &amp; Badges
          </h1>
          <p className="text-xs sm:text-sm mt-1 text-[#475569]">
            Earn specialized biological badges as you test your knowledge, complete chapters, and conquer weekly arena challenges.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchAchievements}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EAF3ED] text-[#0F766E] border border-[#B8D8CF] hover:bg-[#DCEAE3] transition cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Check Badges</span>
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

      {/* 2. Overview Banner */}
      <div
        className="p-6 sm:p-8 rounded-3xl border shadow-sm flex flex-col md:flex-row items-center justify-between gap-6"
        style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
      >
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-3xl font-bold shadow-md shrink-0">
            🏅
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-[#134E4A] font-['Poppins']">
              {summary.unlocked_count} of {summary.total_badges} Badges Unlocked
            </h3>
            <p className="text-xs text-[#475569] mt-0.5">
              {summary.unlocked_count === summary.total_badges
                ? '🎉 Incredible! You have unlocked every single biology badge in the academy!'
                : `${summary.locked_count} remaining to unlock. Keep practicing quizzes and challenges!`}
            </p>
          </div>
        </div>

        {/* Big Progress Bar */}
        <div className="w-full md:w-64 space-y-1.5">
          <div className="flex justify-between text-xs font-bold text-[#134E4A]">
            <span>Completion Rate</span>
            <span>{summary.completion_percentage}%</span>
          </div>
          <div className="w-full bg-[#E2E8F0] h-3 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-500 to-[#14B8A6] rounded-full transition-all duration-500"
              style={{ width: `${summary.completion_percentage}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3. Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedCategory(c.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap cursor-pointer ${
              selectedCategory === c.id
                ? 'bg-[#0F766E] text-white shadow-xs'
                : 'bg-white text-[#475569] border border-[#B8D8CF] hover:bg-[#EAF3ED]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* 4. Badges Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredBadges.map((b) => {
          const isUnlocked = b.is_unlocked;

          return (
            <div
              key={b.badge_id}
              className={`rounded-3xl border p-6 flex flex-col justify-between transition-all duration-200 relative overflow-hidden ${
                isUnlocked
                  ? 'bg-white border-[#B8D8CF] shadow-sm hover:shadow-md'
                  : 'bg-[#F8FAF8] border-slate-200 opacity-90'
              }`}
            >
              {/* Top Accent Gradient Ribbon for Unlocked Badges */}
              {isUnlocked && (
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-amber-400 via-[#14B8A6] to-[#0F766E]" />
              )}

              <div className="space-y-4">
                {/* Header: Icon & Status Badge */}
                <div className="flex items-start justify-between">
                  <div
                    className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-xs transition-transform group-hover:scale-105 ${
                      isUnlocked
                        ? 'bg-amber-50 border border-amber-200'
                        : 'bg-slate-100 border border-slate-200'
                    }`}
                  >
                    {getBadgeIcon(b.icon, isUnlocked)}
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border ${
                      isUnlocked
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}
                  >
                    {isUnlocked ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>Earned</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3 h-3 text-slate-400" />
                        <span>Locked</span>
                      </>
                    )}
                  </span>
                </div>

                {/* Badge Info */}
                <div>
                  <h4
                    className={`text-base font-bold font-['Poppins'] ${
                      isUnlocked ? 'text-[#134E4A]' : 'text-slate-700'
                    }`}
                  >
                    {b.title}
                  </h4>
                  <p className="text-xs text-[#475569] mt-1 line-clamp-2">
                    {b.description}
                  </p>
                </div>
              </div>

              {/* Bottom Progress or Earned Date */}
              <div className="pt-4 mt-4 border-t border-slate-100">
                {isUnlocked ? (
                  <div className="flex items-center justify-between text-[11px] text-[#475569]">
                    <span className="font-medium">Awarded to your profile</span>
                    <span className="font-bold text-[#0F766E]">
                      {b.earned_at ? new Date(b.earned_at).toLocaleDateString() : 'Earned'}
                    </span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-medium text-[#475569]">
                      <span>Progress</span>
                      <span className="font-bold text-[#134E4A]">
                        {b.progress.current} / {b.progress.target} ({b.progress.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-[#E2E8F0] h-1.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#0F766E] rounded-full transition-all duration-300"
                        style={{ width: `${b.progress.percentage}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
