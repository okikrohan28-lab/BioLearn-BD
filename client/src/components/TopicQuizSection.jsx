import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getQuizzes, getMyQuizAttempt } from '../services/contentService';
import { toBanglaNumber, splitBilingualTitle } from '../utils/contentLanguage';
import {
  ClipboardList,
  Clock,
  Award,
  Play,
  CheckCircle2,
  Lock,
  ArrowRight,
  Sparkles,
  RotateCcw,
} from 'lucide-react';

export const TopicQuizSection = ({ topicId, topicTitle, subtopicId = null, subtopicTitle = null, lang = 'en' }) => {
  const { isAuthenticated } = useAuth();
  const [quizzes, setQuizzes] = useState([]);
  const [previousAttempts, setPreviousAttempts] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchTopicQuiz = async () => {
      setLoading(true);
      try {
        const params = subtopicId ? { subtopicId } : { topicId };
        const res = await getQuizzes(params);
        const publishedQuizzes = (res.data || []).filter((q) => q.status === 'published');
        if (isMounted) {
          setQuizzes(publishedQuizzes);
        }

        // If authenticated, check for existing attempt
        if (isAuthenticated && publishedQuizzes.length > 0) {
          const attemptsMap = {};
          await Promise.all(
            publishedQuizzes.map(async (quiz) => {
              try {
                const attRes = await getMyQuizAttempt(quiz._id);
                if (attRes.data) {
                  attemptsMap[quiz._id] = attRes.data;
                }
              } catch (err) {
                // No past attempt or error
              }
            })
          );
          if (isMounted) {
            setPreviousAttempts(attemptsMap);
          }
        }
      } catch (err) {
        // Silently handle
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (topicId || subtopicId) {
      fetchTopicQuiz();
    }
    return () => {
      isMounted = false;
    };
  }, [topicId, subtopicId, isAuthenticated]);

  if (loading) {
    return (
      <div className="p-6 rounded-2xl border border-[#B8D8CF] bg-[#F5F8F4] animate-pulse space-y-3">
        <div className="h-5 w-40 bg-slate-200 rounded" />
        <div className="h-14 bg-slate-200 rounded-xl" />
      </div>
    );
  }

  if (quizzes.length === 0) {
    return null;
  }

  return (
    <section className="rounded-2xl border border-[#8BBDB0] bg-gradient-to-br from-[#F5F8F4] to-[#EAF3ED] p-5 sm:p-7 space-y-5 shadow-xs">
      <div className="border-b border-[#DCEAE3] pb-3">
        <h3 className="text-xl font-extrabold text-[#134E4A] font-['Poppins']">
          {subtopicTitle
            ? `${subtopicTitle} Quiz`
            : lang === 'bn'
            ? 'মূল্যায়ন কুইজ'
            : 'Topic Quiz'}
        </h3>
      </div>

      <div className="space-y-3.5">
        {quizzes.map((quiz) => {
          const pastAttempt = previousAttempts[quiz._id];

          return (
            <div
              key={quiz._id}
              className="p-5 rounded-2xl border border-[#B8D8CF] bg-white shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-[#0F766E]" />
                  <h4 className="text-sm font-bold text-[#134E4A]">
                    {lang === 'bn'
                      ? splitBilingualTitle(quiz.title || 'টপিক কুইজ', 'bn')
                      : (quiz.title || 'Topic Quiz').replace(/Mastery Quiz/gi, 'Topic Quiz')}
                  </h4>
                </div>
                {quiz.description && (
                  <p className="text-xs text-[#475569] line-clamp-2">
                    {lang === 'bn'
                      ? splitBilingualTitle(quiz.description, 'bn')
                      : splitBilingualTitle(quiz.description, 'en')}
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-[#475569]">
                  {quiz.time_limit_minutes && (
                    <span className="flex items-center gap-1 bg-[#EAF3ED] px-2 py-0.5 rounded-md font-medium text-[#0F766E]">
                      <Clock className="w-3.5 h-3.5" />
                      {lang === 'bn'
                        ? `${toBanglaNumber(quiz.time_limit_minutes)} মিনিট`
                        : `${quiz.time_limit_minutes} Mins`}
                    </span>
                  )}
                  <span className="bg-[#EAF3ED] px-2 py-0.5 rounded-md font-medium text-[#0F766E]">
                    {lang === 'bn'
                      ? `${toBanglaNumber(quiz.total_marks)} নম্বর`
                      : `${quiz.total_marks} Marks`}
                  </span>
                  {pastAttempt && pastAttempt.status === 'submitted' && (
                    <span className="flex items-center gap-1 text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {lang === 'bn' ? 'স্কোর: ' : 'Score: '}
                      {pastAttempt.obtained_marks ?? 0} / {pastAttempt.total_marks ?? quiz.total_marks ?? 0}
                    </span>
                  )}
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                {isAuthenticated ? (
                  pastAttempt && pastAttempt.status === 'submitted' ? (
                    <div className="flex items-center gap-2">
                      <Link
                        to={`/quiz/${quiz._id}/result/${pastAttempt._id}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border border-[#0F766E] text-[#0F766E] hover:bg-[#EAF3ED] transition cursor-pointer"
                      >
                        <span>{lang === 'bn' ? 'ফলাফল দেখুন' : 'Review Result'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                      {quiz.quiz_type !== 'weekly' && (
                        <Link
                          to={`/quiz/${quiz._id}/attempt`}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-md cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>{lang === 'bn' ? 'আবার চেষ্টা করুন' : 'Retry Quiz'}</span>
                        </Link>
                      )}
                    </div>
                  ) : pastAttempt && pastAttempt.status === 'in_progress' ? (
                    <Link
                      to={`/quiz/${quiz._id}/attempt`}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-md cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? 'কুইজ পুনরায় শুরু করুন' : 'Resume Topic Quiz'}</span>
                    </Link>
                  ) : (
                    <Link
                      to={`/quiz/${quiz._id}/attempt`}
                      className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-md cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{lang === 'bn' ? 'কুইজে অংশ নিন' : 'Take Topic Quiz'}</span>
                    </Link>
                  )
                ) : (
                  <Link
                    to="/login"
                    state={{ from: { pathname: `/quiz/${quiz._id}/attempt` } }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-[#14B8A6] hover:bg-[#0F766E] transition shadow-xs cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    <span>{lang === 'bn' ? 'কুইজে অংশ নিতে লগ ইন করুন' : 'Login to Take Quiz'}</span>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
