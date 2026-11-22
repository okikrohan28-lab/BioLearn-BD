import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  getChallenges,
  getAllSubscriptions,
} from '../../services/contentService';
import {
  ShieldCheck,
  Trophy,
  ArrowRight,
  Crown,
  Users,
  Calendar,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { AdminContentWorkspace } from './AdminContentWorkspace';

export const AdminDashboard = () => {
  const [challenges, setChallenges] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    const loadOverviewData = async () => {
      try {
        const [challengesRes, subsRes] = await Promise.all([
          getChallenges().catch(() => ({ data: [] })),
          getAllSubscriptions().catch(() => ({ data: [] })),
        ]);
        if (!ignore) {
          setChallenges(challengesRes.data || []);
          setSubscriptions(subsRes.data || []);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Failed to load administrative overview.');
        }
      } finally {
        if (!ignore) setLoadingOverview(false);
      }
    };

    loadOverviewData();
    return () => {
      ignore = true;
    };
  }, []);

  const activeSubscribers = subscriptions.filter(
    (s) => s.status === 'active' && new Date(s.end_date) > new Date()
  );

  const activeChallenges = challenges.filter((c) => {
    const now = new Date();
    return (
      c.status === 'published' &&
      new Date(c.start_date) <= now &&
      new Date(c.end_date) >= now
    );
  });

  return (
    <div className="space-y-6 py-6 max-w-7xl mx-auto px-4" style={{ color: '#1E293B' }}>
      {/* Header */}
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
            <span>Administrator Control Center</span>
          </div>
          <h1
            className="text-2xl sm:text-3xl font-extrabold tracking-tight"
            style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}
          >
            Workspace
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: '#475569' }}>
            Maintain Biology 1st &amp; 2nd Paper curriculum, lessons, exercises, quizzes, and subscriptions.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/admin/profile"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#EAF3ED] text-[#0F766E] border border-[#B8D8CF] hover:bg-[#DCEAE3] transition shadow-2xs"
          >
            <span>Curriculum Progress Tracking</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl text-xs flex items-center gap-2 bg-rose-50 text-rose-800 border border-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Overview Cards: Weekly Challenges & Premium Subscribers */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Weekly Challenges Overview */}
        <div
          className="p-5 rounded-2xl border flex flex-col justify-between shadow-2xs space-y-4"
          style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-amber-700 bg-amber-100 shrink-0">
                <Trophy className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#134E4A]">Weekly Challenges Overview</h3>
                <p className="text-xs text-[#475569]">
                  {loadingOverview
                    ? 'Loading...'
                    : `${challenges.length} total scheduled • ${activeChallenges.length} currently live`}
                </p>
              </div>
            </div>

            <span className="text-xs font-extrabold text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
              {loadingOverview ? '...' : `${activeChallenges.length} Live`}
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#DCEAE3]">
            <span className="text-[11px] text-[#475569]">
              Schedule competitive arena model tests
            </span>
            <Link
              to="/admin/challenges"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E] hover:underline cursor-pointer"
            >
              <span>Manage Challenges</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Premium Subscribers Overview */}
        <div
          className="p-5 rounded-2xl border flex flex-col justify-between shadow-2xs space-y-4"
          style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center text-emerald-700 bg-emerald-100 shrink-0">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#134E4A]">Premium Subscribers Overview</h3>
                <p className="text-xs text-[#475569]">
                  {loadingOverview
                    ? 'Loading...'
                    : `${subscriptions.length} total orders • ${activeSubscribers.length} active pass holders`}
                </p>
              </div>
            </div>

            <span className="text-xs font-extrabold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
              {loadingOverview ? '...' : `${activeSubscribers.length} Active`}
            </span>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-[#DCEAE3]">
            <span className="text-[11px] text-[#475569]">
              View subscriber pass lifecycles and transactions
            </span>
            <Link
              to="/admin/premium"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#0F766E] hover:underline cursor-pointer"
            >
              <span>View Subscribers List</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Interactive Syllabus & Assessment Workspace */}
      <AdminContentWorkspace />
    </div>
  );
};
