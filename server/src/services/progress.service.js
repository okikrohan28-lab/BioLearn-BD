const Paper = require('../models/Paper');
const Chapter = require('../models/Chapter');
const Topic = require('../models/Topic');
const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');

/**
 * Calculate comprehensive student learning progress and weak areas
 * using real MongoDB data.
 */
const getStudentProgress = async (studentId) => {
  // 1. Fetch published syllabus
  const [papers, chapters, topics, quizzes, attempts] = await Promise.all([
    Paper.find({ status: 'published' }).sort({ title: 1 }).lean(),
    Chapter.find({ status: 'published' }).sort({ chapter_no: 1 }).lean(),
    Topic.find({ status: 'published' }).sort({ topic_no: 1 }).lean(),
    Quiz.find({ status: 'published' }).lean(),
    QuizAttempt.find({ student_id: studentId }).sort({ submitted_at: -1, createdAt: -1 }).lean(),
  ]);

  // Index quizzes by topic_id and chapter_id
  const quizByTopic = {};
  const quizzesByChapter = {};
  quizzes.forEach((q) => {
    if (q.quiz_type === 'topic' && q.topic_id) {
      quizByTopic[q.topic_id.toString()] = q;
    }
    if (q.quiz_type === 'chapter' && q.chapter_id) {
      const cId = q.chapter_id.toString();
      if (!quizzesByChapter[cId]) quizzesByChapter[cId] = [];
      quizzesByChapter[cId].push(q);
    }
  });

  // Group attempts by quiz_id
  const attemptsByQuiz = {};
  attempts.forEach((att) => {
    const qId = att.quiz_id.toString();
    if (!attemptsByQuiz[qId]) attemptsByQuiz[qId] = [];
    attemptsByQuiz[qId].push(att);
  });

  // Map chapters by paper_id and topics by chapter_id
  const chaptersByPaper = {};
  const chapterMap = {};
  chapters.forEach((ch) => {
    const pId = ch.paper_id.toString();
    if (!chaptersByPaper[pId]) chaptersByPaper[pId] = [];
    chaptersByPaper[pId].push(ch);
    chapterMap[ch._id.toString()] = ch;
  });

  const topicsByChapter = {};
  const topicMap = {};
  topics.forEach((top) => {
    const cId = top.chapter_id.toString();
    if (!topicsByChapter[cId]) topicsByChapter[cId] = [];
    topicsByChapter[cId].push(top);
    topicMap[top._id.toString()] = top;
  });

  const paperMap = {};
  papers.forEach((p) => {
    paperMap[p._id.toString()] = p;
  });

  // 2. Evaluate status and quiz scores for each topic
  let totalPublishedTopics = topics.length;
  let totalCompletedTopics = 0;
  let totalInProgressTopics = 0;
  let totalNotStartedTopics = 0;
  let totalScoreSum = 0;
  let totalQuizzesWithScore = 0;

  const weakTopics = [];
  const recentlyCompleted = [];
  const topicDetails = [];

  topics.forEach((topic) => {
    const tId = topic._id.toString();
    const ch = chapterMap[topic.chapter_id.toString()];
    const paper = ch ? paperMap[ch.paper_id.toString()] : null;
    const quiz = quizByTopic[tId];

    let status = 'not_started';
    let topicAttempts = [];
    let bestScore = null;
    let avgScore = null;
    let lastAttemptDate = null;

    if (quiz) {
      const qAttempts = attemptsByQuiz[quiz._id.toString()] || [];
      topicAttempts = qAttempts;
      const submitted = qAttempts.filter((a) => a.status === 'submitted');

      if (submitted.length > 0) {
        status = 'completed';
        const scores = submitted.map((a) => a.score ?? 0);
        bestScore = Math.max(...scores);
        avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
        lastAttemptDate = submitted[0].submitted_at || submitted[0].updatedAt;

        totalScoreSum += avgScore;
        totalQuizzesWithScore++;
        totalCompletedTopics++;

        // Track recently completed topic
        recentlyCompleted.push({
          topic_id: topic._id,
          topic_no: topic.topic_no,
          title: topic.title,
          chapter_id: ch?._id,
          chapter_title: ch?.title || '',
          paper_id: paper?._id,
          paper_title: paper?.title || '',
          score: bestScore,
          avg_score: avgScore,
          completed_at: lastAttemptDate,
        });

        // Weak area evaluation: threshold is < 60%
        if (avgScore < 60) {
          weakTopics.push({
            topic_id: topic._id,
            topic_no: topic.topic_no,
            title: topic.title,
            chapter_id: ch?._id,
            chapter_title: ch?.title || '',
            paper_id: paper?._id,
            paper_title: paper?.title || '',
            average_score: avgScore,
            best_score: bestScore,
            attempt_count: submitted.length,
            is_critical: avgScore < 50,
            last_attempt_date: lastAttemptDate,
            reason:
              avgScore < 50
                ? 'Critically low quiz performance (<50%). Focus on reviewing fundamentals and definitions.'
                : 'Performance is below average (<60%). Further practice and diagram review recommended.',
          });
        }
      } else if (qAttempts.some((a) => a.status === 'in_progress')) {
        status = 'in_progress';
        totalInProgressTopics++;
      } else {
        totalNotStartedTopics++;
      }
    } else {
      totalNotStartedTopics++;
    }

    topicDetails.push({
      topic_id: topic._id,
      topic_no: topic.topic_no,
      title: topic.title,
      chapter_id: topic.chapter_id,
      status,
      quiz_id: quiz ? quiz._id : null,
      quiz_title: quiz ? quiz.title : null,
      best_score: bestScore,
      average_score: avgScore,
      attempt_count: topicAttempts.length,
      last_attempt_date: lastAttemptDate,
    });
  });

  // Sort recently completed descending
  recentlyCompleted.sort((a, b) => new Date(b.completed_at) - new Date(a.completed_at));

  // Sort weak topics ascending by score (worst first)
  weakTopics.sort((a, b) => a.average_score - b.average_score);

  // 3. Calculate Chapter-wise progress
  const chapterProgress = chapters.map((ch) => {
    const chTopics = topicsByChapter[ch._id.toString()] || [];
    const chTopicIds = new Set(chTopics.map((t) => t._id.toString()));
    const chCompleted = topicDetails.filter(
      (td) => chTopicIds.has(td.topic_id.toString()) && td.status === 'completed'
    );
    const chPercentage = chTopics.length > 0 ? Math.round((chCompleted.length / chTopics.length) * 100) : 0;

    // Average score in chapter
    const scores = chCompleted.map((t) => t.average_score).filter((s) => s !== null);
    const avgChScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

    return {
      chapter_id: ch._id,
      chapter_no: ch.chapter_no,
      title: ch.title,
      paper_id: ch.paper_id,
      total_topics: chTopics.length,
      completed_topics: chCompleted.length,
      percentage: chPercentage,
      average_score: avgChScore,
      topics: topicDetails.filter((td) => chTopicIds.has(td.topic_id.toString())),
    };
  });

  // 4. Calculate Paper-wise progress
  const paperProgress = papers.map((p) => {
    const pChapters = chaptersByPaper[p._id.toString()] || [];
    const pChapterIds = new Set(pChapters.map((c) => c._id.toString()));
    const pTopics = topics.filter((t) => pChapterIds.has(t.chapter_id.toString()));
    const pTopicIds = new Set(pTopics.map((t) => t._id.toString()));

    const pCompleted = topicDetails.filter(
      (td) => pTopicIds.has(td.topic_id.toString()) && td.status === 'completed'
    );
    const pPercentage = pTopics.length > 0 ? Math.round((pCompleted.length / pTopics.length) * 100) : 0;

    const scores = pCompleted.map((t) => t.average_score).filter((s) => s !== null);
    const avgPaperScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;

    return {
      paper_id: p._id,
      title: p.title,
      subject: p.subject,
      total_topics: pTopics.length,
      completed_topics: pCompleted.length,
      percentage: pPercentage,
      average_score: avgPaperScore,
      chapters: chapterProgress.filter((cp) => pChapterIds.has(cp.chapter_id.toString())),
    };
  });

  // 5. Overall summary
  const overallPercentage =
    totalPublishedTopics > 0 ? Math.round((totalCompletedTopics / totalPublishedTopics) * 100) : 0;
  const overallAverageScore =
    totalQuizzesWithScore > 0 ? Math.round(totalScoreSum / totalQuizzesWithScore) : 0;

  return {
    summary: {
      overall_percentage: overallPercentage,
      total_topics: totalPublishedTopics,
      completed_topics: totalCompletedTopics,
      in_progress_topics: totalInProgressTopics,
      not_started_topics: totalNotStartedTopics,
      total_quizzes_attempted: attempts.filter((a) => a.status === 'submitted').length,
      average_score: overallAverageScore,
      weak_topics_count: weakTopics.length,
    },
    papers: paperProgress,
    weak_areas: weakTopics,
    recently_completed: recentlyCompleted.slice(0, 5),
  };
};

module.exports = {
  getStudentProgress,
};
