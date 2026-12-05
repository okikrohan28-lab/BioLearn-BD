import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getTopicExercises, submitTopicExercises } from '../services/contentService';
import {
  formatOptionLabel,
  splitBilingualTitle,
  toBanglaNumber,
} from '../utils/contentLanguage';
import {
  HelpCircle,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Lock,
  ChevronRight,
  AlertCircle,
  ArrowRight,
  Send,
} from 'lucide-react';

export const TopicExerciseSection = ({ topicId, topicTitle, subtopicId = null, subtopicTitle = null, lang = 'en' }) => {
  const { isAuthenticated } = useAuth();
  const [exercises, setExercises] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const fetchExercises = async () => {
      setLoading(true);
      setError('');
      setSubmissionResult(null);
      setSelectedAnswers({});
      setShowAuthPrompt(false);
      try {
        const res = await getTopicExercises(topicId, subtopicId);
        if (isMounted) {
          setExercises(res.data || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load exercises.');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (topicId) {
      fetchExercises();
    }
    return () => {
      isMounted = false;
    };
  }, [topicId, subtopicId, isAuthenticated]);

  const handleSelectOption = (questionId, optionLabel) => {
    if (submissionResult) return; // Prevent changing after submission until reset
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionLabel,
    }));
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    if (exercises.length === 0) return;

    if (!isAuthenticated) {
      setShowAuthPrompt(true);
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const payload = Object.entries(selectedAnswers).map(([qId, opt]) => ({
        question_id: qId,
        selected_option: opt,
      }));

      const res = await submitTopicExercises(topicId, payload, subtopicId);
      setSubmissionResult(res.data);
    } catch (err) {
      setError(err.message || 'Failed to evaluate exercises.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmissionResult(null);
    setSelectedAnswers({});
    setShowAuthPrompt(false);
  };

  if (loading) {
    return (
      <div className="p-6 rounded-2xl border border-[#B8D8CF] bg-[#F5F8F4] animate-pulse space-y-4">
        <div className="h-6 w-48 bg-slate-200 rounded-md" />
        <div className="h-16 bg-slate-200 rounded-xl" />
        <div className="h-16 bg-slate-200 rounded-xl" />
      </div>
    );
  }

  if (exercises.length === 0) {
    return null; // If admin hasn't created exercises yet, don't show empty block
  }

  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <section className="rounded-2xl border border-[#8BBDB0] bg-[#F5F8F4] p-5 sm:p-7 space-y-6 shadow-xs">
      {/* Exercise Section Header */}
      <div className="border-b border-[#DCEAE3] pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-xl font-extrabold text-[#134E4A] font-['Poppins']">
            {subtopicTitle
              ? `${subtopicTitle} MCQs`
              : lang === 'bn'
              ? 'টপিক MCQ অনুশীলনী'
              : 'Topic MCQs'}
          </h3>
        </div>

        {submissionResult && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-[#0F766E] text-[#0F766E] hover:bg-[#EAF3ED] transition cursor-pointer shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Retry Exercise</span>
            </button>
          </div>
        )}
      </div>

      {/* If user is not authenticated, require login for exercises */}
      {!isAuthenticated ? (
        <div className="p-8 rounded-2xl border border-[#B8D8CF] bg-white text-center space-y-4 shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 max-w-md mx-auto">
            <h4 className="text-base font-bold text-[#134E4A] font-['Poppins']">
              {lang === 'bn' ? 'অনুশীলনীতে অংশ নিতে লগ ইন করুন' : 'Log In Required to Access Exercises'}
            </h4>
            <p className="text-xs text-[#475569] leading-relaxed">
              {lang === 'bn'
                ? 'অনুশীলনী প্রশ্নসমূহের উত্তর দিতে, তাৎক্ষণিক ব্যাখ্যা পেতে এবং আপনার পারফরম্যান্স ট্র্যাক করতে লগ ইন করুন।'
                : 'All practice exercises require an account. Log in or sign up to practice questions, receive instant scoring, and test your exam readiness.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to="/login"
              state={{ from: { pathname: window.location.pathname } }}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
            >
              {lang === 'bn' ? 'লগ ইন' : 'Log In'}
            </Link>
            <Link
              to="/register"
              state={{ from: { pathname: window.location.pathname } }}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-[#0F766E] bg-white border border-[#0F766E] hover:bg-[#EAF3ED] transition shadow-xs cursor-pointer"
            >
              {lang === 'bn' ? 'সাইন আপ' : 'Sign Up'}
            </Link>
          </div>
        </div>
      ) : (
      <>
      {/* Submission Score Banner */}
      {submissionResult && (
        <div
          className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
            submissionResult.score_percent >= 70
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 ${
                submissionResult.score_percent >= 70
                  ? 'bg-emerald-200 text-emerald-800'
                  : 'bg-amber-200 text-amber-800'
              }`}
            >
              {submissionResult.score_percent}%
            </div>
            <div>
              <div className="font-bold text-sm">
                Score: {submissionResult.obtained_marks} / {submissionResult.total_marks} Marks
              </div>
              <p className="text-xs opacity-90">
                {submissionResult.correct_count} correct, {submissionResult.incorrect_count} incorrect,{' '}
                {submissionResult.unanswered_count} unanswered.
              </p>
            </div>
          </div>

          {!isAuthenticated && (
            <div className="text-xs">
              <span className="font-semibold">Sign in to save progress: </span>
              <Link to="/login" className="underline font-bold text-[#0F766E] ml-1">
                Log In
              </Link>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Questions Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {exercises.map((q, idx) => {
          const qResult = submissionResult?.results?.find(
            (r) => r.question_id?.toString() === q._id?.toString()
          );

          const isSubmitted = !!submissionResult;
          const userChoice = selectedAnswers[q._id];

          return (
            <div
              key={q._id}
              className={`p-4 sm:p-5 rounded-xl border transition-all ${
                isSubmitted
                  ? qResult?.is_correct
                    ? 'bg-emerald-50/50 border-emerald-300'
                    : 'bg-rose-50/40 border-rose-300'
                  : 'bg-white border-[#B8D8CF]'
              }`}
            >
              {/* Question Header */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-[#0F766E]/10 text-[#0F766E] text-xs font-bold flex items-center justify-center shrink-0">
                    {lang === 'bn' ? toBanglaNumber(idx + 1) : idx + 1}
                  </span>
                  <h4 className="text-sm font-semibold text-[#134E4A] leading-snug">
                    {lang === 'bn'
                      ? splitBilingualTitle(q.question_text, 'bn')
                      : splitBilingualTitle(q.question_text, 'en')}
                  </h4>
                </div>

                {isSubmitted && (
                  <span className="shrink-0">
                    {qResult?.is_correct ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {lang === 'bn' ? 'সঠিক' : 'Correct'}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                        <XCircle className="w-3.5 h-3.5" />
                        {lang === 'bn' ? 'ভুল' : 'Incorrect'}
                      </span>
                    )}
                  </span>
                )}
              </div>

              {/* Options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                {(q.options || []).map((opt) => {
                  const isSelected = userChoice === opt.option_label;
                  const isCorrectAnswer = isSubmitted && qResult?.correct_answer === opt.option_label;
                  const isWrongChoice = isSubmitted && isSelected && !qResult?.is_correct;

                  let optionStyle = 'bg-white border-[#DCEAE3] hover:bg-[#EAF3ED]/60 text-[#1E293B]';

                  if (isSubmitted) {
                    if (isCorrectAnswer) {
                      optionStyle = 'bg-emerald-100/80 border-emerald-500 text-emerald-900 font-semibold';
                    } else if (isWrongChoice) {
                      optionStyle = 'bg-rose-100/80 border-rose-400 text-rose-900 font-medium';
                    } else {
                      optionStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-70';
                    }
                  } else if (isSelected) {
                    optionStyle = 'bg-[#0F766E]/10 border-[#0F766E] text-[#0F766E] font-semibold';
                  }

                  return (
                    <button
                      type="button"
                      key={opt.option_label}
                      disabled={isSubmitted}
                      onClick={() => handleSelectOption(q._id, opt.option_label)}
                      className={`text-left p-3 rounded-xl border flex items-center gap-2.5 text-xs transition cursor-pointer disabled:cursor-default ${optionStyle}`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 border ${
                          isCorrectAnswer
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : isWrongChoice
                            ? 'bg-rose-600 text-white border-rose-600'
                            : isSelected
                            ? 'bg-[#0F766E] text-white border-[#0F766E]'
                            : 'bg-white text-slate-600 border-[#B8D8CF]'
                        }`}
                      >
                        {formatOptionLabel(opt.option_label, lang)}
                      </span>
                      <span className="flex-1">
                        {lang === 'bn'
                          ? splitBilingualTitle(opt.option_text, 'bn')
                          : splitBilingualTitle(opt.option_text, 'en')}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Explanation Box After Submission */}
              {isSubmitted && qResult?.explanation && (
                <div className="mt-3.5 p-3 rounded-xl bg-white border border-[#B8D8CF] text-xs text-[#475569] leading-relaxed">
                  <span className="font-bold text-[#0F766E]">
                    {lang === 'bn' ? 'ব্যাখ্যা: ' : 'Explanation: '}
                  </span>
                  {lang === 'bn'
                    ? splitBilingualTitle(qResult.explanation, 'bn')
                    : splitBilingualTitle(qResult.explanation, 'en')}
                </div>
              )}
            </div>
          );
        })}

        {/* Submit Actions */}
        {!submissionResult && (
          <div className="space-y-4 pt-2">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <span className="text-xs text-[#475569]">
                {lang === 'bn'
                  ? `${toBanglaNumber(exercises.length)} টির মধ্যে ${toBanglaNumber(answeredCount)} টি উত্তর দেওয়া হয়েছে`
                  : `Answered ${answeredCount} of ${exercises.length} exercises`}
              </span>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-md disabled:opacity-50 cursor-pointer"
              >
                {!isAuthenticated ? <Lock className="w-3.5 h-3.5" /> : <Send className="w-3.5 h-3.5" />}
                <span>
                  {submitting
                    ? lang === 'bn'
                      ? 'মূল্যায়ন করা হচ্ছে...'
                      : 'Evaluating...'
                    : lang === 'bn'
                    ? 'উত্তর যাচাই করুন'
                    : 'Check Answer'}
                </span>
              </button>
            </div>

            {/* Prompt for Unauthenticated Visitors */}
            {!isAuthenticated && showAuthPrompt && (
              <div
                className="p-6 rounded-2xl border border-[#8BBDB0] bg-gradient-to-br from-[#F5F8F4] to-[#EAF3ED] space-y-3 text-center shadow-xs"
              >
                <div className="w-10 h-10 rounded-full bg-[#0F766E]/10 text-[#0F766E] flex items-center justify-center mx-auto">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm sm:text-base font-bold text-[#134E4A] font-['Poppins']">
                    Want to check your answers?
                  </h4>
                  <p className="text-xs text-[#475569] max-w-md mx-auto leading-relaxed">
                    Want to check your answers? Create a free account or log in to check your answers and track your learning progress.
                  </p>
                </div>
                <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                  <Link
                    to="/login"
                    state={{ from: { pathname: window.location.pathname } }}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    state={{ from: { pathname: window.location.pathname } }}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold text-[#0F766E] bg-white border border-[#0F766E] hover:bg-[#EAF3ED] transition shadow-xs cursor-pointer"
                  >
                    Sign Up
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}
      </form>
      </>
      )}
    </section>
  );
};
