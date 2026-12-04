import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  getPapers,
  getChapters,
  createChapter,
  updateChapter,
  deleteChapter,
  getTopics,
  getTopicById,
  createTopic,
  updateTopic,
  deleteTopic,
  getSubtopics,
  createSubtopic,
  updateSubtopic,
  deleteSubtopic,
  uploadImageFile,
  getAdminTopicExercises,
  createExercise,
  createBulkExercises,
  updateExercise,
  deleteExercise,
  getQuizzes,
  createQuiz,
  updateQuiz,
  getQuestions,
  deleteQuestion,
  createBulkQuestions,
  getResources,
  createResource,
  deleteResource,
  resolveFileUrl,
} from '../../services/contentService';
import {
  BookOpen,
  Layers,
  Plus,
  PlusCircle,
  Edit2,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  FolderOpen,
  FileText,
  Image as ImageIcon,
  Video as VideoIcon,
  HelpCircle,
  ClipboardList,
  Sparkles,
  ArrowUp,
  ArrowDown,
  X,
  Eye,
  Download,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ExternalLink,
  UploadCloud,
  Paperclip,
} from 'lucide-react';
import { AiQuestionGeneratorModal } from '../../components/AiQuestionGeneratorModal';

export const AdminContentWorkspace = () => {
  // Papers (Fixed Two-Paper Structure: 1st Paper Botany & 2nd Paper Zoology)
  const [papers, setPapers] = useState([]);
  const [selectedPaper, setSelectedPaper] = useState(null);

  // Chapters
  const [chapters, setChapters] = useState([]);
  const [selectedChapter, setSelectedChapter] = useState(null);
  const [chapterModalOpen, setChapterModalOpen] = useState(false);
  const [editingChapter, setEditingChapter] = useState(null);
  const [chapterFormData, setChapterFormData] = useState({ chapter_no: 1, title: '', description: '', status: 'published' });

  // Topics
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [topicDetail, setTopicDetail] = useState(null);
  const [topicModalOpen, setTopicModalOpen] = useState(false);
  const [editingTopic, setEditingTopic] = useState(null);
  const [topicFormData, setTopicFormData] = useState({
    topic_no: 1,
    title: '',
    description: '',
    is_free: true,
    access_level: 'free',
    status: 'published',
  });

  // Subtopics
  const [subtopics, setSubtopics] = useState([]);
  const [subtopicModalOpen, setSubtopicModalOpen] = useState(false);
  const [editingSubtopic, setEditingSubtopic] = useState(null);
  const [subtopicFormData, setSubtopicFormData] = useState({
    subtopic_no: 1,
    title: '',
    description: '',
    status: 'published',
  });
  const [selectedExerciseSubtopicId, setSelectedExerciseSubtopicId] = useState('');
  const [selectedQuizSubtopicId, setSelectedQuizSubtopicId] = useState('');
  const [uploadingImageIdx, setUploadingImageIdx] = useState(null);

  // Central Management Tab: 'content' | 'exercises' | 'quizzes' | 'video' | 'resources'
  const [activeTab, setActiveTab] = useState('content');

  // Topic Content Blocks Editor state
  const [introduction, setIntroduction] = useState('');
  const [contentBlocks, setContentBlocks] = useState([]);
  const [insertDropdownOpen, setInsertDropdownOpen] = useState(false);

  // Unified Multi-Question Builder (Serves both MCQ Exercises and Topic Quizzes)
  const [questionBuilderModalOpen, setQuestionBuilderModalOpen] = useState(false);
  const [questionBuilderTarget, setQuestionBuilderTarget] = useState('exercise'); // 'exercise' | 'quiz'
  const [questionBatch, setQuestionBatch] = useState([
    {
      question_text: '',
      option_a: '',
      option_b: '',
      option_c: '',
      option_d: '',
      correct_answer: 'A',
      explanation: '',
      positive_marks: 1,
    },
  ]);

  // Exercises
  const [exercises, setExercises] = useState([]);
  const [exerciseModalOpen, setExerciseModalOpen] = useState(false);
  const [editingExercise, setEditingExercise] = useState(null);
  const [exerciseFormData, setExerciseFormData] = useState({
    question_text: '',
    option_a: '',
    option_b: '',
    option_c: '',
    option_d: '',
    correct_answer: 'A',
    explanation: '',
    positive_marks: 1,
  });

  // Topic Quizzes & Quiz Questions
  const [quizzes, setQuizzes] = useState([]);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizModalOpen, setQuizModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState(null);
  const [quizFormData, setQuizFormData] = useState({ title: '', time_limit_minutes: 15, total_marks: 10, pass_marks: 5, status: 'published' });
  const [isAiModalOpen, setIsAiModalOpen] = useState(false);

  // Topic Resources
  const [resources, setResources] = useState([]);
  const [resourceModalOpen, setResourceModalOpen] = useState(false);
  const [resourceFile, setResourceFile] = useState(null);
  const [resourceFormData, setResourceFormData] = useState({
    resource_type: 'note',
    title: '',
    content: '',
    youtube_url: '',
    status: 'published',
  });

  // Video Section state
  const [videoFormData, setVideoFormData] = useState({
    video_title: '',
    youtube_url: '',
    video_thumbnail: '',
  });

  // Notifications & Loaders
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const chapterScrollRef = useRef(null);

  // 1. Initial Load: Papers
  useEffect(() => {
    const loadInitialPapers = async () => {
      setLoading(true);
      try {
        const res = await getPapers();
        const pList = res.data || [];
        setPapers(pList);
        if (pList.length > 0) {
          setSelectedPaper(pList[0]);
        }
      } catch (err) {
        setError(err.message || 'Failed to load papers');
      } finally {
        setLoading(false);
      }
    };
    loadInitialPapers();
  }, []);

  // 2. Load Chapters when Selected Paper changes
  useEffect(() => {
    if (!selectedPaper?._id) return;
    const loadChaptersList = async () => {
      try {
        const res = await getChapters(selectedPaper._id);
        const cList = res.data || [];
        setChapters(cList);
        if (cList.length > 0) {
          setSelectedChapter(cList[0]);
        } else {
          setSelectedChapter(null);
          setTopics([]);
          setSelectedTopic(null);
        }
      } catch (err) {
        setError(err.message || 'Failed to load chapters');
      }
    };
    loadChaptersList();
  }, [selectedPaper?._id]);

  // 3. Load Topics when Selected Chapter changes
  useEffect(() => {
    if (!selectedChapter?._id) {
      setTopics([]);
      setSelectedTopic(null);
      return;
    }
    const loadTopicsList = async () => {
      try {
        const res = await getTopics(selectedChapter._id);
        const tList = res.data || [];
        setTopics(tList);
        if (tList.length > 0) {
          setSelectedTopic(tList[0]);
        } else {
          setSelectedTopic(null);
          setTopicDetail(null);
        }
      } catch (err) {
        setError(err.message || 'Failed to load topics');
      }
    };
    loadTopicsList();
  }, [selectedChapter?._id]);

  // 4. Load Topic Detail & Related Content when Selected Topic changes
  useEffect(() => {
    if (!selectedTopic?._id) {
      setTopicDetail(null);
      setSubtopics([]);
      setContentBlocks([]);
      setExercises([]);
      setQuizzes([]);
      setResources([]);
      return;
    }
    const loadTopicFullData = async () => {
      try {
        const [tdRes, subRes, exRes, qzRes, resRes] = await Promise.all([
          getTopicById(selectedTopic._id),
          getSubtopics(selectedTopic._id),
          getAdminTopicExercises(selectedTopic._id),
          getQuizzes({ topicId: selectedTopic._id }),
          getResources(selectedTopic._id),
        ]);

        const detail = tdRes.data || selectedTopic;
        setTopicDetail(detail);
        setSubtopics(subRes.data || []);
        setSelectedExerciseSubtopicId('');
        setSelectedQuizSubtopicId('');
        setIntroduction(detail.introduction || detail.description || '');
        setContentBlocks(Array.isArray(detail.content_blocks) ? detail.content_blocks : []);
        setVideoFormData({
          video_title: detail.video_title || '',
          youtube_url: detail.youtube_url || '',
          video_thumbnail: detail.video_thumbnail || '',
        });

        setExercises(exRes.data || []);
        const topicQuizzes = qzRes.data || [];
        setQuizzes(topicQuizzes);
        if (topicQuizzes.length > 0) {
          try {
            const qqRes = await getQuestions(topicQuizzes[0]._id);
            setQuizQuestions(qqRes.data || []);
          } catch {
            setQuizQuestions([]);
          }
        } else {
          setQuizQuestions([]);
        }
        setResources(resRes.data || []);
      } catch (err) {
        // Silently catch
      }
    };
    loadTopicFullData();
  }, [selectedTopic?._id]);

  const showNotification = (msg) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), 3500);
  };

  // ===================== SUBTOPIC ACTIONS =====================
  const openAddSubtopicModal = () => {
    setEditingSubtopic(null);
    setSubtopicFormData({
      subtopic_no: subtopics.length + 1,
      title: '',
      description: '',
      status: 'published',
    });
    setSubtopicModalOpen(true);
  };

  const openEditSubtopicModal = (st) => {
    setEditingSubtopic(st);
    setSubtopicFormData({
      subtopic_no: st.subtopic_no,
      title: st.title,
      description: st.description || '',
      status: st.status || 'published',
    });
    setSubtopicModalOpen(true);
  };

  const handleSaveSubtopic = async (e) => {
    e.preventDefault();
    if (!selectedTopic?._id) return;
    setSaving(true);
    setError('');
    try {
      if (editingSubtopic) {
        const res = await updateSubtopic(editingSubtopic._id, {
          ...subtopicFormData,
          topic_id: selectedTopic._id,
        });
        setSubtopics((prev) => prev.map((s) => (s._id === editingSubtopic._id ? res.data : s)));
        showNotification(`Subtopic ${subtopicFormData.subtopic_no} updated.`);
      } else {
        const res = await createSubtopic({
          ...subtopicFormData,
          topic_id: selectedTopic._id,
        });
        setSubtopics((prev) => [...prev, res.data]);
        showNotification(`Subtopic ${subtopicFormData.subtopic_no} created.`);
      }
      setSubtopicModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save subtopic');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSubtopic = async (st) => {
    if (!window.confirm(`Delete Subtopic ${st.subtopic_no}: "${st.title}"?`)) return;
    setError('');
    try {
      await deleteSubtopic(st._id);
      setSubtopics((prev) => prev.filter((s) => s._id !== st._id));
      if (selectedExerciseSubtopicId === st._id) setSelectedExerciseSubtopicId('');
      if (selectedQuizSubtopicId === st._id) setSelectedQuizSubtopicId('');
      showNotification(`Subtopic "${st.title}" deleted.`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete subtopic');
    }
  };

  const handleUploadBlockImage = async (idx, file) => {
    if (!file) return;
    setUploadingImageIdx(idx);
    setError('');
    try {
      const res = await uploadImageFile(file);
      const uploadedUrl = res.data?.url;
      if (uploadedUrl) {
        handleUpdateBlock(idx, 'image_url', uploadedUrl);
        showNotification('Image uploaded from your computer!');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to upload image');
    } finally {
      setUploadingImageIdx(null);
    }
  };

  // Scroll Chapters Bar
  const scrollChapters = (direction) => {
    if (chapterScrollRef.current) {
      chapterScrollRef.current.scrollBy({ left: direction === 'left' ? -200 : 200, behavior: 'smooth' });
    }
  };

  // ===================== CHAPTER ACTIONS =====================
  const openAddChapterModal = () => {
    setEditingChapter(null);
    setChapterFormData({
      chapter_no: chapters.length + 1,
      title: '',
      description: '',
      status: 'published',
    });
    setChapterModalOpen(true);
  };

  const openEditChapterModal = (ch) => {
    setEditingChapter(ch);
    setChapterFormData({
      chapter_no: ch.chapter_no,
      title: ch.title,
      description: ch.description || '',
      status: ch.status || 'published',
    });
    setChapterModalOpen(true);
  };

  const handleSaveChapter = async (e) => {
    e.preventDefault();
    try {
      if (editingChapter) {
        const res = await updateChapter(editingChapter._id, chapterFormData);
        setChapters((prev) => prev.map((c) => (c._id === editingChapter._id ? res.data : c)));
        if (selectedChapter?._id === editingChapter._id) setSelectedChapter(res.data);
        showNotification('Chapter updated successfully');
      } else {
        const res = await createChapter({ ...chapterFormData, paper_id: selectedPaper._id });
        setChapters((prev) => [...prev, res.data]);
        setSelectedChapter(res.data);
        showNotification('Chapter created successfully');
      }
      setChapterModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to save chapter');
    }
  };

  const handleDeleteChapter = async (ch) => {
    if (!window.confirm(`Delete Chapter ${ch.chapter_no}: "${ch.title}"? This cannot be undone.`)) return;
    try {
      await deleteChapter(ch._id);
      const remaining = chapters.filter((c) => c._id !== ch._id);
      setChapters(remaining);
      setSelectedChapter(remaining.length > 0 ? remaining[0] : null);
      showNotification('Chapter deleted successfully');
    } catch (err) {
      setError(err.message || 'Failed to delete chapter');
    }
  };

  // ===================== TOPIC ACTIONS =====================
  const openAddTopicModal = () => {
    setEditingTopic(null);
    setTopicFormData({
      topic_no: topics.length + 1,
      title: '',
      description: '',
      is_free: true,
      access_level: 'free',
      status: 'published',
    });
    setTopicModalOpen(true);
  };

  const openEditTopicModal = (tp) => {
    setEditingTopic(tp);
    setTopicFormData({
      topic_no: tp.topic_no,
      title: tp.title,
      description: tp.description || '',
      is_free: tp.is_free !== false,
      access_level: tp.access_level || 'free',
      status: tp.status || 'published',
    });
    setTopicModalOpen(true);
  };

  const handleSaveTopic = async (e) => {
    e.preventDefault();
    try {
      if (editingTopic) {
        const res = await updateTopic(editingTopic._id, {
          ...topicFormData,
          chapter_id: selectedChapter._id,
        });
        setTopics((prev) => prev.map((t) => (t._id === editingTopic._id ? res.data : t)));
        if (selectedTopic?._id === editingTopic._id) {
          setSelectedTopic(res.data);
          setTopicDetail(res.data);
        }
        showNotification('Topic updated successfully');
      } else {
        const res = await createTopic({
          ...topicFormData,
          chapter_id: selectedChapter._id,
        });
        setTopics((prev) => [...prev, res.data]);
        setSelectedTopic(res.data);
        showNotification('Topic created successfully');
      }
      setTopicModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to save topic');
    }
  };

  const handleDeleteTopic = async (tp) => {
    if (!window.confirm(`Delete Topic ${tp.topic_no}: "${tp.title}"?`)) return;
    try {
      await deleteTopic(tp._id);
      const remaining = topics.filter((t) => t._id !== tp._id);
      setTopics(remaining);
      setSelectedTopic(remaining.length > 0 ? remaining[0] : null);
      showNotification('Topic deleted successfully');
    } catch (err) {
      setError(err.message || 'Failed to delete topic');
    }
  };

  // ===================== CONTENT BLOCKS ACTIONS =====================
  const handleAddBlock = (type) => {
    // Permitted blocks: paragraph, heading, subheading, image, note
    if (type === 'table') return;
    const newBlock = {
      block_type: type,
      content: '',
      image_url: '',
      image_caption: '',
      order: contentBlocks.length + 1,
    };
    setContentBlocks([...contentBlocks, newBlock]);
  };

  const handleUpdateBlock = (index, field, value) => {
    const updated = [...contentBlocks];
    updated[index][field] = value;
    setContentBlocks(updated);
  };

  const handleMoveBlock = (index, direction) => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= contentBlocks.length) return;
    const updated = [...contentBlocks];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    setContentBlocks(updated);
  };

  const handleRemoveBlock = (index) => {
    setContentBlocks(contentBlocks.filter((_, i) => i !== index));
  };

  const handleSaveTopicContent = async () => {
    if (!selectedTopic?._id) return;
    setSaving(true);
    try {
      const payload = {
        introduction,
        content_blocks: contentBlocks.map((b, idx) => ({ ...b, order: idx + 1 })),
        video_title: videoFormData.video_title,
        youtube_url: videoFormData.youtube_url,
        video_thumbnail: videoFormData.video_thumbnail,
      };
      const res = await updateTopic(selectedTopic._id, payload);
      setTopicDetail(res.data);
      showNotification('Topic educational content saved successfully!');
    } catch (err) {
      setError(err.message || 'Failed to save topic content');
    } finally {
      setSaving(false);
    }
  };

  // ===================== MCQ EXERCISES ACTIONS =====================
  // Open Multi-Question Builder (Serves both exercises & topic quizzes)
  const openAddQuestionsModal = (target = 'exercise') => {
    setQuestionBuilderTarget(target);
    setQuestionBatch([
      {
        question_text: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_answer: 'A',
        explanation: '',
        positive_marks: 1,
      },
    ]);
    setQuestionBuilderModalOpen(true);
  };

  const handleSaveQuestionBatch = async (e) => {
    e.preventDefault();
    if (questionBatch.length === 0) return;

    for (let i = 0; i < questionBatch.length; i++) {
      const q = questionBatch[i];
      if (!q.question_text.trim()) {
        setError(`Question #${i + 1}: Please enter the question text.`);
        return;
      }
      const opts = [
        { option_label: 'A', option_text: q.option_a },
        { option_label: 'B', option_text: q.option_b },
        { option_label: 'C', option_text: q.option_c },
        { option_label: 'D', option_text: q.option_d },
      ].filter((o) => o.option_text && o.option_text.trim());

      if (opts.length < 2) {
        setError(`Question #${i + 1}: At least 2 options are required.`);
        return;
      }
      const labels = opts.map((o) => o.option_label);
      if (!labels.includes(q.correct_answer)) {
        setError(`Question #${i + 1}: Correct answer must match one of the non-empty option labels.`);
        return;
      }
    }

    const formatted = questionBatch.map((item) => ({
      question_text: item.question_text.trim(),
      options: [
        { option_label: 'A', option_text: item.option_a.trim() },
        { option_label: 'B', option_text: item.option_b.trim() },
        { option_label: 'C', option_text: item.option_c?.trim() || '' },
        { option_label: 'D', option_text: item.option_d?.trim() || '' },
      ].filter((o) => o.option_text),
      correct_answer: item.correct_answer,
      explanation: item.explanation?.trim() || '',
      positive_marks: Number(item.positive_marks) || 1,
      ...(selectedExerciseSubtopicId ? { subtopic_id: selectedExerciseSubtopicId } : {}),
    }));

    try {
      if (questionBuilderTarget === 'exercise') {
        const res = await createBulkExercises(selectedTopic._id, formatted);
        setExercises((prev) => [...prev, ...(res.data || [])]);
        showNotification(`Successfully saved ${formatted.length} practice exercise questions.`);
      } else {
        let activeQuiz = quizzes[0];
        if (!activeQuiz) {
          const createRes = await createQuiz({
            title: `${selectedTopic.title} Topic Quiz`,
            quiz_type: 'topic',
            topic_id: selectedTopic._id,
            chapter_id: null,
            time_limit_minutes: 15,
            total_marks: formatted.reduce((sum, q) => sum + q.positive_marks, 0),
            pass_marks: Math.ceil(formatted.length / 2),
            status: 'published',
          });
          activeQuiz = createRes.data;
          setQuizzes([activeQuiz]);
        }

        await createBulkQuestions(activeQuiz._id, formatted);
        const qRes = await getQuestions(activeQuiz._id);
        setQuizQuestions(qRes.data || []);
        const updatedQ = await getQuizzes({ topicId: selectedTopic._id });
        setQuizzes(updatedQ.data || [activeQuiz]);
        showNotification(`Successfully saved ${formatted.length} topic quiz questions.`);
      }
      setQuestionBuilderModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to save questions');
    }
  };

  const handleDeleteQuizQuestion = async (qId) => {
    if (!window.confirm('Delete this formal quiz question?')) return;
    try {
      await deleteQuestion(qId);
      setQuizQuestions((prev) => prev.filter((q) => q._id !== qId));
      if (quizzes[0]?._id) {
        const updatedQ = await getQuizzes({ topicId: selectedTopic._id });
        setQuizzes(updatedQ.data || []);
      }
      showNotification('Quiz question deleted');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to delete quiz question');
    }
  };

  const handleCreateInitialTopicQuiz = async () => {
    try {
      const res = await createQuiz({
        title: `${selectedTopic.title} Topic Quiz`,
        quiz_type: 'topic',
        topic_id: selectedTopic._id,
        chapter_id: null,
        time_limit_minutes: 15,
        total_marks: 10,
        pass_marks: 5,
        status: 'published',
      });
      setQuizzes([res.data]);
      showNotification('Topic Quiz created successfully. Now click "Add Questions" to add questions.');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create topic quiz');
    }
  };

  const openEditQuizModal = (quiz) => {
    setEditingQuiz(quiz);
    setQuizFormData({
      title: (quiz.title || `${selectedTopic?.title || 'Topic'} Topic Quiz`).replace(/Mastery Quiz/gi, 'Topic Quiz'),
      time_limit_minutes: quiz.time_limit_minutes || 15,
      total_marks: quiz.total_marks || 10,
      pass_marks: quiz.pass_marks || 5,
      status: quiz.status || 'published',
    });
    setQuizModalOpen(true);
  };

  const handleToggleQuizPublish = async (quiz) => {
    try {
      const newStatus = quiz.status === 'published' ? 'draft' : 'published';
      await updateQuiz(quiz._id, { status: newStatus });
      setQuizzes((prev) => prev.map((q) => (q._id === quiz._id ? { ...q, status: newStatus } : q)));
      showNotification(`Topic quiz status updated to ${newStatus}.`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update quiz status');
    }
  };

  const openEditExerciseModal = (ex) => {
    setEditingExercise(ex);
    const opts = ex.options || [];
    setExerciseFormData({
      question_text: ex.question_text,
      option_a: opts.find((o) => o.option_label === 'A')?.option_text || '',
      option_b: opts.find((o) => o.option_label === 'B')?.option_text || '',
      option_c: opts.find((o) => o.option_label === 'C')?.option_text || '',
      option_d: opts.find((o) => o.option_label === 'D')?.option_text || '',
      correct_answer: ex.correct_answer || 'A',
      explanation: ex.explanation || '',
      positive_marks: ex.positive_marks || 1,
    });
    setExerciseModalOpen(true);
  };

  const handleSaveExercise = async (e) => {
    e.preventDefault();
    try {
      const options = [
        { option_label: 'A', option_text: exerciseFormData.option_a },
        { option_label: 'B', option_text: exerciseFormData.option_b },
        { option_label: 'C', option_text: exerciseFormData.option_c },
        { option_label: 'D', option_text: exerciseFormData.option_d },
      ].filter((o) => o.option_text.trim());

      const payload = {
        topic_id: selectedTopic._id,
        question_text: exerciseFormData.question_text,
        options,
        correct_answer: exerciseFormData.correct_answer,
        explanation: exerciseFormData.explanation,
        positive_marks: exerciseFormData.positive_marks,
      };

      if (editingExercise) {
        const res = await updateExercise(editingExercise._id, payload);
        setExercises((prev) => prev.map((ex) => (ex._id === editingExercise._id ? res.data : ex)));
        showNotification('Exercise question updated successfully');
      } else {
        const res = await createExercise(payload);
        setExercises((prev) => [...prev, res.data]);
        showNotification('Exercise question added successfully');
      }
      setExerciseModalOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to save exercise question');
    }
  };

  const handleDeleteExercise = async (exId) => {
    if (!window.confirm('Delete this practice exercise question?')) return;
    try {
      await deleteExercise(exId);
      setExercises((prev) => prev.filter((e) => e._id !== exId));
      showNotification('Exercise question deleted');
    } catch (err) {
      setError(err.message || 'Failed to delete exercise');
    }
  };

  // ===================== RESOURCE UPLOAD ACTIONS =====================
  const handleSaveResource = async (e) => {
    e.preventDefault();
    try {
      const formData = new FormData();
      formData.append('topic_id', selectedTopic._id);
      formData.append('resource_type', resourceFormData.resource_type);
      formData.append('title', resourceFormData.title);
      formData.append('content', resourceFormData.content);
      if (resourceFormData.youtube_url) {
        formData.append('youtube_url', resourceFormData.youtube_url);
      }
      if (resourceFile) {
        formData.append('file', resourceFile);
      }

      const res = await createResource(formData);
      setResources((prev) => [res.data, ...prev]);
      showNotification('Learning resource uploaded successfully');
      setResourceModalOpen(false);
      setResourceFile(null);
      setResourceFormData({ resource_type: 'note', title: '', content: '', youtube_url: '', status: 'published' });
    } catch (err) {
      setError(err.message || 'Failed to upload resource');
    }
  };

  const handleDeleteResource = async (rId) => {
    if (!window.confirm('Delete this learning resource?')) return;
    try {
      await deleteResource(rId);
      setResources((prev) => prev.filter((r) => r._id !== rId));
      showNotification('Resource removed');
    } catch (err) {
      setError(err.message || 'Failed to delete resource');
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. FIXED TWO-PAPER SELECTOR BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs">
        <div>
          <h2 className="text-lg font-extrabold text-[#134E4A] font-['Poppins']">
            Workspace
          </h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Curriculum hierarchy, educational content, exercises, and assessments.
          </p>
        </div>

        {/* Strictly Two Papers Selector */}
        <div className="inline-flex rounded-xl p-1 bg-[#EAF3ED] border border-[#B8D8CF]">
          {papers.slice(0, 2).map((paper, idx) => {
            const isSelected = selectedPaper?._id === paper._id;
            return (
              <button
                key={paper._id}
                onClick={() => setSelectedPaper(paper)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-2 ${
                  isSelected
                    ? 'bg-[#0F766E] text-white shadow-xs'
                    : 'text-[#475569] hover:text-[#0F766E] hover:bg-white/60'
                }`}
              >
                <span className="w-4 h-4 rounded-full bg-white/20 text-center text-[10px] flex items-center justify-center font-extrabold">
                  {idx + 1}
                </span>
                <span>{paper.title.includes('1st') ? 'Biology 1st Paper' : 'Biology 2nd Paper'}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Global Notifications / Error Alerts */}
      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => setError('')} className="p-1 text-slate-400 hover:text-slate-600">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 2. DYNAMIC HORIZONTAL CHAPTER NAVIGATION BAR FOR SELECTED PAPER */}
      <div className="rounded-2xl bg-[#134E4A] p-2 sm:p-3 text-white shadow-md border border-[#0F766E]">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => scrollChapters('left')}
            className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div
            ref={chapterScrollRef}
            className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1 px-1 flex-1"
            style={{ scrollbarWidth: 'none' }}
          >
            {chapters.map((ch) => {
              const isActive = selectedChapter?._id === ch._id;
              return (
                <div key={ch._id} className="flex items-center shrink-0">
                  <button
                    onClick={() => setSelectedChapter(ch)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                      isActive
                        ? 'bg-[#0F766E] text-white border border-[#14B8A6]/40 shadow-xs'
                        : 'text-white/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    <span>Ch {ch.chapter_no}</span>
                    <span className="truncate max-w-[120px] font-normal opacity-90">: {ch.title}</span>
                  </button>

                  {isActive && (
                    <div className="flex items-center ml-1 bg-black/20 rounded-md p-0.5">
                      <button
                        onClick={() => openEditChapterModal(ch)}
                        className="p-1 hover:text-[#14B8A6] transition"
                        title="Edit Chapter"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDeleteChapter(ch)}
                        className="p-1 hover:text-rose-400 transition"
                        title="Delete Chapter"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Add Chapter Button Right on the Chapter Bar */}
            <button
              onClick={openAddChapterModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#14B8A6]/20 text-[#14B8A6] hover:bg-[#14B8A6] hover:text-white border border-[#14B8A6]/40 transition shrink-0 cursor-pointer ml-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Chapter</span>
            </button>
          </div>

          <button
            onClick={() => scrollChapters('right')}
            className="p-1.5 text-white/70 hover:text-white rounded-lg hover:bg-white/10 shrink-0"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 3. WORKSPACE: LEFT TOPIC SIDEBAR + CENTRAL CONTENT EDITOR */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Topic Sidebar (4 Cols) */}
        <div className="lg:col-span-4 rounded-2xl bg-[#F5F8F4] border border-[#B8D8CF] shadow-xs overflow-hidden flex flex-col">
          <div className="p-4 border-b border-[#DCEAE3] bg-white flex items-center justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase text-[#0F766E] tracking-wider">
                {selectedPaper?.title || 'Selected Paper'}
              </span>
              <h3 className="text-sm font-bold text-[#134E4A] line-clamp-1">
                {selectedChapter ? `Ch ${selectedChapter.chapter_no}: ${selectedChapter.title}` : 'Select Chapter'}
              </h3>
            </div>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-[#EAF3ED] text-[#0F766E]">
              {topics.length} Topics
            </span>
          </div>

          {/* Topic List */}
          <div className="p-2 space-y-1.5 max-h-[500px] overflow-y-auto">
            {topics.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <BookOpen className="w-8 h-8 text-[#8BBDB0] mx-auto" />
                <p className="text-xs text-[#475569] font-medium">No topics added yet for this chapter.</p>
              </div>
            ) : (
              topics.map((tp) => {
                const isActive = selectedTopic?._id === tp._id;
                return (
                  <div
                    key={tp._id}
                    onClick={() => setSelectedTopic(tp)}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition cursor-pointer group ${
                      isActive
                        ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-xs'
                        : 'bg-white border-[#B8D8CF] hover:bg-[#EAF3ED] text-[#1E293B]'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate min-w-0 pr-1">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                          isActive ? 'bg-white/20 text-white' : 'bg-[#0F766E]/10 text-[#0F766E]'
                        }`}
                      >
                        {tp.topic_no}
                      </span>
                      <span className="truncate text-xs font-semibold">{tp.title}</span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openEditTopicModal(tp);
                        }}
                        className={`p-1 rounded hover:bg-black/10 transition ${
                          isActive ? 'text-white' : 'text-[#475569]'
                        }`}
                        title="Edit Topic Details"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteTopic(tp);
                        }}
                        className={`p-1 rounded hover:bg-black/10 transition ${
                          isActive ? 'text-white hover:text-rose-200' : 'text-[#475569] hover:text-rose-600'
                        }`}
                        title="Delete Topic"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}

            {/* Add Topic Button Below Existing Topics */}
            {selectedChapter && (
              <button
                onClick={openAddTopicModal}
                className="w-full mt-2 py-2.5 px-3 rounded-xl border-2 border-dashed border-[#8BBDB0] hover:border-[#0F766E] bg-white/70 hover:bg-white text-xs font-bold text-[#0F766E] flex items-center justify-center gap-2 transition cursor-pointer shadow-2xs"
              >
                <PlusCircle className="w-4 h-4" />
                <span>Add Topic to Chapter {selectedChapter.chapter_no}</span>
              </button>
            )}
          </div>

          {/* Subtopics under Selected Topic */}
          {selectedTopic && (
            <div className="border-t border-[#B8D8CF] bg-white/60 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#134E4A]">
                  Subtopics ({subtopics.length})
                </span>
                <button
                  type="button"
                  onClick={openAddSubtopicModal}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Subtopic</span>
                </button>
              </div>

              {subtopics.length === 0 ? (
                <p className="text-[11px] text-slate-500 italic py-1">
                  No subtopics yet for Topic {selectedTopic.topic_no}.
                </p>
              ) : (
                <div className="space-y-1 max-h-48 overflow-y-auto">
                  {subtopics.map((st) => (
                    <div
                      key={st._id}
                      className="px-2.5 py-1.5 rounded-lg border border-[#DCEAE3] bg-white flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="truncate flex items-center gap-1.5 min-w-0">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#EAF3ED] text-[#0F766E]">
                          {st.subtopic_no}
                        </span>
                        <span className="truncate font-medium text-[#1E293B]">{st.title}</span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditSubtopicModal(st)}
                          className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-[#0F766E]"
                          title="Edit Subtopic"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSubtopic(st)}
                          className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-rose-600"
                          title="Delete Subtopic"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Central Content Editor & Assessment Studio (8 Cols) */}
        <div className="lg:col-span-8 rounded-2xl bg-white border border-[#B8D8CF] shadow-xs p-5 sm:p-6 space-y-6">
          {!selectedTopic ? (
            <div className="p-16 text-center space-y-3">
              <Layers className="w-12 h-12 text-[#8BBDB0] mx-auto" />
              <h3 className="text-base font-bold text-[#134E4A]">Select or Create a Topic</h3>
              <p className="text-xs text-[#475569] max-w-sm mx-auto">
                Select a topic from the left sidebar to manage its educational explanation, embedded diagrams, practice exercises, formal quiz, and video lesson.
              </p>
            </div>
          ) : (
            <>
              {/* Topic Header & Management Tabs */}
              <div className="border-b border-[#DCEAE3] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-[10px] font-bold uppercase text-[#0F766E] tracking-wider">
                    <span>Topic {selectedTopic.topic_no}</span>
                    <span>•</span>
                    <span className={selectedTopic.is_free ? 'text-emerald-700' : selectedTopic.access_level === 'student' ? 'text-blue-700' : 'text-amber-700'}>
                      {selectedTopic.is_free ? 'Free / Public' : selectedTopic.access_level === 'student' ? 'Registered Students' : 'Premium Exclusive'}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-[#134E4A] font-['Poppins']">
                    {selectedTopic.title}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveTopicContent}
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-md cursor-pointer disabled:opacity-50"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save All Changes'}</span>
                  </button>
                </div>
              </div>

              {/* Sub Navigation Studio Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 border-b border-[#EAF3ED]">
                {[
                  { id: 'content', label: 'Educational Content', icon: FileText },
                  { id: 'exercises', label: `MCQ Exercises (${exercises.length})`, icon: HelpCircle },
                  { id: 'quizzes', label: `Topic Quiz (${quizzes.length})`, icon: ClipboardList },
                  { id: 'video', label: 'YouTube Video', icon: VideoIcon },
                  { id: 'resources', label: `Attachments (${resources.length})`, icon: FolderOpen },
                ].map((t) => {
                  const Icon = t.icon;
                  const isCurrent = activeTab === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setActiveTab(t.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                        isCurrent
                          ? 'bg-[#0F766E] text-white shadow-xs'
                          : 'text-[#475569] hover:bg-[#EAF3ED] hover:text-[#0F766E]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* TAB 1: EDUCATIONAL CONTENT & BLOCK-BASED EXPLANATION */}
              {activeTab === 'content' && (
                <div className="space-y-6">
                  {/* Topic Introduction */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-[#134E4A]">
                      Topic Introduction / Abstract
                    </label>
                    <textarea
                      rows={3}
                      value={introduction}
                      onChange={(e) => setIntroduction(e.target.value)}
                      placeholder="Brief conceptual overview of this biology topic..."
                      className="w-full p-3 rounded-xl border border-[#B8D8CF] text-xs leading-relaxed focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E] bg-[#F5F8F4]"
                    />
                  </div>

                  {/* Block Editor: Insert Paragraph, Headings, and Images between paragraphs! */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-[#134E4A]">
                        Detailed Educational Explanation (Ordered Content Blocks)
                      </label>
                      <span className="text-[11px] text-[#475569]">
                        {contentBlocks.length} content blocks
                      </span>
                    </div>

                    <div className="space-y-3">
                      {contentBlocks.map((block, idx) => (
                        <div
                          key={idx}
                          className="p-3.5 rounded-xl border border-[#B8D8CF] bg-[#F5F8F4] space-y-2.5 relative group"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#EAF3ED] text-[#0F766E]">
                              Block #{idx + 1}: {block.block_type}
                            </span>
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleMoveBlock(idx, 'up')}
                                disabled={idx === 0}
                                className="p-1 hover:text-[#0F766E] disabled:opacity-20 cursor-pointer"
                                title="Move Up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleMoveBlock(idx, 'down')}
                                disabled={idx === contentBlocks.length - 1}
                                className="p-1 hover:text-[#0F766E] disabled:opacity-20 cursor-pointer"
                                title="Move Down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleRemoveBlock(idx)}
                                className="p-1 text-rose-500 hover:text-rose-700 cursor-pointer"
                                title="Remove Block"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Block input depending on type */}
                          {block.block_type === 'heading' || block.block_type === 'subheading' ? (
                            <input
                              type="text"
                              value={block.content || ''}
                              onChange={(e) => handleUpdateBlock(idx, 'content', e.target.value)}
                              placeholder={`Enter ${block.block_type} title...`}
                              className="w-full p-2.5 text-xs font-bold rounded-lg border border-[#B8D8CF] bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                            />
                          ) : block.block_type === 'paragraph' ? (
                            <textarea
                              rows={3}
                              value={block.content || ''}
                              onChange={(e) => handleUpdateBlock(idx, 'content', e.target.value)}
                              placeholder="Write explanation paragraph..."
                              className="w-full p-2.5 text-xs leading-relaxed rounded-lg border border-[#B8D8CF] bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                            />
                          ) : block.block_type === 'note' ? (
                            <textarea
                              rows={2}
                              value={block.content || ''}
                              onChange={(e) => handleUpdateBlock(idx, 'content', e.target.value)}
                              placeholder="Scientific insight or exam callout..."
                              className="w-full p-2.5 text-xs rounded-lg border border-[#0F766E]/40 bg-[#EAF3ED] text-[#134E4A] font-medium focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                            />
                          ) : block.block_type === 'image' ? (
                            <div className="space-y-2 bg-white p-3 rounded-lg border border-[#B8D8CF]">
                              <div className="flex flex-col sm:flex-row gap-2">
                                <input
                                  type="text"
                                  value={block.image_url || ''}
                                  onChange={(e) => handleUpdateBlock(idx, 'image_url', e.target.value)}
                                  placeholder="Image URL (https://...) or upload from PC →"
                                  className="flex-1 p-2 text-xs rounded border border-[#B8D8CF] focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                                />
                                <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-[#0F766E] bg-[#EAF3ED] text-[#0F766E] hover:bg-[#DCEAE3] text-xs font-bold cursor-pointer shrink-0 transition">
                                  <UploadCloud className="w-3.5 h-3.5" />
                                  <span>{uploadingImageIdx === idx ? 'Uploading...' : 'Upload from PC'}</span>
                                  <input
                                    type="file"
                                    accept=".jpg,.jpeg,.png"
                                    className="hidden"
                                    disabled={uploadingImageIdx === idx}
                                    onChange={(e) => {
                                      const f = e.target.files?.[0];
                                      if (f) handleUploadBlockImage(idx, f);
                                      e.target.value = '';
                                    }}
                                  />
                                </label>
                              </div>
                              <input
                                type="text"
                                value={block.image_caption || ''}
                                onChange={(e) => handleUpdateBlock(idx, 'image_caption', e.target.value)}
                                placeholder="Diagram caption (e.g. Figure 1.1: Architecture of Plant Cell Wall)"
                                className="w-full p-2 text-xs rounded border border-[#B8D8CF] focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                              />
                              {block.image_url && (
                                <img
                                  src={resolveFileUrl(block.image_url)}
                                  alt="Preview"
                                  className="max-h-36 rounded border border-slate-200 object-contain mx-auto"
                                  onError={(e) => {
                                    e.target.style.display = 'none';
                                  }}
                                />
                              )}
                            </div>
                          ) : block.block_type === 'table' ? (
                            <div className="p-3 bg-slate-100 rounded-lg border border-slate-300 text-xs text-slate-600">
                              <span className="font-semibold text-slate-700">Legacy Table Block: </span>
                              <span>{block.content || 'Table format is deprecated. You may safely delete this block.'}</span>
                            </div>
                          ) : (
                            <textarea
                              rows={2}
                              value={block.content || ''}
                              onChange={(e) => handleUpdateBlock(idx, 'content', e.target.value)}
                              placeholder="Block content..."
                              className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF] bg-white"
                            />
                          )}
                        </div>
                      ))}
                    </div>

                    {/* Insert Block Dropdown */}
                    <div className="relative inline-block text-left pt-2">
                      <button
                        type="button"
                        onClick={() => setInsertDropdownOpen((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
                      >
                        <span>Insert Block</span>
                        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${insertDropdownOpen ? 'rotate-180' : ''}`} />
                      </button>

                      {insertDropdownOpen && (
                        <div className="absolute left-0 mt-2 w-52 rounded-xl bg-white border border-[#B8D8CF] shadow-xl py-1.5 z-30 animate-in fade-in zoom-in-95 duration-100">
                          <button
                            type="button"
                            onClick={() => {
                              handleAddBlock('paragraph');
                              setInsertDropdownOpen(false);
                            }}
                            className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#134E4A] hover:bg-[#EAF3ED] hover:text-[#0F766E] transition flex items-center gap-2 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#0F766E]" />
                            <span>Paragraph</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              handleAddBlock('heading');
                              setInsertDropdownOpen(false);
                            }}
                            className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#134E4A] hover:bg-[#EAF3ED] hover:text-[#0F766E] transition flex items-center gap-2 cursor-pointer"
                          >
                            <span className="font-bold text-[#0F766E] text-xs">H2</span>
                            <span>Heading</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              handleAddBlock('subheading');
                              setInsertDropdownOpen(false);
                            }}
                            className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#134E4A] hover:bg-[#EAF3ED] hover:text-[#0F766E] transition flex items-center gap-2 cursor-pointer"
                          >
                            <span className="font-bold text-[#0F766E] text-xs">H3</span>
                            <span>Subheading</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              handleAddBlock('image');
                              setInsertDropdownOpen(false);
                            }}
                            className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#134E4A] hover:bg-[#EAF3ED] hover:text-[#0F766E] transition flex items-center gap-2 cursor-pointer"
                          >
                            <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                            <span>Diagram / Image</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              handleAddBlock('note');
                              setInsertDropdownOpen(false);
                            }}
                            className="w-full text-left px-3.5 py-2 text-xs font-medium text-[#134E4A] hover:bg-[#EAF3ED] hover:text-[#0F766E] transition flex items-center gap-2 cursor-pointer"
                          >
                            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                            <span>Callout Note</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: MCQ EXERCISE MANAGEMENT */}
              {activeTab === 'exercises' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="text-sm font-bold text-[#134E4A]">MCQ Practice Exercises</h4>
                      <p className="text-xs text-[#475569]">
                        Topic MCQs include all subtopic MCQs under this topic. Select a subtopic to scope new MCQs to it.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {subtopics.length > 0 && (
                        <select
                          value={selectedExerciseSubtopicId}
                          onChange={(e) => setSelectedExerciseSubtopicId(e.target.value)}
                          className="px-2.5 py-1.5 text-xs rounded-lg border border-[#B8D8CF] bg-white text-[#134E4A] font-medium"
                        >
                          <option value="">Topic-Level (All)</option>
                          {subtopics.map((st) => (
                            <option key={st._id} value={st._id}>
                              Subtopic {st.subtopic_no}: {st.title}
                            </option>
                          ))}
                        </select>
                      )}
                      <button
                        onClick={() => openAddQuestionsModal('exercise')}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Questions</span>
                      </button>
                    </div>
                  </div>

                  {exercises.length === 0 ? (
                    <div className="p-8 text-center rounded-xl border border-dashed border-[#8BBDB0] bg-[#F5F8F4] space-y-2">
                      <HelpCircle className="w-8 h-8 text-[#8BBDB0] mx-auto" />
                      <p className="text-xs text-[#475569]">No practice exercises created for this topic yet.</p>
                      <button
                        onClick={() => openAddQuestionsModal('exercise')}
                        className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition cursor-pointer"
                      >
                        Add First Question
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {exercises.map((ex, i) => (
                        <div
                          key={ex._id}
                          className="p-4 rounded-xl border border-[#B8D8CF] bg-[#F5F8F4] space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-start gap-2">
                              <span className="w-5 h-5 rounded-full bg-[#0F766E] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                {i + 1}
                              </span>
                              <div>
                                <h5 className="text-xs font-bold text-[#134E4A]">{ex.question_text}</h5>
                                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md mt-1 inline-block">
                                  Correct Answer: Option {ex.correct_answer}
                                </span>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => openEditExerciseModal(ex)}
                                className="p-1.5 rounded hover:bg-white text-slate-600 hover:text-[#0F766E] cursor-pointer"
                                title="Edit Question"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteExercise(ex._id)}
                                className="p-1.5 rounded hover:bg-white text-slate-600 hover:text-rose-600 cursor-pointer"
                                title="Delete Question"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[11px] text-[#475569] pt-1">
                            {(ex.options || []).map((o) => (
                              <div
                                key={o.option_label}
                                className={`p-1.5 rounded border ${
                                  o.option_label === ex.correct_answer
                                    ? 'bg-emerald-50 border-emerald-300 font-semibold text-emerald-900'
                                    : 'bg-white border-[#EAF3ED]'
                                }`}
                              >
                                <strong>{o.option_label}:</strong> {o.option_text}
                              </div>
                            ))}
                          </div>

                          {ex.explanation && (
                            <p className="text-[11px] text-[#475569] bg-white p-2 rounded border border-[#EAF3ED]">
                              <span className="font-semibold text-[#134E4A]">Explanation: </span>
                              {ex.explanation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: TOPIC QUIZ MANAGEMENT */}
              {activeTab === 'quizzes' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#134E4A]">Topic Quiz</h4>
                      <p className="text-xs text-[#475569]">
                        Graded timed assessment for this topic (automatically includes questions from its subtopics).{' '}
                        <Link to="/admin/quizzes" className="text-[#0F766E] font-semibold underline hover:text-[#134E4A]">
                          Manage Subtopic &amp; Chapter Quizzes →
                        </Link>
                      </p>
                    </div>

                    {quizzes.length === 0 && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleCreateInitialTopicQuiz}
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Create Topic Quiz</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {quizzes.length === 0 ? (
                    <div className="p-8 text-center rounded-xl border border-dashed border-[#8BBDB0] bg-[#F5F8F4] space-y-3">
                      <ClipboardList className="w-8 h-8 text-[#8BBDB0] mx-auto" />
                      <h5 className="text-xs font-bold text-[#134E4A]">No quiz linked to this topic yet.</h5>
                      <p className="text-xs text-[#475569] max-w-sm mx-auto">
                        Create a topic quiz to test students with timed questions and server-side grading.
                      </p>
                      <button
                        onClick={handleCreateInitialTopicQuiz}
                        className="px-4 py-2 rounded-lg text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition cursor-pointer"
                      >
                        Create Topic Quiz Now
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Canonical Quiz Details Banner */}
                      <div className="p-4 rounded-xl border border-[#B8D8CF] bg-[#F5F8F4] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h5 className="text-sm font-bold text-[#134E4A]">
                              {(quizzes[0].title || `${selectedTopic?.title || 'Topic'} Topic Quiz`).replace(/Mastery Quiz/gi, 'Topic Quiz')}
                            </h5>
                            <button
                              type="button"
                              onClick={() => handleToggleQuizPublish(quizzes[0])}
                              className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full transition cursor-pointer border ${
                                quizzes[0].status === 'published'
                                  ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                                  : 'bg-slate-200 text-slate-700 border-slate-300 hover:bg-slate-300'
                              }`}
                              title="Click to toggle publish status"
                            >
                              {quizzes[0].status}
                            </button>
                          </div>
                          <div className="flex items-center gap-3 text-xs text-[#475569] mt-1">
                            <span>Duration: {quizzes[0].time_limit_minutes || 15} min</span>
                            <span>•</span>
                            <span>Total Marks: {quizzes[0].total_marks || 0}</span>
                            <span>•</span>
                            <span>{quizQuestions.length} Questions</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setIsAiModalOpen(true)}
                            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:opacity-95 transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Generate with AI</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditQuizModal(quizzes[0])}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#B8D8CF] text-[#134E4A] hover:bg-white transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                            <span>Edit Settings</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => openAddQuestionsModal('quiz')}
                            className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition flex items-center gap-1.5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add Questions</span>
                          </button>
                        </div>
                      </div>

                      {/* Quiz Questions List */}
                      {quizQuestions.length === 0 ? (
                        <div className="p-8 text-center rounded-xl border border-dashed border-[#8BBDB0] bg-white space-y-2">
                          <p className="text-xs text-[#475569]">
                            This quiz has no questions yet. Click <strong>Add Questions</strong> to add questions.
                          </p>
                          <button
                            onClick={() => openAddQuestionsModal('quiz')}
                            className="px-4 py-2 rounded-lg text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition cursor-pointer"
                          >
                            Add Questions Now
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {quizQuestions.map((q, i) => (
                            <div
                              key={q._id}
                              className="p-4 rounded-xl border border-[#B8D8CF] bg-[#F5F8F4] space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2">
                                  <span className="w-5 h-5 rounded-full bg-[#0F766E] text-white text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                    {i + 1}
                                  </span>
                                  <div>
                                    <h5 className="text-xs font-bold text-[#134E4A]">{q.question_text}</h5>
                                    <div className="flex items-center gap-2 mt-1">
                                      <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                                        Correct Answer: Option {q.correct_answer}
                                      </span>
                                      <span className="text-[11px] text-[#475569]">
                                        Marks: +{q.positive_marks}
                                      </span>
                                    </div>
                                  </div>
                                </div>

                                <button
                                  onClick={() => handleDeleteQuizQuestion(q._id)}
                                  className="p-1.5 rounded hover:bg-white text-slate-600 hover:text-rose-600 cursor-pointer"
                                  title="Delete question"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <div className="grid grid-cols-2 gap-2 text-[11px] text-[#475569] pt-1">
                                {(q.options || []).map((o) => (
                                  <div
                                    key={o.option_label}
                                    className={`p-1.5 rounded border ${
                                      o.option_label === q.correct_answer
                                        ? 'bg-emerald-50 border-emerald-300 font-semibold text-emerald-900'
                                        : 'bg-white border-[#EAF3ED]'
                                    }`}
                                  >
                                    <strong>{o.option_label}:</strong> {o.option_text}
                                  </div>
                                ))}
                              </div>

                              {q.explanation && (
                                <p className="text-[11px] text-[#475569] bg-white p-2 rounded border border-[#EAF3ED]">
                                  <span className="font-semibold text-[#134E4A]">Explanation: </span>
                                  {q.explanation}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: YOUTUBE VIDEO SECTION */}
              {activeTab === 'video' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-[#134E4A]">Topic YouTube Video Lesson</h4>
                    <p className="text-xs text-[#475569]">
                      Shown at the bottom of the topic learning page with thumbnail and video player.
                    </p>
                  </div>

                  <div className="p-4 rounded-xl border border-[#B8D8CF] bg-[#F5F8F4] space-y-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1 text-[#475569]">Video Title</label>
                      <input
                        type="text"
                        value={videoFormData.video_title}
                        onChange={(e) => setVideoFormData({ ...videoFormData, video_title: e.target.value })}
                        placeholder="e.g. Fluid Mosaic Model & Membrane Structure Explained"
                        className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF] bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1 text-[#475569]">YouTube Video URL</label>
                      <input
                        type="text"
                        value={videoFormData.youtube_url}
                        onChange={(e) => setVideoFormData({ ...videoFormData, youtube_url: e.target.value })}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF] bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold mb-1 text-[#475569]">Custom Thumbnail URL (Optional)</label>
                      <input
                        type="text"
                        value={videoFormData.video_thumbnail}
                        onChange={(e) => setVideoFormData({ ...videoFormData, video_thumbnail: e.target.value })}
                        placeholder="Leave blank to automatically extract high-res YouTube thumbnail"
                        className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF] bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleSaveTopicContent}
                      disabled={saving}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
                    >
                      {saving ? 'Updating...' : 'Save Video Settings'}
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 5: ATTACHMENTS & LEARNING RESOURCES */}
              {activeTab === 'resources' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#134E4A]">Topic Attachments (PDF, Word, Diagrams)</h4>
                      <p className="text-xs text-[#475569]">
                        Learning files accessible from the sidebar and resource drawer.
                      </p>
                    </div>

                    <button
                      onClick={() => setResourceModalOpen(true)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-[#0F766E] text-white hover:bg-[#134E4A] transition shadow-xs cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Upload Resource</span>
                    </button>
                  </div>

                  {resources.length === 0 ? (
                    <div className="p-8 text-center rounded-xl border border-dashed border-[#8BBDB0] bg-[#F5F8F4] space-y-2">
                      <FolderOpen className="w-8 h-8 text-[#8BBDB0] mx-auto" />
                      <p className="text-xs text-[#475569]">No attached files for this topic yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {resources.map((res) => (
                        <div
                          key={res._id}
                          className="p-3.5 rounded-xl border border-[#B8D8CF] bg-[#F5F8F4] flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3">
                            <span className="w-8 h-8 rounded-lg bg-[#EAF3ED] text-[#0F766E] flex items-center justify-center shrink-0">
                              {res.resource_type === 'diagram' ? (
                                <ImageIcon className="w-4 h-4" />
                              ) : res.resource_type === 'youtube' ? (
                                <VideoIcon className="w-4 h-4" />
                              ) : (
                                <FileText className="w-4 h-4" />
                              )}
                            </span>
                            <div>
                              <h5 className="text-xs font-bold text-[#134E4A]">{res.title}</h5>
                              <span className="text-[10px] text-[#475569] capitalize">
                                {res.resource_type} • {res.file_name || 'Attached Link'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            {res.file_url && (
                              <a
                                href={resolveFileUrl(res.file_url)}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 rounded hover:bg-white text-[#0F766E]"
                                title="Open / Preview"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </a>
                            )}
                            <button
                              onClick={() => handleDeleteResource(res._id)}
                              className="p-1.5 rounded hover:bg-white text-rose-600"
                              title="Delete Resource"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* MODAL: ADD / EDIT CHAPTER */}
      {chapterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#B8D8CF] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-base text-[#134E4A]">
                {editingChapter ? 'Edit Chapter' : `Add Chapter to ${selectedPaper?.title}`}
              </h4>
              <button onClick={() => setChapterModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveChapter} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Chapter Number *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={chapterFormData.chapter_no}
                  onChange={(e) => setChapterFormData({ ...chapterFormData, chapter_no: Number(e.target.value) })}
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Chapter Title *</label>
                <input
                  type="text"
                  required
                  value={chapterFormData.title}
                  onChange={(e) => setChapterFormData({ ...chapterFormData, title: e.target.value })}
                  placeholder="e.g. Cell and Its Structure (কোষ ও এর গঠন)"
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description (Optional)</label>
                <textarea
                  rows={2}
                  value={chapterFormData.description}
                  onChange={(e) => setChapterFormData({ ...chapterFormData, description: e.target.value })}
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setChapterModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A]"
                >
                  Save Chapter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT SUBTOPIC */}
      {subtopicModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#B8D8CF] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-base text-[#134E4A]">
                {editingSubtopic ? 'Edit Subtopic' : `Add Subtopic to Topic ${selectedTopic?.topic_no}`}
              </h4>
              <button onClick={() => setSubtopicModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSubtopic} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Subtopic Number *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={subtopicFormData.subtopic_no}
                  onChange={(e) => setSubtopicFormData({ ...subtopicFormData, subtopic_no: Number(e.target.value) })}
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Subtopic Title *</label>
                <input
                  type="text"
                  required
                  value={subtopicFormData.title}
                  onChange={(e) => setSubtopicFormData({ ...subtopicFormData, title: e.target.value })}
                  placeholder="e.g. The Plant Cell Wall"
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={2}
                  value={subtopicFormData.description}
                  onChange={(e) => setSubtopicFormData({ ...subtopicFormData, description: e.target.value })}
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Status</label>
                <select
                  value={subtopicFormData.status}
                  onChange={(e) => setSubtopicFormData({ ...subtopicFormData, status: e.target.value })}
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubtopicModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Subtopic'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT TOPIC */}
      {topicModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#B8D8CF] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-base text-[#134E4A]">
                {editingTopic ? 'Edit Topic' : `Add Topic to Chapter ${selectedChapter?.chapter_no}`}
              </h4>
              <button onClick={() => setTopicModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTopic} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Topic Number *</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={topicFormData.topic_no}
                  onChange={(e) => setTopicFormData({ ...topicFormData, topic_no: Number(e.target.value) })}
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Topic Title *</label>
                <input
                  type="text"
                  required
                  value={topicFormData.title}
                  onChange={(e) => setTopicFormData({ ...topicFormData, title: e.target.value })}
                  placeholder="e.g. Cell Wall & Plasma Membrane"
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description / Objective</label>
                <textarea
                  rows={2}
                  value={topicFormData.description}
                  onChange={(e) => setTopicFormData({ ...topicFormData, description: e.target.value })}
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Access Level</label>
                  <select
                    value={topicFormData.access_level}
                    onChange={(e) =>
                      setTopicFormData({
                        ...topicFormData,
                        access_level: e.target.value,
                        is_free: e.target.value === 'free',
                      })
                    }
                    className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                  >
                    <option value="free">Free / Public (Open to Guests)</option>
                    <option value="student">Registered Students (Free Login Required)</option>
                    <option value="premium">Premium Pro (Subscription Required)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Status</label>
                  <select
                    value={topicFormData.status}
                    onChange={(e) => setTopicFormData({ ...topicFormData, status: e.target.value })}
                    className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setTopicModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A]"
                >
                  Save Topic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD / EDIT MCQ EXERCISE */}
      {exerciseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-xl rounded-2xl bg-white border border-[#B8D8CF] shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-base text-[#134E4A]">
                {editingExercise ? 'Edit Exercise Question' : 'Add MCQ Exercise Question'}
              </h4>
              <button onClick={() => setExerciseModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveExercise} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Question Text *</label>
                <textarea
                  rows={2}
                  required
                  value={exerciseFormData.question_text}
                  onChange={(e) => setExerciseFormData({ ...exerciseFormData, question_text: e.target.value })}
                  placeholder="Enter the biology question..."
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Option A *</label>
                  <input
                    type="text"
                    required
                    value={exerciseFormData.option_a}
                    onChange={(e) => setExerciseFormData({ ...exerciseFormData, option_a: e.target.value })}
                    className="w-full p-2 text-xs rounded border border-[#B8D8CF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Option B *</label>
                  <input
                    type="text"
                    required
                    value={exerciseFormData.option_b}
                    onChange={(e) => setExerciseFormData({ ...exerciseFormData, option_b: e.target.value })}
                    className="w-full p-2 text-xs rounded border border-[#B8D8CF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Option C</label>
                  <input
                    type="text"
                    value={exerciseFormData.option_c}
                    onChange={(e) => setExerciseFormData({ ...exerciseFormData, option_c: e.target.value })}
                    className="w-full p-2 text-xs rounded border border-[#B8D8CF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Option D</label>
                  <input
                    type="text"
                    value={exerciseFormData.option_d}
                    onChange={(e) => setExerciseFormData({ ...exerciseFormData, option_d: e.target.value })}
                    className="w-full p-2 text-xs rounded border border-[#B8D8CF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Correct Answer *</label>
                  <select
                    value={exerciseFormData.correct_answer}
                    onChange={(e) => setExerciseFormData({ ...exerciseFormData, correct_answer: e.target.value })}
                    className="w-full p-2 text-xs rounded border border-[#B8D8CF]"
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Marks</label>
                  <input
                    type="number"
                    min={1}
                    value={exerciseFormData.positive_marks}
                    onChange={(e) => setExerciseFormData({ ...exerciseFormData, positive_marks: Number(e.target.value) })}
                    className="w-full p-2 text-xs rounded border border-[#B8D8CF]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Scientific Explanation (Optional)</label>
                <textarea
                  rows={2}
                  value={exerciseFormData.explanation}
                  onChange={(e) => setExerciseFormData({ ...exerciseFormData, explanation: e.target.value })}
                  placeholder="Shown to students after submission..."
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setExerciseModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A]"
                >
                  Save Question
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UNIFIED MODAL: ADD QUESTIONS (FOR EXERCISES OR TOPIC QUIZ) */}
      {questionBuilderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-2xl rounded-2xl bg-white border border-[#B8D8CF] shadow-2xl p-6 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3">
              <div>
                <h4 className="font-bold text-base text-[#134E4A]">
                  {questionBuilderTarget === 'exercise'
                    ? `Add Practice MCQ Exercises (${questionBatch.length} Questions)`
                    : `Add Topic Quiz Questions (${questionBatch.length} Questions)`}
                </h4>
                <p className="text-xs text-[#475569]">
                  {questionBuilderTarget === 'exercise'
                    ? 'Questions will be saved as interactive practice exercises for this topic.'
                    : 'Questions will be added to the formal graded Topic Quiz.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuestionBuilderModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveQuestionBatch} className="space-y-4">
              {questionBatch.map((item, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-[#B8D8CF] bg-[#F5F8F4] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#0F766E]">Question #{idx + 1}</span>
                    {questionBatch.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setQuestionBatch(questionBatch.filter((_, i) => i !== idx))}
                        className="text-xs text-rose-600 hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Question</span>
                      </button>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1 text-[#475569]">Question Text *</label>
                    <textarea
                      rows={2}
                      required
                      value={item.question_text}
                      onChange={(e) => {
                        const copy = [...questionBatch];
                        copy[idx].question_text = e.target.value;
                        setQuestionBatch(copy);
                      }}
                      placeholder="e.g. Which chemical constituent is the main component of plant cell wall?"
                      className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF] bg-white focus:outline-none focus:ring-1 focus:ring-[#0F766E]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#475569] mb-1">Option A *</label>
                      <input
                        type="text"
                        required
                        value={item.option_a}
                        onChange={(e) => {
                          const copy = [...questionBatch];
                          copy[idx].option_a = e.target.value;
                          setQuestionBatch(copy);
                        }}
                        className="w-full p-2 text-xs rounded border border-[#B8D8CF] bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#475569] mb-1">Option B *</label>
                      <input
                        type="text"
                        required
                        value={item.option_b}
                        onChange={(e) => {
                          const copy = [...questionBatch];
                          copy[idx].option_b = e.target.value;
                          setQuestionBatch(copy);
                        }}
                        className="w-full p-2 text-xs rounded border border-[#B8D8CF] bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#475569] mb-1">Option C (Optional)</label>
                      <input
                        type="text"
                        value={item.option_c}
                        onChange={(e) => {
                          const copy = [...questionBatch];
                          copy[idx].option_c = e.target.value;
                          setQuestionBatch(copy);
                        }}
                        className="w-full p-2 text-xs rounded border border-[#B8D8CF] bg-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-[#475569] mb-1">Option D (Optional)</label>
                      <input
                        type="text"
                        value={item.option_d}
                        onChange={(e) => {
                          const copy = [...questionBatch];
                          copy[idx].option_d = e.target.value;
                          setQuestionBatch(copy);
                        }}
                        className="w-full p-2 text-xs rounded border border-[#B8D8CF] bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#475569] mb-1">Correct Answer *</label>
                      <select
                        value={item.correct_answer}
                        onChange={(e) => {
                          const copy = [...questionBatch];
                          copy[idx].correct_answer = e.target.value;
                          setQuestionBatch(copy);
                        }}
                        className="w-full p-2 text-xs rounded border border-[#B8D8CF] bg-white"
                      >
                        <option value="A">Option A</option>
                        <option value="B">Option B</option>
                        <option value="C">Option C</option>
                        <option value="D">Option D</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-[#475569] mb-1">Marks</label>
                      <input
                        type="number"
                        min={1}
                        value={item.positive_marks}
                        onChange={(e) => {
                          const copy = [...questionBatch];
                          copy[idx].positive_marks = Number(e.target.value);
                          setQuestionBatch(copy);
                        }}
                        className="w-full p-2 text-xs rounded border border-[#B8D8CF] bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-[#475569] mb-1">Explanation (Optional)</label>
                    <textarea
                      rows={2}
                      value={item.explanation}
                      onChange={(e) => {
                        const copy = [...questionBatch];
                        copy[idx].explanation = e.target.value;
                        setQuestionBatch(copy);
                      }}
                      placeholder="Scientific explanation for the correct answer..."
                      className="w-full p-2 text-xs rounded border border-[#B8D8CF] bg-white"
                    />
                  </div>
                </div>
              ))}

              <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setQuestionBatch([
                      ...questionBatch,
                      {
                        question_text: '',
                        option_a: '',
                        option_b: '',
                        option_c: '',
                        option_d: '',
                        correct_answer: 'A',
                        explanation: '',
                        positive_marks: 1,
                      },
                    ])
                  }
                  className="w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-bold text-[#0F766E] bg-[#EAF3ED] hover:bg-[#DCEAE3] border border-[#B8D8CF] transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Another Question</span>
                </button>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setQuestionBuilderModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold border text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A] transition shadow-md cursor-pointer"
                  >
                    Save All Questions ({questionBatch.length})
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: UPLOAD RESOURCE */}
      {resourceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#B8D8CF] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-base text-[#134E4A]">Upload Learning Resource</h4>
              <button onClick={() => setResourceModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveResource} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Resource Category *</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'note', label: 'Notes (PDF/Word)', icon: FileText },
                    { id: 'diagram', label: 'Diagram (Image)', icon: ImageIcon },
                    { id: 'youtube', label: 'Video (Link)', icon: VideoIcon },
                  ].map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setResourceFormData({ ...resourceFormData, resource_type: t.id })}
                      className={`p-2 rounded-xl border text-xs font-semibold flex flex-col items-center gap-1 ${
                        resourceFormData.resource_type === t.id
                          ? 'bg-[#0F766E] text-white border-[#0F766E]'
                          : 'bg-white text-slate-700 border-[#B8D8CF]'
                      }`}
                    >
                      <t.icon className="w-4 h-4" />
                      <span>{t.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Resource Title *</label>
                <input
                  type="text"
                  required
                  value={resourceFormData.title}
                  onChange={(e) => setResourceFormData({ ...resourceFormData, title: e.target.value })}
                  placeholder="e.g. Plasma Membrane Trilayer Model Note"
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              {resourceFormData.resource_type !== 'youtube' ? (
                <div>
                  <label className="block text-xs font-semibold mb-1">Choose File from Computer *</label>
                  <input
                    type="file"
                    required
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={(e) => setResourceFile(e.target.files[0])}
                    className="w-full p-2 text-xs rounded-lg border border-[#B8D8CF]"
                  />
                  <p className="text-[10px] text-slate-500 mt-1">
                    Permitted: PDF (.pdf), Word (.doc, .docx), Images (.jpg, .jpeg, .png). Max 25 MB.
                  </p>
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold mb-1">YouTube URL *</label>
                  <input
                    type="text"
                    required
                    value={resourceFormData.youtube_url}
                    onChange={(e) => setResourceFormData({ ...resourceFormData, youtube_url: e.target.value })}
                    placeholder="https://www.youtube.com/watch?v=..."
                    className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold mb-1">Optional Description</label>
                <textarea
                  rows={2}
                  value={resourceFormData.content}
                  onChange={(e) => setResourceFormData({ ...resourceFormData, content: e.target.value })}
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setResourceModalOpen(false)}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A]"
                >
                  Upload Resource
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: TOPIC QUIZ SETTINGS & CREATION */}
      {quizModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#B8D8CF] shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h4 className="font-bold text-base text-[#134E4A]">{editingQuiz ? 'Edit Topic Quiz' : 'Create Topic Quiz'}</h4>
              <button
                onClick={() => {
                  setQuizModalOpen(false);
                  setEditingQuiz(null);
                }}
                className="text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  if (editingQuiz) {
                    const res = await updateQuiz(editingQuiz._id, quizFormData);
                    setQuizzes(quizzes.map((q) => (q._id === editingQuiz._id ? { ...q, ...res.data } : q)));
                    showNotification('Topic Quiz updated successfully');
                  } else {
                    const res = await createQuiz({
                      ...quizFormData,
                      quiz_type: 'topic',
                      topic_id: selectedTopic._id,
                    });
                    setQuizzes([...quizzes, res.data]);
                    showNotification('Topic Quiz created successfully');
                  }
                  setQuizModalOpen(false);
                  setEditingQuiz(null);
                } catch (err) {
                  setError(err.response?.data?.message || err.message || 'Failed to save quiz');
                }
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold mb-1">Quiz Title *</label>
                <input
                  type="text"
                  required
                  value={quizFormData.title}
                  onChange={(e) => setQuizFormData({ ...quizFormData, title: e.target.value })}
                  className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Time Limit (Mins)</label>
                  <input
                    type="number"
                    min={1}
                    value={quizFormData.time_limit_minutes}
                    onChange={(e) => setQuizFormData({ ...quizFormData, time_limit_minutes: Number(e.target.value) })}
                    className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Total Marks</label>
                  <input
                    type="number"
                    min={1}
                    value={quizFormData.total_marks}
                    onChange={(e) => setQuizFormData({ ...quizFormData, total_marks: Number(e.target.value) })}
                    className="w-full p-2.5 text-xs rounded-lg border border-[#B8D8CF]"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => {
                    setQuizModalOpen(false);
                    setEditingQuiz(null);
                  }}
                  className="px-4 py-2 rounded-lg text-xs font-semibold border text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg text-xs font-bold text-white bg-[#0F766E] hover:bg-[#134E4A]"
                >
                  {editingQuiz ? 'Save Changes' : 'Create Quiz'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* AI Question Generator Modal */}
      {quizzes.length > 0 && (
        <AiQuestionGeneratorModal
          isOpen={isAiModalOpen}
          onClose={() => setIsAiModalOpen(false)}
          quiz={quizzes[0]}
          onQuestionsUpdated={async () => {
            if (quizzes[0]?._id) {
              const qqRes = await getQuestions(quizzes[0]._id);
              setQuizQuestions(qqRes.data || []);
              const updatedQ = await getQuizzes({ topicId: selectedTopic._id });
              setQuizzes(updatedQ.data || quizzes);
            }
          }}
        />
      )}
    </div>
  );
};
