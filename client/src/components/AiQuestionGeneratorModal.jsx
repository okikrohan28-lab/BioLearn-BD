import { useState, useEffect } from 'react';
import {
  generateAiQuestions,
  saveDraftQuestions,
  getDraftQuestions,
  approveDraftQuestion,
  bulkApproveDraftQuestions,
} from '../services/contentService';
import {
  Sparkles,
  X,
  CheckCircle,
  AlertCircle,
  Edit2,
  Trash2,
  Save,
  Check,
  HelpCircle,
  Layers,
  ArrowRight,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';

export const AiQuestionGeneratorModal = ({
  isOpen,
  onClose,
  quiz,
  onQuestionsUpdated,
}) => {
  const [topicName, setTopicName] = useState('');
  const [curriculumFocus, setCurriculumFocus] = useState('HSC Core');
  const [difficulty, setDifficulty] = useState('Standard');
  const [count, setCount] = useState(3);
  const [customPrompt, setCustomPrompt] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Drafts state
  const [drafts, setDrafts] = useState([]);
  const [existingDrafts, setExistingDrafts] = useState([]);
  const [editingDraftIndex, setEditingDraftIndex] = useState(null);

  useEffect(() => {
    if (quiz) {
      setTopicName(quiz.title || '');
      loadExistingDrafts();
    }
  }, [quiz]);

  const loadExistingDrafts = async () => {
    if (!quiz?._id) return;
    try {
      const res = await getDraftQuestions(quiz._id);
      setExistingDrafts(res.data || []);
    } catch {
      // Ignore if none
    }
  };

  if (!isOpen || !quiz) return null;

  const handleGenerate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await generateAiQuestions({
        quiz_id: quiz._id,
        topic_name: topicName,
        curriculum_focus: curriculumFocus,
        difficulty,
        count: Number(count),
        custom_prompt: customPrompt,
      });

      const generated = res.data || [];
      setDrafts(generated);
      setSuccessMsg(`Drafted ${generated.length} AI question(s). Review and approve them below.`);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          'AI generation failed. You can still use manual authoring without interruption.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSaveDraftsToDatabase = async () => {
    if (drafts.length === 0) return;
    setLoading(true);
    setError('');
    try {
      await saveDraftQuestions(quiz._id, drafts);
      setDrafts([]);
      await loadExistingDrafts();
      setSuccessMsg('Saved draft questions into quiz repository. Review and publish when ready.');
      if (onQuestionsUpdated) onQuestionsUpdated();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save drafts.');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveSingleDraft = async (draft, index) => {
    setLoading(true);
    setError('');
    try {
      if (draft._id) {
        // Already persisted draft
        await approveDraftQuestion(draft._id, draft);
        await loadExistingDrafts();
      } else {
        // Memory draft: save then approve
        const saved = await saveDraftQuestions(quiz._id, [draft]);
        if (saved.data && saved.data[0]) {
          await approveDraftQuestion(saved.data[0]._id, draft);
        }
        setDrafts((prev) => prev.filter((_, i) => i !== index));
      }

      setSuccessMsg('Question approved and published to student quiz successfully.');
      if (onQuestionsUpdated) onQuestionsUpdated();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to approve question.');
    } finally {
      setLoading(false);
    }
  };

  const handleBulkApprove = async () => {
    setLoading(true);
    setError('');
    try {
      // First persist any memory drafts
      if (drafts.length > 0) {
        await saveDraftQuestions(quiz._id, drafts);
        setDrafts([]);
      }
      await bulkApproveDraftQuestions(quiz._id);
      await loadExistingDrafts();
      setSuccessMsg('All draft questions have been approved and published to the quiz.');
      if (onQuestionsUpdated) onQuestionsUpdated();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to bulk approve drafts.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDraftField = (index, field, value) => {
    setDrafts((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleUpdateOption = (draftIndex, optIndex, newText) => {
    setDrafts((prev) => {
      const copy = [...prev];
      const optCopy = [...copy[draftIndex].options];
      optCopy[optIndex] = { ...optCopy[optIndex], option_text: newText };
      copy[draftIndex] = { ...copy[draftIndex], options: optCopy };
      return copy;
    });
  };

  const handleDiscardDraft = (index) => {
    setDrafts((prev) => prev.filter((_, i) => i !== index));
  };

  const totalDraftsCount = drafts.length + existingDrafts.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-4xl rounded-3xl p-6 sm:p-8 space-y-6 border shadow-2xl max-h-[92vh] flex flex-col bg-[#F5F8F4] border-[#B8D8CF]">
        {/* Header */}
        <div className="flex items-start justify-between border-b pb-4 shrink-0 border-[#B8D8CF]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 text-white flex items-center justify-center shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full border border-purple-200">
                Sprint 4 Deliverables 3.5 &amp; 3.6
              </span>
              <h3 className="text-xl font-bold text-[#134E4A] font-['Poppins']">
                AI Quiz Question Generator &amp; Review Studio
              </h3>
              <p className="text-xs text-[#475569] mt-0.5">
                Draft curriculum questions with AI &bull; Human-in-the-loop review ensures educator oversight before publishing.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="p-4 rounded-xl text-xs flex items-center gap-2 bg-rose-50 text-rose-800 border border-rose-200 shrink-0">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-4 rounded-xl text-xs flex items-center gap-2 bg-emerald-50 text-emerald-800 border border-emerald-200 shrink-0">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto space-y-6 pr-1">
          {/* Generation Parameters Form */}
          <form onSubmit={handleGenerate} className="p-5 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b pb-2 border-[#EAF3ED]">
              <h4 className="text-xs font-bold uppercase text-[#134E4A] tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>AI Drafting Parameters</span>
              </h4>
              <span className="text-[11px] text-[#475569]">Target: {quiz.title}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Topic Focus */}
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Topic / Syllabus Topic Focus
                </label>
                <input
                  type="text"
                  value={topicName}
                  onChange={(e) => setTopicName(e.target.value)}
                  placeholder="e.g. Cell Structure, Meiosis, Heart & Blood Circulation"
                  className="w-full text-xs rounded-lg border border-[#B8D8CF] px-3 py-2 bg-[#F5F8F4] focus:outline-none focus:ring-1 focus:ring-purple-600"
                  required
                />
              </div>

              {/* Difficulty Level */}
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full text-xs rounded-lg border border-[#B8D8CF] px-3 py-2 bg-[#F5F8F4] focus:outline-none focus:ring-1 focus:ring-purple-600"
                >
                  <option value="Standard">Standard HSC Board</option>
                  <option value="Advanced">Advanced Conceptual</option>
                  <option value="Medical Admission">Medical Admission Prep</option>
                </select>
              </div>

              {/* Number of Questions */}
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                  Question Count
                </label>
                <select
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                  className="w-full text-xs rounded-lg border border-[#B8D8CF] px-3 py-2 bg-[#F5F8F4] focus:outline-none focus:ring-1 focus:ring-purple-600"
                >
                  <option value={3}>3 Questions</option>
                  <option value={5}>5 Questions</option>
                  <option value={10}>10 Questions</option>
                </select>
              </div>
            </div>

            {/* Custom Prompt Guidelines */}
            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                Custom Pedagogical Focus / Notes (Optional)
              </label>
              <input
                type="text"
                value={customPrompt}
                onChange={(e) => setCustomPrompt(e.target.value)}
                placeholder="e.g. Focus on enzyme names, Mendelian ratios, organelle functions..."
                className="w-full text-xs rounded-lg border border-[#B8D8CF] px-3 py-2 bg-[#F5F8F4] focus:outline-none focus:ring-1 focus:ring-purple-600"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[11px] text-slate-500 italic">
                AI outputs are created as drafts &bull; They will never be shown to students until you approve them.
              </span>

              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 transition shadow-sm cursor-pointer disabled:opacity-50"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{loading ? 'Generating with AI...' : 'Generate Draft Questions'}</span>
              </button>
            </div>
          </form>

          {/* Human-in-the-Loop Review Workspace */}
          {totalDraftsCount > 0 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b pb-3 border-[#B8D8CF]">
                <div>
                  <h4 className="text-sm font-bold text-[#134E4A] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Human-in-the-Loop Review Queue ({totalDraftsCount})</span>
                  </h4>
                  <p className="text-[11px] text-[#475569]">
                    Edit question text, verify option choices, and approve to publish.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {drafts.length > 0 && (
                    <button
                      onClick={handleSaveDraftsToDatabase}
                      disabled={loading}
                      className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white text-[#134E4A] border border-[#B8D8CF] hover:bg-[#EAF3ED] transition cursor-pointer"
                    >
                      Save All as Drafts
                    </button>
                  )}
                  <button
                    onClick={handleBulkApprove}
                    disabled={loading}
                    className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition shadow-xs cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve &amp; Publish All</span>
                  </button>
                </div>
              </div>

              {/* Newly Generated In-Memory Drafts */}
              {drafts.map((draft, idx) => (
                <div
                  key={idx}
                  className="p-5 rounded-2xl bg-white border-2 border-purple-200 shadow-sm space-y-3 relative"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-purple-100 text-purple-700 flex items-center justify-center text-xs font-extrabold">
                        #{idx + 1}
                      </span>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-purple-100 text-purple-800 border border-purple-200 uppercase tracking-wider">
                        AI Draft &bull; Pending Approval
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDiscardDraft(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1 transition cursor-pointer"
                        title="Discard"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleApproveSingleDraft(draft, idx)}
                        disabled={loading}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition shadow-xs cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve &amp; Publish</span>
                      </button>
                    </div>
                  </div>

                  {/* Question Text (Editable) */}
                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                      Question Text
                    </label>
                    <textarea
                      rows={2}
                      value={draft.question_text}
                      onChange={(e) => handleUpdateDraftField(idx, 'question_text', e.target.value)}
                      className="w-full text-xs rounded-lg border border-[#B8D8CF] p-2.5 bg-[#F5F8F4] focus:outline-none focus:ring-1 focus:ring-purple-600 font-medium text-[#134E4A]"
                    />
                  </div>

                  {/* Options Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {draft.options.map((opt, optIdx) => (
                      <div
                        key={opt.option_label}
                        className={`flex items-center gap-2 p-2 rounded-xl border ${
                          draft.correct_answer === opt.option_label
                            ? 'bg-emerald-50 border-emerald-300 ring-1 ring-emerald-400'
                            : 'bg-white border-[#B8D8CF]'
                        }`}
                      >
                        <span className="w-6 h-6 rounded-md bg-[#EAF3ED] text-[#0F766E] flex items-center justify-center text-xs font-bold shrink-0">
                          {opt.option_label}
                        </span>
                        <input
                          type="text"
                          value={opt.option_text}
                          onChange={(e) => handleUpdateOption(idx, optIdx, e.target.value)}
                          className="flex-1 text-xs bg-transparent focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleUpdateDraftField(idx, 'correct_answer', opt.option_label)}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded cursor-pointer ${
                            draft.correct_answer === opt.option_label
                              ? 'bg-emerald-600 text-white'
                              : 'text-slate-400 hover:text-emerald-700'
                          }`}
                        >
                          {draft.correct_answer === opt.option_label ? 'Correct' : 'Mark Correct'}
                        </button>
                      </div>
                    ))}
                  </div>

                  {/* Explanation & Marks */}
                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-1">
                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                        Scientific Explanation
                      </label>
                      <input
                        type="text"
                        value={draft.explanation}
                        onChange={(e) => handleUpdateDraftField(idx, 'explanation', e.target.value)}
                        className="w-full text-xs rounded-lg border border-[#B8D8CF] px-3 py-1.5 bg-[#F5F8F4] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                        Marks
                      </label>
                      <input
                        type="number"
                        min="1"
                        value={draft.positive_marks}
                        onChange={(e) => handleUpdateDraftField(idx, 'positive_marks', e.target.value)}
                        className="w-full text-xs rounded-lg border border-[#B8D8CF] px-3 py-1.5 bg-[#F5F8F4] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {/* Already Saved Drafts in Database */}
              {existingDrafts.map((draft, idx) => (
                <div
                  key={draft._id}
                  className="p-5 rounded-2xl bg-white border border-amber-300 shadow-sm space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200 uppercase tracking-wider">
                        Saved Draft &bull; Needs Approval
                      </span>
                      <span className="text-xs text-slate-500">
                        {draft.ai_metadata?.difficulty || 'Standard'} &bull; {draft.positive_marks} Mark(s)
                      </span>
                    </div>

                    <button
                      onClick={() => handleApproveSingleDraft(draft, idx)}
                      disabled={loading}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 transition shadow-xs cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Approve &amp; Publish</span>
                    </button>
                  </div>

                  <p className="text-xs font-bold text-[#134E4A]">{draft.question_text}</p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {draft.options.map((opt) => (
                      <div
                        key={opt.option_label}
                        className={`p-2 rounded-lg border flex items-center gap-2 ${
                          draft.correct_answer === opt.option_label
                            ? 'bg-emerald-50 border-emerald-300 font-semibold text-emerald-900'
                            : 'bg-[#F5F8F4] border-[#DCEAE3]'
                        }`}
                      >
                        <span className="font-bold text-[#0F766E]">{opt.option_label}.</span>
                        <span>{opt.option_text}</span>
                        {draft.correct_answer === opt.option_label && (
                          <span className="ml-auto text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 rounded">
                            Key
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {draft.explanation && (
                    <p className="text-[11px] text-[#475569] italic bg-[#F5F8F4] p-2 rounded-lg">
                      <strong>Explanation:</strong> {draft.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t pt-4 border-[#B8D8CF] shrink-0 text-xs text-[#475569]">
          <span className="italic">
            Acceptance Criteria: AI generated questions remain drafts until explicitly approved by an administrator.
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-white text-[#134E4A] border border-[#B8D8CF] hover:bg-[#EAF3ED] transition cursor-pointer"
          >
            Close Studio
          </button>
        </div>
      </div>
    </div>
  );
};
