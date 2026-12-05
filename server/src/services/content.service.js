const Paper = require('../models/Paper');
const Chapter = require('../models/Chapter');
const Topic = require('../models/Topic');
const Subtopic = require('../models/Subtopic');
const ExerciseQuestion = require('../models/ExerciseQuestion');
const Quiz = require('../models/Quiz');
const Resource = require('../models/Resource');
const { extractYoutubeId, getYoutubeThumbnail } = require('../utils/youtube');
const eventBus = require('../events/eventBus');

// ==================== PAPER SERVICES ====================

const getPapers = async (filter = {}) => {
  return await Paper.find(filter).sort({ title: 1 });
};

const getPaperById = async (id, filter = {}) => {
  const paper = await Paper.findOne({ _id: id, ...filter });
  if (!paper) {
    const error = new Error('Paper not found');
    error.statusCode = 404;
    throw error;
  }
  return paper;
};

const createPaper = async ({ title, subject, access_level, status, description }) => {
  return await Paper.create({
    title,
    subject: subject || 'Biology',
    access_level: access_level || 'free',
    status: status || 'published',
    description: description || '',
  });
};

const updatePaper = async (id, updateData) => {
  const paper = await Paper.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  );
  if (!paper) {
    const error = new Error('Paper not found');
    error.statusCode = 404;
    throw error;
  }
  return paper;
};

const deletePaper = async (id) => {
  // Check if chapters exist under this paper
  const chapterCount = await Chapter.countDocuments({ paper_id: id });
  if (chapterCount > 0) {
    const error = new Error(
      `Cannot delete paper. There are ${chapterCount} chapters associated with it. Please remove or reassign them first.`
    );
    error.statusCode = 400;
    throw error;
  }
  const paper = await Paper.findByIdAndDelete(id);
  if (!paper) {
    const error = new Error('Paper not found');
    error.statusCode = 404;
    throw error;
  }
  return paper;
};

// ==================== CHAPTER SERVICES ====================

const getChapters = async (filter = {}) => {
  return await Chapter.find(filter).populate('paper_id', 'title subject access_level').sort({ chapter_no: 1 });
};

const getChapterById = async (id, filter = {}) => {
  const chapter = await Chapter.findOne({ _id: id, ...filter }).populate('paper_id', 'title subject access_level');
  if (!chapter) {
    const error = new Error('Chapter not found');
    error.statusCode = 404;
    throw error;
  }
  return chapter;
};

const createChapter = async ({ paper_id, chapter_no, title, description, status }) => {
  // Validate parent paper exists
  const paper = await Paper.findById(paper_id);
  if (!paper) {
    const error = new Error('Associated paper not found');
    error.statusCode = 404;
    throw error;
  }

  // Validate duplicate chapter_no within paper
  const existing = await Chapter.findOne({ paper_id, chapter_no });
  if (existing) {
    const error = new Error(`Chapter ${chapter_no} already exists in this paper`);
    error.statusCode = 409;
    throw error;
  }

  return await Chapter.create({
    paper_id,
    chapter_no,
    title,
    description: description || '',
    status: status || 'published',
  });
};

const updateChapter = async (id, updateData) => {
  if (updateData.chapter_no && updateData.paper_id) {
    const existing = await Chapter.findOne({
      _id: { $ne: id },
      paper_id: updateData.paper_id,
      chapter_no: updateData.chapter_no,
    });
    if (existing) {
      const error = new Error(`Chapter ${updateData.chapter_no} already exists in this paper`);
      error.statusCode = 409;
      throw error;
    }
  }

  const chapter = await Chapter.findByIdAndUpdate(
    id,
    { $set: updateData },
    { new: true, runValidators: true }
  ).populate('paper_id', 'title subject access_level');

  if (!chapter) {
    const error = new Error('Chapter not found');
    error.statusCode = 404;
    throw error;
  }
  return chapter;
};

const deleteChapter = async (id) => {
  // Check if topics exist
  const topicCount = await Topic.countDocuments({ chapter_id: id });
  if (topicCount > 0) {
    const error = new Error(
      `Cannot delete chapter. There are ${topicCount} topics associated with it. Please remove or reassign them first.`
    );
    error.statusCode = 400;
    throw error;
  }
  const chapter = await Chapter.findByIdAndDelete(id);
  if (!chapter) {
    const error = new Error('Chapter not found');
    error.statusCode = 404;
    throw error;
  }
  return chapter;
};

// ==================== TOPIC SERVICES ====================

const getTopics = async (filter = {}) => {
  return await Topic.find(filter).populate('chapter_id', 'title chapter_no paper_id').sort({ topic_no: 1 });
};

const getTopicById = async (id, filter = {}) => {
  const topic = await Topic.findOne({ _id: id, ...filter }).populate('chapter_id', 'title chapter_no paper_id');
  if (!topic) {
    const error = new Error('Topic not found');
    error.statusCode = 404;
    throw error;
  }
  return topic;
};

const createTopic = async (topicData) => {
  const { chapter_id, topic_no, title, description, status } = topicData;
  // Validate parent chapter exists
  const chapter = await Chapter.findById(chapter_id);
  if (!chapter) {
    const error = new Error('Associated chapter not found');
    error.statusCode = 404;
    throw error;
  }

  // Validate duplicate topic_no within chapter
  const existing = await Topic.findOne({ chapter_id, topic_no: Number(topic_no) });
  if (existing) {
    const error = new Error(`Topic ${topic_no} already exists in this chapter`);
    error.statusCode = 409;
    throw error;
  }

  const payload = { ...topicData, topic_no: Number(topic_no) };
  if (payload.youtube_url) {
    payload.youtube_video_id = extractYoutubeId(payload.youtube_url) || '';
    if (!payload.video_thumbnail) {
      payload.video_thumbnail = getYoutubeThumbnail(payload.youtube_url);
    }
  }

  return await Topic.create(payload);
};

const updateTopic = async (id, updateData) => {
  if (updateData.topic_no && updateData.chapter_id) {
    const existing = await Topic.findOne({
      _id: { $ne: id },
      chapter_id: updateData.chapter_id,
      topic_no: Number(updateData.topic_no),
    });
    if (existing) {
      const error = new Error(`Topic ${updateData.topic_no} already exists in this chapter`);
      error.statusCode = 409;
      throw error;
    }
  }

  const payload = { ...updateData };
  if (payload.topic_no !== undefined) {
    payload.topic_no = Number(payload.topic_no);
  }
  if (payload.youtube_url !== undefined) {
    payload.youtube_video_id = extractYoutubeId(payload.youtube_url) || '';
    if (!payload.video_thumbnail) {
      payload.video_thumbnail = getYoutubeThumbnail(payload.youtube_url);
    }
  }

  const topic = await Topic.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true }
  ).populate('chapter_id', 'title chapter_no paper_id');

  if (!topic) {
    const error = new Error('Topic not found');
    error.statusCode = 404;
    throw error;
  }
  return topic;
};

const deleteTopic = async (id) => {
  const topic = await Topic.findByIdAndDelete(id);
  if (!topic) {
    const error = new Error('Topic not found');
    error.statusCode = 404;
    throw error;
  }
  await eventBus.notifyAndCollect('topic:deleted', { topicId: id });
  return topic;
};

// ==================== SUBTOPIC SERVICES ====================

const getSubtopics = async (filter = {}) => {
  return await Subtopic.find(filter)
    .populate('topic_id', 'title topic_no chapter_id')
    .sort({ subtopic_no: 1 });
};

const getSubtopicById = async (id, filter = {}) => {
  const subtopic = await Subtopic.findOne({ _id: id, ...filter }).populate(
    'topic_id',
    'title topic_no chapter_id'
  );
  if (!subtopic) {
    const error = new Error('Subtopic not found');
    error.statusCode = 404;
    throw error;
  }
  return subtopic;
};

const createSubtopic = async (subtopicData) => {
  const { topic_id, subtopic_no } = subtopicData;
  const topic = await Topic.findById(topic_id);
  if (!topic) {
    const error = new Error('Associated topic not found');
    error.statusCode = 404;
    throw error;
  }

  const existing = await Subtopic.findOne({ topic_id, subtopic_no: Number(subtopic_no) });
  if (existing) {
    const error = new Error(`Subtopic ${subtopic_no} already exists in this topic`);
    error.statusCode = 409;
    throw error;
  }

  return await Subtopic.create({ ...subtopicData, subtopic_no: Number(subtopic_no) });
};

const updateSubtopic = async (id, updateData) => {
  if (updateData.subtopic_no && updateData.topic_id) {
    const existing = await Subtopic.findOne({
      _id: { $ne: id },
      topic_id: updateData.topic_id,
      subtopic_no: Number(updateData.subtopic_no),
    });
    if (existing) {
      const error = new Error(`Subtopic ${updateData.subtopic_no} already exists in this topic`);
      error.statusCode = 409;
      throw error;
    }
  }

  const payload = { ...updateData };
  if (payload.subtopic_no !== undefined) {
    payload.subtopic_no = Number(payload.subtopic_no);
  }

  const subtopic = await Subtopic.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true }
  ).populate('topic_id', 'title topic_no chapter_id');

  if (!subtopic) {
    const error = new Error('Subtopic not found');
    error.statusCode = 404;
    throw error;
  }
  return subtopic;
};

const deleteSubtopic = async (id) => {
  const subtopic = await Subtopic.findByIdAndDelete(id);
  if (!subtopic) {
    const error = new Error('Subtopic not found');
    error.statusCode = 404;
    throw error;
  }
  return subtopic;
};

// ==================== HIERARCHICAL CATALOGUE SERVICE ====================

const getFullCatalogue = async (isAdmin = false) => {
  const paperFilter = isAdmin ? {} : { status: 'published' };
  const chapterFilter = isAdmin ? {} : { status: 'published' };
  const topicFilter = isAdmin ? {} : { status: 'published' };
  const subtopicFilter = isAdmin ? {} : { status: 'published' };

  const [papers, chapters, topics, subtopics] = await Promise.all([
    Paper.find(paperFilter).sort({ title: 1 }).lean(),
    Chapter.find(chapterFilter).sort({ chapter_no: 1 }).lean(),
    Topic.find(topicFilter).sort({ topic_no: 1 }).lean(),
    Subtopic.find(subtopicFilter).sort({ subtopic_no: 1 }).lean(),
  ]);

  // Group subtopics by topic_id
  const subtopicsByTopic = {};
  subtopics.forEach((st) => {
    const tId = st.topic_id.toString();
    if (!subtopicsByTopic[tId]) subtopicsByTopic[tId] = [];
    subtopicsByTopic[tId].push(st);
  });

  // Group topics by chapter_id and embed subtopics
  const topicsByChapter = {};
  topics.forEach((t) => {
    const chId = t.chapter_id.toString();
    if (!topicsByChapter[chId]) topicsByChapter[chId] = [];
    topicsByChapter[chId].push({
      ...t,
      subtopics: subtopicsByTopic[t._id.toString()] || [],
    });
  });

  // Group chapters by paper_id and embed topics
  const chaptersByPaper = {};
  chapters.forEach((ch) => {
    const pId = ch.paper_id.toString();
    if (!chaptersByPaper[pId]) chaptersByPaper[pId] = [];
    chaptersByPaper[pId].push({
      ...ch,
      topics: topicsByChapter[ch._id.toString()] || [],
    });
  });

  // Embed chapters into papers
  return papers.map((paper) => ({
    ...paper,
    chapters: chaptersByPaper[paper._id.toString()] || [],
  }));
};

const getCurriculumProgress = async () => {
  const [papers, chapters, topics, exercises, quizzes, resources] = await Promise.all([
    Paper.find().sort({ title: 1 }).lean(),
    Chapter.find().sort({ chapter_no: 1 }).lean(),
    Topic.find().sort({ topic_no: 1 }).lean(),
    ExerciseQuestion.find().lean(),
    Quiz.find({ quiz_type: 'topic' }).lean(),
    Resource.find().lean(),
  ]);

  // Aggregate exercises by topic
  const exercisesByTopic = {};
  exercises.forEach((ex) => {
    const tId = ex.topic_id?.toString();
    if (tId) exercisesByTopic[tId] = (exercisesByTopic[tId] || 0) + 1;
  });

  // Aggregate quizzes by topic
  const quizzesByTopic = {};
  quizzes.forEach((qz) => {
    const tId = qz.topic_id?.toString();
    if (tId) quizzesByTopic[tId] = (quizzesByTopic[tId] || 0) + 1;
  });

  // Aggregate resources by topic
  const resourcesByTopic = {};
  resources.forEach((r) => {
    const tId = r.topic_id?.toString();
    if (tId) {
      if (!resourcesByTopic[tId]) {
        resourcesByTopic[tId] = { notes: 0, diagrams: 0, videos: 0, total: 0 };
      }
      resourcesByTopic[tId].total++;
      if (r.resource_type === 'diagram') resourcesByTopic[tId].diagrams++;
      else if (r.resource_type === 'youtube' || r.resource_type === 'video') resourcesByTopic[tId].videos++;
      else resourcesByTopic[tId].notes++;
    }
  });

  let topicsCompleted = 0;
  let missingExplanations = 0;
  let withoutExercises = 0;
  let withoutQuizzes = 0;
  let withoutNotes = 0;
  let withoutDiagrams = 0;
  let withoutVideos = 0;

  const analyzedTopics = topics.map((t) => {
    const tId = t._id.toString();
    const exCount = exercisesByTopic[tId] || 0;
    const qzCount = quizzesByTopic[tId] || 0;
    const resCount = resourcesByTopic[tId] || { notes: 0, diagrams: 0, videos: 0, total: 0 };
    const hasVideo = Boolean(t.youtube_url) || resCount.videos > 0;
    const hasExplanation = Boolean(
      (t.content_blocks && t.content_blocks.length > 0) ||
      (t.introduction && t.introduction.trim().length > 10) ||
      (t.rich_content && t.rich_content.trim().length > 10)
    );
    const hasNotes = resCount.notes > 0;
    const hasDiagrams = resCount.diagrams > 0;

    const missing = [];
    if (!hasExplanation) {
      missing.push('missing explanation');
      missingExplanations++;
    }
    if (exCount === 0) {
      missing.push('missing MCQ exercises');
      withoutExercises++;
    }
    if (qzCount === 0) {
      missing.push('missing formal quiz');
      withoutQuizzes++;
    }
    if (!hasNotes) {
      missing.push('missing notes');
      withoutNotes++;
    }
    if (!hasDiagrams) {
      missing.push('missing diagrams');
      withoutDiagrams++;
    }
    if (!hasVideo) {
      missing.push('missing video lesson');
      withoutVideos++;
    }

    const isComplete = hasExplanation && (exCount > 0 || qzCount > 0) && (hasNotes || hasDiagrams || hasVideo);
    if (isComplete) topicsCompleted++;

    return {
      _id: t._id,
      title: t.title,
      topic_no: t.topic_no,
      chapter_id: t.chapter_id,
      is_free: t.is_free,
      hasExplanation,
      exerciseCount: exCount,
      quizCount: qzCount,
      notesCount: resCount.notes,
      diagramsCount: resCount.diagrams,
      videosCount: (t.youtube_url ? 1 : 0) + resCount.videos,
      missing,
      isComplete,
    };
  });

  // Group topics by chapter
  const topicsByChapter = {};
  analyzedTopics.forEach((t) => {
    const chId = t.chapter_id?.toString();
    if (chId) {
      if (!topicsByChapter[chId]) topicsByChapter[chId] = [];
      topicsByChapter[chId].push(t);
    }
  });

  let chaptersCompleted = 0;
  const analyzedChapters = chapters.map((ch) => {
    const chId = ch._id.toString();
    const chTopics = topicsByChapter[chId] || [];
    let statusText = 'Complete';
    let isComplete = false;

    if (chTopics.length === 0) {
      statusText = 'Missing topics';
    } else {
      const incompleteTopics = chTopics.filter((t) => !t.isComplete);
      if (incompleteTopics.length === 0) {
        statusText = 'Complete';
        isComplete = true;
        chaptersCompleted++;
      } else {
        const missingSet = new Set();
        incompleteTopics.forEach((t) => t.missing.forEach((m) => missingSet.add(m)));
        statusText = `Incomplete (${Array.from(missingSet).slice(0, 2).join(', ')})`;
      }
    }

    return {
      _id: ch._id,
      paper_id: ch.paper_id,
      chapter_no: ch.chapter_no,
      title: ch.title,
      topicsCount: chTopics.length,
      topics: chTopics,
      statusText,
      isComplete,
    };
  });

  // Group chapters by paper
  const chaptersByPaper = {};
  analyzedChapters.forEach((ch) => {
    const pId = ch.paper_id?.toString();
    if (pId) {
      if (!chaptersByPaper[pId]) chaptersByPaper[pId] = [];
      chaptersByPaper[pId].push(ch);
    }
  });

  const analyzedPapers = papers.map((paper) => {
    const pId = paper._id.toString();
    const pChapters = chaptersByPaper[pId] || [];
    return {
      _id: paper._id,
      title: paper.title,
      subject: paper.subject,
      chapters: pChapters,
    };
  });

  const completionPercentage = topics.length > 0 ? Math.round((topicsCompleted / topics.length) * 100) : 0;

  return {
    overview: {
      totalPapers: papers.length,
      totalChapters: chapters.length,
      totalTopics: topics.length,
      chaptersCompleted,
      topicsCompleted,
      completionPercentage,
      missingExplanations,
      withoutExercises,
      withoutQuizzes,
      withoutNotes,
      withoutDiagrams,
      withoutVideos,
    },
    papers: analyzedPapers,
  };
};

module.exports = {
  // Papers
  getPapers,
  getPaperById,
  createPaper,
  updatePaper,
  deletePaper,
  // Chapters
  getChapters,
  getChapterById,
  createChapter,
  updateChapter,
  deleteChapter,
  // Topics
  getTopics,
  getTopicById,
  createTopic,
  updateTopic,
  deleteTopic,
  // Subtopics
  getSubtopics,
  getSubtopicById,
  createSubtopic,
  updateSubtopic,
  deleteSubtopic,
  // Hierarchical
  getFullCatalogue,
  getCurriculumProgress,
};
