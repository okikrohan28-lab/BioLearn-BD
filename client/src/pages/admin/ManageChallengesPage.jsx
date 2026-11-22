import { useState, useEffect } from 'react';
import {
  getChallenges,
  getChallengeById,
  createChallenge,
  updateChallenge,
  deleteChallenge,
  getChallengeQuestions,
  addChallengeQuestion,
  bulkAddChallengeQuestions,
  updateChallengeQuestion,
  deleteChallengeQuestion,
} from '../../services/contentService';
import {
  Trophy,
  Plus,
  Edit2,
  Trash2,
  CheckCircle,
  AlertCircle,
  X,
  Calendar,
  Clock,
  Crown,
  HelpCircle,
  Check,
  Eye,
  Award,
} from 'lucide-react';

export const ManageChallengesPage = () => {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notification, setNotification] = useState('');

  // Challenge Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChallenge, setEditingChallenge] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    duration_minutes: 20,
    total_marks: 10,
    start_date: '',
    end_date: '',
    is_premium_only: true,
    status: 'published',
  });
  const [submitting, setSubmitting] = useState(false);

  // Question Management Drawer / Modal State
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [challengeQuestions, setChallengeQuestions] = useState([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [questionModalOpen, setQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [questionBatch, setQuestionBatch] = useState([
    {
      question_text: '',
      option_a: '',
      option_b: '',
      option_c: '',
      option_d: '',
      correct_answer: 'A',
      positive_marks: 1,
      explanation: '',
    },
  ]);
  const [questionFormData, setQuestionFormData] = useState({
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_answer: 'A',
    positive_marks: 1,
    explanation: '',
  });
  const [savingQuestion, setSavingQuestion] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getChallenges();
      setChallenges(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load weekly challenges');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingChallenge(null);
    const now = new Date();
    const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    setFormData({
      title: '',
      description: '',
      duration_minutes: 20,
      total_marks: 10,
      start_date: now.toISOString().slice(0, 16),
      end_date: nextWeek.toISOString().slice(0, 16),
      is_premium_only: true,
      status: 'published',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (ch) => {
    setEditingChallenge(ch);
    setFormData({
      title: ch.title || '',
      description: ch.description || '',
      duration_minutes: ch.duration_minutes || ch.quiz_id?.time_limit_minutes || 20,
      total_marks: ch.total_marks || ch.quiz_id?.total_marks || 0,
      start_date: ch.start_date ? new Date(ch.start_date).toISOString().slice(0, 16) : '',
      end_date: ch.end_date ? new Date(ch.end_date).toISOString().slice(0, 16) : '',
      is_premium_only: ch.is_premium_only !== undefined ? ch.is_premium_only : true,
      status: ch.status || 'published',
    });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setError('Challenge title is required.');
      return;
    }
    if (new Date(formData.start_date) >= new Date(formData.end_date)) {
      setError('Challenge End Date must be after the Start Date.');
      return;
    }

    setSubmitting(true);
    setError('');
    setNotification('');

    try {
      const payload = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        duration_minutes: Number(formData.duration_minutes) || 20,
        total_marks: Number(formData.total_marks) || 0,
        start_date: new Date(formData.start_date),
        end_date: new Date(formData.end_date),
        is_premium_only: formData.is_premium_only,
        status: formData.status,
      };

      if (editingChallenge) {
        await updateChallenge(editingChallenge._id, payload);
        setNotification(`Challenge "${formData.title}" updated successfully.`);
      } else {
        await createChallenge(payload);
        setNotification(`Challenge "${formData.title}" created successfully. Now add questions below.`);
      }

      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save challenge.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTogglePublish = async (ch) => {
    const newStatus = ch.status === 'published' ? 'draft' : 'published';
    try {
      await updateChallenge(ch._id, { status: newStatus });
      setNotification(`Challenge "${ch.title}" is now ${newStatus}.`);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update challenge status');
    }
  };

  const handleDelete = async (ch) => {
    if (!window.confirm(`Delete weekly challenge "${ch.title}" and all its questions?`)) return;

    setError('');
    setNotification('');
    try {
      await deleteChallenge(ch._id);
      setNotification(`Challenge "${ch.title}" deleted.`);
      fetchData();
      if (selectedChallenge?._id === ch._id) {
        setSelectedChallenge(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete challenge.');
    }
  };

  // ==================== QUESTION MANAGEMENT ====================

  const openManageQuestions = async (ch) => {
    setSelectedChallenge(ch);
    setLoadingQuestions(true);
    setError('');
    try {
      const res = await getChallengeQuestions(ch._id);
      setChallengeQuestions(res.data || []);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load challenge questions');
    } finally {
      setLoadingQuestions(false);
    }
  };

  const openAddQuestionModal = () => {
    setEditingQuestion(null);
    setQuestionBatch([
      {
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_answer: 'A',
        positive_marks: 1,
        explanation: '',
      },
    ]);
    setQuestionModalOpen(true);
  };

  const openEditQuestionModal = (q) => {
    setEditingQuestion(q);
    const opts = q.options || [];
    setQuestionFormData({
      question_text: q.question_text || '',
      option_a: opts.find((o) => o.option_label === 'A')?.option_text || '',
      option_b: opts.find((o) => o.option_label === 'B')?.option_text || '',
      option_c: opts.find((o) => o.option_label === 'C')?.option_text || '',
      option_d: opts.find((o) => o.option_label === 'D')?.option_text || '',
      correct_answer: q.correct_answer || 'A',
      positive_marks: q.positive_marks || 1,
      explanation: q.explanation || '',
    });
    setQuestionModalOpen(true);
  };

  const handleSaveQuestionBatch = async (e) => {
    e.preventDefault();
    if (!selectedChallenge) return;
    if (questionBatch.length === 0) return;

    for (let i = 0; i < questionBatch.length; i++) {
      const q = questionBatch[i];
      if (!q.question_text.trim()) {
        setError(`Question #${i + 1}: Please enter the question text.`);
        return;
      }
      if (!q.option_a.trim() || !q.option_b.trim()) {
        setError(`Question #${i + 1}: At least Option A and Option B are required.`);
        return;
      }
      const opts = [
        { label: 'A', text: q.option_a.trim() },
        { label: 'B', text: q.option_b.trim() },
        { label: 'C', text: q.option_c.trim() },
        { label: 'D', text: q.option_d.trim() },
      ].filter((o) => o.text);
      const validLabels = opts.map((o) => o.label);
      if (!validLabels.includes(q.correct_answer)) {
        setError(`Question #${i + 1}: Correct answer must match a non-empty option.`);
        return;
      }
    }

    setSavingQuestion(true);
    setError('');

    const formatted = questionBatch.map((q) => {
      const options = [
        { option_label: 'A', option_text: q.option_a.trim() },
        { option_label: 'B', option_text: q.option_b.trim() },
        { option_label: 'C', option_text: q.option_c.trim() },
        { option_label: 'D', option_text: q.option_d.trim() },
      ].filter((o) => o.option_text);
      return {
        question_text: q.question_text.trim(),
        options,
        correct_answer: q.correct_answer,
        positive_marks: Number(q.positive_marks) || 1,
        explanation: q.explanation?.trim() || '',
      };
    });

    try {
      await bulkAddChallengeQuestions(selectedChallenge._id, formatted);
      setNotification(`Successfully added ${formatted.length} question(s) to challenge.`);
      setQuestionModalOpen(false);
      const qRes = await getChallengeQuestions(selectedChallenge._id);
      setChallengeQuestions(qRes.data || []);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save challenge questions');
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleSaveSingleQuestion = async (e) => {
    e.preventDefault();
    if (!selectedChallenge || !editingQuestion) return;

    if (!questionFormData.question_text.trim()) {
      setError('Question text is required.');
      return;
    }
    if (!questionFormData.option_a.trim() || !questionFormData.option_b.trim()) {
      setError('At least Option A and Option B are required.');
      return;
    }

    const options = [
      { option_label: 'A', option_text: questionFormData.option_a.trim() },
      { option_label: 'B', option_text: questionFormData.option_b.trim() },
      { option_label: 'C', option_text: questionFormData.option_c.trim() },
      { option_label: 'D', option_text: questionFormData.option_d.trim() },
    ].filter((o) => o.option_text);

    const validLabels = options.map((o) => o.option_label);
    if (!validLabels.includes(questionFormData.correct_answer)) {
      setError('Correct answer must match a non-empty option.');
      return;
    }

    setSavingQuestion(true);
    setError('');

    const payload = {
      question_text: questionFormData.question_text.trim(),
      options,
      correct_answer: questionFormData.correct_answer,
      positive_marks: Number(questionFormData.positive_marks) || 1,
      explanation: questionFormData.explanation?.trim() || '',
    };

    try {
      await updateChallengeQuestion(selectedChallenge._id, editingQuestion._id, payload);
      setNotification('Challenge question updated successfully.');
      setQuestionModalOpen(false);
      const qRes = await getChallengeQuestions(selectedChallenge._id);
      setChallengeQuestions(qRes.data || []);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save challenge question');
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (qId) => {
    if (!window.confirm('Delete this challenge question?')) return;
    try {
      await deleteChallengeQuestion(selectedChallenge._id, qId);
      setChallengeQuestions((prev) => prev.filter((q) => q._id !== qId));
      setNotification('Challenge question deleted.');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete question');
    }
  };

  const now = new Date();

  return (
    <div className="space-y-6 py-6 max-w-7xl mx-auto px-4" style={{ color: '#1E293B' }}>
      {/* Header */}
      <div className="border-b pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" style={{ borderColor: '#B8D8CF' }}>
        <div>
          <div
            className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold mb-2"
            style={{ backgroundColor: '#DCEAE3', color: '#0F766E' }}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Weekly Competitive Challenges</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}>
            Manage Weekly Challenges
          </h1>
          <p className="text-xs sm:text-sm mt-1" style={{ color: '#475569' }}>
            Create competitive challenges, set time limits, author MCQ questions, and publish model tests.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-xs text-white transition shadow-sm cursor-pointer hover:opacity-95"
          style={{ backgroundColor: '#0F766E' }}
        >
          <Plus className="w-4 h-4" />
          <span>Create New Challenge</span>
        </button>
      </div>

      {notification && (
        <div className="p-3.5 rounded-xl text-xs flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200">
          <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-xl text-xs flex items-center gap-2 bg-rose-50 text-rose-800 border border-rose-200">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Challenges Table */}
      <div className="rounded-2xl border shadow-sm overflow-hidden" style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}>
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: '#B8D8CF' }}>
          <h2 className="text-sm font-bold" style={{ color: '#134E4A' }}>
            Weekly Challenges ({challenges.length})
          </h2>
          <span className="text-[11px]" style={{ color: '#475569' }}>
            Challenges with 0 questions are hidden from students automatically
          </span>
        </div>

        {loading ? (
          <div className="py-16 text-center space-y-2">
            <div className="w-8 h-8 border-3 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: '#0F766E', borderTopColor: 'transparent' }} />
            <p className="text-xs" style={{ color: '#475569' }}>Loading challenges...</p>
          </div>
        ) : challenges.length === 0 ? (
          <div className="py-12 text-center space-y-3">
            <Trophy className="w-10 h-10 mx-auto" style={{ color: '#8BBDB0' }} />
            <h3 className="text-sm font-bold" style={{ color: '#134E4A' }}>No Challenges Created</h3>
            <p className="text-xs" style={{ color: '#475569' }}>
              Click "Create New Challenge" above to schedule a challenge and author questions.
            </p>
          </div>
        ) : (
          <div className="divide-y" style={{ borderColor: '#B8D8CF' }}>
            {challenges.map((ch) => {
              const startDate = new Date(ch.start_date);
              const endDate = new Date(ch.end_date);
              const isLive = now >= startDate && now <= endDate;
              const isEnded = now > endDate;
              const isUpcoming = now < startDate;
              const qCount = ch.question_count !== undefined ? ch.question_count : 0;
              const isSelected = selectedChallenge?._id === ch._id;

              return (
                <div
                  key={ch._id}
                  className={`p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 transition ${
                    isSelected ? 'bg-emerald-50/70 border-l-4 border-l-[#0F766E]' : 'hover:bg-white/60'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 flex items-center justify-center shrink-0 mt-0.5">
                      <Trophy className="w-5 h-5" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-bold" style={{ color: '#134E4A' }}>
                          {ch.title}
                        </h4>

                        {isLive && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            Live Active
                          </span>
                        )}
                        {isUpcoming && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                            Upcoming
                          </span>
                        )}
                        {isEnded && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200 text-slate-700">
                            Ended
                          </span>
                        )}
                        {ch.is_premium_only && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-1">
                            <Crown className="w-3 h-3" /> Premium
                          </span>
                        )}

                        <button
                          onClick={() => handleTogglePublish(ch)}
                          className={`text-[10px] uppercase font-bold px-2.5 py-0.5 rounded-full transition cursor-pointer border ${
                            ch.status === 'published'
                              ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                              : 'bg-slate-100 text-slate-700 border-slate-300 hover:bg-slate-200'
                          }`}
                          title="Click to toggle publish status"
                        >
                          {ch.status}
                        </button>
                      </div>

                      {ch.description && (
                        <p className="text-xs line-clamp-1 max-w-xl" style={{ color: '#475569' }}>
                          {ch.description}
                        </p>
                      )}

                      <div className="flex flex-wrap items-center gap-3 text-[11px] pt-1" style={{ color: '#475569' }}>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-[#0F766E]" />
                          {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}
                        </span>
                        <span>&bull;</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#0F766E]" />
                          {ch.duration_minutes || ch.quiz_id?.time_limit_minutes || 20} min
                        </span>
                        <span>&bull;</span>
                        <span className="font-semibold text-[#0F766E]">
                          {ch.total_marks || ch.quiz_id?.total_marks || 0} Marks
                        </span>
                        <span>&bull;</span>
                        <span className={`font-bold px-2 py-0.5 rounded-md ${
                          qCount > 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {qCount} Questions {qCount === 0 && '(Draft)'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                    <button
                      onClick={() => openManageQuestions(ch)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-xs cursor-pointer ${
                        isSelected
                          ? 'bg-[#134E4A] text-white'
                          : 'bg-[#0F766E] text-white hover:bg-[#134E4A]'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Questions ({qCount})</span>
                    </button>
                    <button
                      onClick={() => openEditModal(ch)}
                      className="p-2 rounded-xl border text-slate-600 hover:text-[#0F766E] hover:bg-white transition cursor-pointer"
                      style={{ borderColor: '#B8D8CF' }}
                      title="Edit Challenge Settings"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(ch)}
                      className="p-2 rounded-xl border text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                      style={{ borderColor: '#FECACA' }}
                      title="Delete Challenge"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ==================== QUESTIONS WORKSPACE ==================== */}
      {selectedChallenge && (
        <div className="rounded-3xl border border-[#8BBDB0] bg-[#F5F8F4] p-6 sm:p-7 space-y-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DCEAE3] pb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#0F766E]/10 text-[#0F766E] mb-1">
                <Trophy className="w-3.5 h-3.5" />
                <span>Question Authoring &bull; {selectedChallenge.title}</span>
              </div>
              <h3 className="text-xl font-bold text-[#134E4A] font-['Poppins']">
                Challenge Questions ({challengeQuestions.length})
              </h3>
              <p className="text-xs text-[#475569] mt-0.5">
                Questions are evaluated server-side with instant student scoring upon submission.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={openAddQuestionModal}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Question</span>
              </button>
              <button
                onClick={() => setSelectedChallenge(null)}
                className="p-2 rounded-xl border border-[#B8D8CF] text-slate-500 hover:bg-white cursor-pointer"
                title="Close Questions Workspace"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {loadingQuestions ? (
            <div className="py-12 text-center text-xs text-[#475569]">Loading questions...</div>
          ) : challengeQuestions.length === 0 ? (
            <div className="p-8 text-center rounded-2xl border border-dashed border-[#8BBDB0] bg-white space-y-3">
              <HelpCircle className="w-8 h-8 mx-auto text-[#8BBDB0]" />
              <h4 className="text-sm font-bold text-[#134E4A]">No Questions in This Challenge</h4>
              <p className="text-xs text-[#475569] max-w-sm mx-auto">
                Students cannot take this challenge until you add questions. Click "Add Question" above to start authoring MCQs.
              </p>
              <button
                onClick={openAddQuestionModal}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Question</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {challengeQuestions.map((q, idx) => (
                <div
                  key={q._id}
                  className="p-4 sm:p-5 rounded-2xl border border-[#B8D8CF] bg-white shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-[#EAF3ED] text-[#0F766E] flex items-center justify-center text-xs font-bold shrink-0">
                        {idx + 1}
                      </span>
                      <h4 className="text-sm font-semibold text-[#1E293B] leading-relaxed">
                        {q.question_text}
                      </h4>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-bold text-[#0F766E] bg-[#EAF3ED] px-2 py-0.5 rounded-md">
                        +{q.positive_marks} Marks
                      </span>
                      <button
                        onClick={() => openEditQuestionModal(q)}
                        className="p-1.5 rounded-lg border border-[#B8D8CF] text-slate-600 hover:text-[#0F766E] hover:bg-[#EAF3ED] transition cursor-pointer"
                        title="Edit Question"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteQuestion(q._id)}
                        className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="Delete Question"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Options Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    {(q.options || []).map((opt) => {
                      const isCorrect = q.correct_answer === opt.option_label;
                      return (
                        <div
                          key={opt.option_label}
                          className={`p-2.5 rounded-xl border text-xs flex items-center gap-2 ${
                            isCorrect
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-semibold'
                              : 'bg-white border-[#B8D8CF] text-[#475569]'
                          }`}
                        >
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                              isCorrect ? 'bg-emerald-600 text-white' : 'bg-[#EAF3ED] text-[#0F766E]'
                            }`}
                          >
                            {opt.option_label}
                          </span>
                          <span className="truncate">{opt.option_text}</span>
                          {isCorrect && (
                            <span className="ml-auto text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                              Correct Answer
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation && (
                    <div className="text-[11px] text-[#475569] bg-[#EAF3ED]/60 p-2.5 rounded-xl border border-[#DCEAE3]">
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==================== CREATE / EDIT CHALLENGE MODAL ==================== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div
            className="w-full max-w-lg rounded-3xl p-6 sm:p-8 space-y-5 border shadow-xl max-h-[90vh] overflow-y-auto"
            style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
          >
            <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: '#B8D8CF' }}>
              <h3 className="text-lg font-bold" style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}>
                {editingChallenge ? 'Edit Weekly Challenge' : 'Create Weekly Challenge'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                  Challenge Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Weekly Challenge — Cell Structure & Division"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                  style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                  Instructions / Description
                </label>
                <textarea
                  rows={2}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Details regarding syllabus, rules, and scoring..."
                  className="w-full px-3.5 py-2 text-xs rounded-xl border bg-white focus:outline-none"
                  style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                    Duration (Minutes) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.duration_minutes}
                    onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none"
                    style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                    Total Marks *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={formData.total_marks}
                    onChange={(e) => setFormData({ ...formData, total_marks: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none"
                    style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                    Start Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none"
                    style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                    End Date & Time *
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none"
                    style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                    Access Restriction
                  </label>
                  <select
                    value={formData.is_premium_only ? 'premium' : 'all'}
                    onChange={(e) => setFormData({ ...formData, is_premium_only: e.target.value === 'premium' })}
                    className="w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none"
                    style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                  >
                    <option value="premium">Premium Subscribers Only</option>
                    <option value="all">Open to All Students</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                    Publication Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none"
                    style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft (Unpublished)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t" style={{ borderColor: '#B8D8CF' }}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold border transition hover:bg-slate-100 cursor-pointer"
                  style={{ borderColor: '#B8D8CF', color: '#475569' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-xl text-xs font-bold text-white transition shadow-sm cursor-pointer disabled:opacity-50"
                  style={{ backgroundColor: '#0F766E' }}
                >
                  {submitting ? 'Saving...' : editingChallenge ? 'Update Challenge' : 'Save Challenge'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== ADD / EDIT QUESTION MODAL ==================== */}
      {questionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div
            className="w-full max-w-2xl rounded-3xl p-6 sm:p-8 space-y-5 border shadow-xl max-h-[90vh] overflow-y-auto"
            style={{ background: '#F5F8F4', borderColor: '#B8D8CF' }}
          >
            <div className="flex items-center justify-between border-b pb-4" style={{ borderColor: '#B8D8CF' }}>
              <div>
                <h3 className="text-lg font-bold" style={{ color: '#134E4A', fontFamily: 'Poppins, sans-serif' }}>
                  {editingQuestion ? 'Edit Challenge Question' : `Add Challenge Questions (${questionBatch.length})`}
                </h3>
                <p className="text-xs text-[#475569] mt-0.5">
                  Challenge: <strong>{selectedChallenge?.title}</strong>
                </p>
              </div>
              <button
                onClick={() => setQuestionModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {editingQuestion ? (
              /* Single Question Edit Form */
              <form onSubmit={handleSaveSingleQuestion} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                    Question Text *
                  </label>
                  <textarea
                    rows={2}
                    required
                    value={questionFormData.question_text}
                    onChange={(e) => setQuestionFormData({ ...questionFormData, question_text: e.target.value })}
                    placeholder="Enter the biology MCQ question statement..."
                    className="w-full px-3.5 py-2 text-xs rounded-xl border bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                    style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                  />
                </div>

                {/* 4 Options (A, B, C, D) */}
                <div className="space-y-2.5">
                  <label className="block text-xs font-semibold" style={{ color: '#475569' }}>
                    Options &amp; Correct Answer Selection *
                  </label>

                  {[
                    { key: 'option_a', label: 'A' },
                    { key: 'option_b', label: 'B' },
                    { key: 'option_c', label: 'C' },
                    { key: 'option_d', label: 'D' },
                  ].map(({ key, label }) => {
                    const isChecked = questionFormData.correct_answer === label;
                    return (
                      <div
                        key={label}
                        className={`flex items-center gap-2 p-2 rounded-xl border transition ${
                          isChecked ? 'bg-emerald-50 border-emerald-300' : 'bg-white border-[#B8D8CF]'
                        }`}
                      >
                        <label className="flex items-center gap-1.5 cursor-pointer shrink-0 pl-1">
                          <input
                            type="radio"
                            name="single_correct_answer"
                            checked={isChecked}
                            onChange={() => setQuestionFormData({ ...questionFormData, correct_answer: label })}
                            className="w-4 h-4 text-[#0F766E] accent-[#0F766E] cursor-pointer"
                          />
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${
                              isChecked ? 'bg-emerald-600 text-white' : 'bg-[#EAF3ED] text-[#0F766E]'
                            }`}
                          >
                            {label}
                          </span>
                        </label>
                        <input
                          type="text"
                          required={label === 'A' || label === 'B'}
                          value={questionFormData[key]}
                          onChange={(e) => setQuestionFormData({ ...questionFormData, [key]: e.target.value })}
                          placeholder={`Option ${label} text${label === 'A' || label === 'B' ? ' *' : ''}`}
                          className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none"
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                      Positive Marks *
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={questionFormData.positive_marks}
                      onChange={(e) => setQuestionFormData({ ...questionFormData, positive_marks: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border bg-white focus:outline-none"
                      style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                      Correct Option
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={`Option ${questionFormData.correct_answer}`}
                      className="w-full px-3 py-2 text-xs rounded-xl border bg-slate-50 font-bold text-emerald-800 focus:outline-none"
                      style={{ borderColor: '#B8D8CF' }}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                    Educational Explanation
                  </label>
                  <textarea
                    rows={2}
                    value={questionFormData.explanation}
                    onChange={(e) => setQuestionFormData({ ...questionFormData, explanation: e.target.value })}
                    placeholder="Explain why this option is correct for student answer review..."
                    className="w-full px-3.5 py-2 text-xs rounded-xl border bg-white focus:outline-none"
                    style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t" style={{ borderColor: '#B8D8CF' }}>
                  <button
                    type="button"
                    onClick={() => setQuestionModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold border transition hover:bg-slate-100 cursor-pointer"
                    style={{ borderColor: '#B8D8CF', color: '#475569' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingQuestion}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white transition shadow-sm cursor-pointer disabled:opacity-50"
                    style={{ backgroundColor: '#0F766E' }}
                  >
                    {savingQuestion ? 'Saving...' : 'Update Question'}
                  </button>
                </div>
              </form>
            ) : (
              /* Batch Multi-Question Creation Form */
              <form onSubmit={handleSaveQuestionBatch} className="space-y-5">
                <div className="space-y-4">
                  {questionBatch.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-4 sm:p-5 rounded-2xl border bg-white space-y-3.5 shadow-2xs"
                      style={{ borderColor: '#B8D8CF' }}
                    >
                      <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: '#EAF3ED' }}>
                        <div className="flex items-center gap-2">
                          <span
                            className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold text-white"
                            style={{ backgroundColor: '#0F766E' }}
                          >
                            {idx + 1}
                          </span>
                          <span className="text-xs font-bold" style={{ color: '#134E4A' }}>
                            Question #{idx + 1}
                          </span>
                        </div>

                        {questionBatch.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setQuestionBatch(questionBatch.filter((_, i) => i !== idx))}
                            className="text-slate-400 hover:text-rose-600 transition p-1 rounded-md cursor-pointer flex items-center gap-1 text-[11px]"
                            title="Remove this question"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                          Question Text *
                        </label>
                        <textarea
                          rows={2}
                          required
                          value={item.question_text}
                          onChange={(e) => {
                            const val = e.target.value;
                            setQuestionBatch((prev) =>
                              prev.map((q, i) => (i === idx ? { ...q, question_text: val } : q))
                            );
                          }}
                          placeholder={`Enter statement for Question #${idx + 1}...`}
                          className="w-full px-3.5 py-2 text-xs rounded-xl border bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                          style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                        />
                      </div>

                      {/* Options */}
                      <div className="space-y-2">
                        <label className="block text-xs font-semibold" style={{ color: '#475569' }}>
                          Options &amp; Correct Answer Selection *
                        </label>

                        {[
                          { key: 'option_a', label: 'A' },
                          { key: 'option_b', label: 'B' },
                          { key: 'option_c', label: 'C' },
                          { key: 'option_d', label: 'D' },
                        ].map(({ key, label }) => {
                          const isChecked = item.correct_answer === label;
                          return (
                            <div
                              key={label}
                              className={`flex items-center gap-2 p-1.5 px-2 rounded-xl border transition ${
                                isChecked ? 'bg-emerald-50 border-emerald-300' : 'bg-[#F8FAF8] border-[#B8D8CF]'
                              }`}
                            >
                              <label className="flex items-center gap-1.5 cursor-pointer shrink-0 pl-1">
                                <input
                                  type="radio"
                                  name={`correct_answer_${idx}`}
                                  checked={isChecked}
                                  onChange={() => {
                                    setQuestionBatch((prev) =>
                                      prev.map((q, i) => (i === idx ? { ...q, correct_answer: label } : q))
                                    );
                                  }}
                                  className="w-3.5 h-3.5 text-[#0F766E] accent-[#0F766E] cursor-pointer"
                                />
                                <span
                                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                                    isChecked ? 'bg-emerald-600 text-white' : 'bg-[#EAF3ED] text-[#0F766E]'
                                  }`}
                                >
                                  {label}
                                </span>
                              </label>
                              <input
                                type="text"
                                required={label === 'A' || label === 'B'}
                                value={item[key]}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setQuestionBatch((prev) =>
                                    prev.map((q, i) => (i === idx ? { ...q, [key]: val } : q))
                                  );
                                }}
                                placeholder={`Option ${label} text${label === 'A' || label === 'B' ? ' *' : ''}`}
                                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-200 bg-white focus:outline-none"
                              />
                            </div>
                          );
                        })}
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                            Marks *
                          </label>
                          <input
                            type="number"
                            min="1"
                            required
                            value={item.positive_marks}
                            onChange={(e) => {
                              const val = e.target.value;
                              setQuestionBatch((prev) =>
                                prev.map((q, i) => (i === idx ? { ...q, positive_marks: val } : q))
                              );
                            }}
                            className="w-full px-3 py-1.5 text-xs rounded-xl border bg-white focus:outline-none"
                            style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                          />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold mb-1" style={{ color: '#475569' }}>
                            Explanation
                          </label>
                          <input
                            type="text"
                            value={item.explanation}
                            onChange={(e) => {
                              const val = e.target.value;
                              setQuestionBatch((prev) =>
                                prev.map((q, i) => (i === idx ? { ...q, explanation: val } : q))
                              );
                            }}
                            placeholder="Explanation for student review..."
                            className="w-full px-3 py-1.5 text-xs rounded-xl border bg-white focus:outline-none"
                            style={{ borderColor: '#B8D8CF', color: '#1E293B' }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Another Question Button */}
                <button
                  type="button"
                  onClick={() =>
                    setQuestionBatch((prev) => [
                      ...prev,
                      {
                        question_text: '',
                        option_a: '',
                        option_b: '',
                        option_c: '',
                        option_d: '',
                        correct_answer: 'A',
                        positive_marks: 1,
                        explanation: '',
                      },
                    ])
                  }
                  className="w-full py-2.5 rounded-xl border-2 border-dashed text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer hover:bg-emerald-50"
                  style={{ borderColor: '#8BBDB0', color: '#0F766E', backgroundColor: '#F5F8F4' }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Another Question</span>
                </button>

                <div className="flex items-center justify-end gap-3 pt-3 border-t" style={{ borderColor: '#B8D8CF' }}>
                  <button
                    type="button"
                    onClick={() => setQuestionModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold border transition hover:bg-slate-100 cursor-pointer"
                    style={{ borderColor: '#B8D8CF', color: '#475569' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingQuestion}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white transition shadow-sm cursor-pointer disabled:opacity-50 hover:opacity-95"
                    style={{ backgroundColor: '#0F766E' }}
                  >
                    {savingQuestion
                      ? 'Saving...'
                      : `Save All Questions (${questionBatch.length})`}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
