import api from './api';

// Catalogue (hierarchical view)
export const getCatalogue = async () => {
  return await api.get('/catalogue');
};

export const getCurriculumProgress = async () => {
  return await api.get('/catalogue/curriculum-progress');
};

// Papers
export const getPapers = async () => {
  return await api.get('/papers');
};

export const getPaperById = async (id) => {
  return await api.get(`/papers/${id}`);
};

export const createPaper = async (data) => {
  return await api.post('/papers', data);
};

export const updatePaper = async (id, data) => {
  return await api.put(`/papers/${id}`, data);
};

export const deletePaper = async (id) => {
  return await api.delete(`/papers/${id}`);
};

// Chapters
export const getChapters = async (paperId) => {
  const url = paperId ? `/chapters?paperId=${paperId}` : '/chapters';
  return await api.get(url);
};

export const createChapter = async (data) => {
  return await api.post('/chapters', data);
};

export const updateChapter = async (id, data) => {
  return await api.put(`/chapters/${id}`, data);
};

export const deleteChapter = async (id) => {
  return await api.delete(`/chapters/${id}`);
};

// Topics
export const getTopics = async (chapterId) => {
  const url = chapterId ? `/topics?chapterId=${chapterId}` : '/topics';
  return await api.get(url);
};

export const getTopicById = async (id) => {
  return await api.get(`/topics/${id}`);
};

export const createTopic = async (data) => {
  return await api.post('/topics', data);
};

export const updateTopic = async (id, data) => {
  return await api.put(`/topics/${id}`, data);
};

export const deleteTopic = async (id) => {
  return await api.delete(`/topics/${id}`);
};

// Subtopics
export const getSubtopics = async (topicId) => {
  const url = topicId ? `/subtopics?topicId=${topicId}` : '/subtopics';
  return await api.get(url);
};

export const getSubtopicById = async (id) => {
  return await api.get(`/subtopics/${id}`);
};

export const createSubtopic = async (data) => {
  return await api.post('/subtopics', data);
};

export const updateSubtopic = async (id, data) => {
  return await api.put(`/subtopics/${id}`, data);
};

export const deleteSubtopic = async (id) => {
  return await api.delete(`/subtopics/${id}`);
};

// Upload single image from PC (for content blocks, etc.)
export const uploadImageFile = async (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return await api.post('/resources/upload-image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// Resources
export const getResources = async (topicId) => api.get(`/resources?topicId=${topicId}`);
export const createResource = async (data) => {
  if (data instanceof FormData) {
    return api.post('/resources', data, { headers: { 'Content-Type': 'multipart/form-data' } });
  }
  return api.post('/resources', data);
};
export const updateResource = async (id, data) => {
  if (data instanceof FormData) {
    return api.put(`/resources/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
  }
  return api.put(`/resources/${id}`, data);
};
export const deleteResource = async (id) => api.delete(`/resources/${id}`);

// Quizzes
export const getQuizzes = async (params) => api.get('/quizzes', { params });
export const createQuiz = async (data) => api.post('/quizzes', data);
export const updateQuiz = async (id, data) => api.put(`/quizzes/${id}`, data);
export const deleteQuiz = async (id) => api.delete(`/quizzes/${id}`);
export const startQuiz = async (quizId) => api.get(`/quizzes/${quizId}/start`);
export const submitQuiz = async (quizId, answers) => api.post(`/quizzes/${quizId}/submit`, { answers });
export const getMyQuizAttempt = async (quizId) => api.get(`/quizzes/${quizId}/attempts`);

// Questions
export const getQuestions = async (quizId) => api.get(`/questions?quizId=${quizId}`);
export const createQuestion = async (data) => api.post('/questions', data);
export const createBulkQuestions = async (quizId, questions) => api.post('/questions/bulk', { quiz_id: quizId, questions });
export const updateQuestion = async (id, data) => api.put(`/questions/${id}`, data);
export const deleteQuestion = async (id) => api.delete(`/questions/${id}`);

// Sprint 4 Deliverables 3.5 & 3.6: AI Question Generation & Review
export const generateAiQuestions = async (data) => api.post('/questions/ai/generate', data);
export const saveDraftQuestions = async (quizId, drafts) => api.post('/questions/ai/save-drafts', { quiz_id: quizId, drafts });
export const getDraftQuestions = async (quizId) => api.get(`/questions/drafts?quizId=${quizId}`);
export const approveDraftQuestion = async (id, data) => api.put(`/questions/${id}/approve`, data);
export const bulkApproveDraftQuestions = async (quizId, questionIds) => api.post('/questions/drafts/bulk-approve', { quiz_id: quizId, question_ids: questionIds });

// Attempts
export const getAttemptDetail = async (attemptId) => api.get(`/attempts/${attemptId}`);
export const getMyAttempts = async () => api.get('/attempts/my');

// Weekly Challenges
export const getChallenges = async () => api.get('/challenges');
export const getChallengeById = async (id) => api.get(`/challenges/${id}`);
export const createChallenge = async (data) => api.post('/challenges', data);
export const updateChallenge = async (id, data) => api.put(`/challenges/${id}`, data);
export const deleteChallenge = async (id) => api.delete(`/challenges/${id}`);
export const getChallengeQuestions = async (challengeId) => api.get(`/challenges/${challengeId}/questions`);
export const addChallengeQuestion = async (challengeId, data) => api.post(`/challenges/${challengeId}/questions`, data);
export const bulkAddChallengeQuestions = async (challengeId, questions) => api.post(`/challenges/${challengeId}/questions/bulk`, { questions });
export const updateChallengeQuestion = async (challengeId, questionId, data) => api.put(`/challenges/${challengeId}/questions/${questionId}`, data);
export const deleteChallengeQuestion = async (challengeId, questionId) => api.delete(`/challenges/${challengeId}/questions/${questionId}`);
export const startChallenge = async (id) => api.get(`/challenges/${id}/start`);
export const submitChallenge = async (id, answers) => api.post(`/challenges/${id}/submit`, { answers });

// Subscriptions
export const getMySubscription = async () => api.get('/subscriptions/my');
export const createSubscription = async (data) => api.post('/subscriptions', data);
export const getAllSubscriptions = async () => api.get('/subscriptions');

// Payments
export const initiatePayment = async (data) => api.post('/payments', data);
export const confirmDemoPayment = async (paymentId) => api.post(`/payments/${paymentId}/confirm-demo`);

// Exercises (W3Schools-style practice MCQs)
export const getTopicExercises = async (topicId, subtopicId = null) => {
  const url = subtopicId
    ? `/exercises/topic/${topicId}?subtopicId=${subtopicId}`
    : `/exercises/topic/${topicId}`;
  return api.get(url);
};
export const getChapterExercises = async (chapterId) => api.get(`/exercises/chapter/${chapterId}`);
export const getAdminTopicExercises = async (topicId, subtopicId = null) => {
  const url = subtopicId
    ? `/exercises/admin/topic/${topicId}?subtopicId=${subtopicId}`
    : `/exercises/admin/topic/${topicId}`;
  return api.get(url);
};
export const submitTopicExercises = async (topicId, answers, subtopicId = null) =>
  api.post(`/exercises/topic/${topicId}/submit`, { answers, ...(subtopicId ? { subtopicId } : {}) });
export const submitChapterExercises = async (chapterId, answers) =>
  api.post(`/exercises/chapter/${chapterId}/submit`, { answers });
export const createExercise = async (data) => api.post('/exercises', data);
export const createBulkExercises = async (topicId, questions) => api.post('/exercises/bulk', { topic_id: topicId, questions });
export const updateExercise = async (id, data) => api.put(`/exercises/${id}`, data);
export const deleteExercise = async (id) => api.delete(`/exercises/${id}`);

// Sprint 4 Deliverables: Progress, Achievements, Leaderboard & Admin Quiz Monitoring
export const getStudentProgress = async () => api.get('/progress/student');
export const getStudentPerformanceReport = async (params) => api.get('/progress/report', { params });
export const getMyAchievements = async () => api.get('/achievements/my');
export const getLeaderboard = async (params) => api.get('/leaderboard', { params });
export const getAdminQuizAttempts = async (params) => api.get('/admin/quiz-monitoring/attempts', { params });
export const getAdminQuizMonitoringMetrics = async () => api.get('/admin/quiz-monitoring/metrics');
export const getAdminQuizAttemptDetail = async (attemptId) => api.get(`/admin/quiz-monitoring/attempts/${attemptId}`);
export const getAdminAnalyticsSummary = async (params) => api.get('/admin/quiz-monitoring/analytics', { params });

// Helper to resolve static asset / uploaded file URLs
export const resolveFileUrl = (url) => {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  const cleanUrl = url.startsWith('/') ? url : `/${url}`;

  // In browser environment on localhost, relative path avoids cross-origin iframe blocking
  if (typeof window !== 'undefined' && window.location.hostname === 'localhost' && cleanUrl.startsWith('/uploads/')) {
    return cleanUrl;
  }
  const backendBase = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  return `${backendBase}${cleanUrl}`;
};
