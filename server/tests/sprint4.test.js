const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const env = require('../src/config/env');
const Student = require('../src/models/Student');
const Admin = require('../src/models/Admin');
const Paper = require('../src/models/Paper');
const Chapter = require('../src/models/Chapter');
const Topic = require('../src/models/Topic');
const Quiz = require('../src/models/Quiz');
const Question = require('../src/models/Question');
const QuizAttempt = require('../src/models/QuizAttempt');
const StudentAchievement = require('../src/models/StudentAchievement');
const Subscription = require('../src/models/Subscription');

let studentToken = null;
let adminToken = null;
let testStudent = null;
let testAdmin = null;
let testPaper = null;
let testChapter = null;
let testTopic1 = null;
let testTopic2 = null;
let testQuiz1 = null;
let testQuiz2 = null;
let testAttempt1 = null;
let testAttempt2 = null;

test.before(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(env.MONGODB_URI);
  }

  // 1. Create test student
  testStudent = await Student.create({
    name: 'Sprint4 Test Student',
    email: `sprint4_stud_${Date.now()}@example.com`,
    password_hash: 'hashed_pwd_sprint4',
    status: 'active',
  });
  studentToken = jwt.sign(
    { id: testStudent._id.toString(), role: 'student', email: testStudent.email },
    env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  await Subscription.create({
    student_id: testStudent._id,
    plan_name: 'Premium',
    duration_days: 30,
    fee: 99,
    status: 'active',
    start_date: new Date(),
    end_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  });

  // 2. Create test admin
  testAdmin = await Admin.create({
    name: 'Sprint4 Test Admin',
    email: `sprint4_admin_${Date.now()}@biolearnbd.com`,
    password_hash: 'hashed_pwd_sprint4',
    role: 'admin',
  });
  adminToken = jwt.sign(
    { id: testAdmin._id.toString(), role: 'admin', email: testAdmin.email },
    env.JWT_SECRET,
    { expiresIn: '1d' }
  );

  // 3. Create test curriculum hierarchy
  testPaper = await Paper.create({
    title: `S4 Paper ${Date.now()}`,
    subject: 'Biology',
    access_level: 'free',
    status: 'published',
  });

  testChapter = await Chapter.create({
    paper_id: testPaper._id,
    chapter_no: 999,
    title: 'S4 Test Chapter',
    status: 'published',
  });

  testTopic1 = await Topic.create({
    chapter_id: testChapter._id,
    topic_no: 1,
    title: 'S4 High Score Topic',
    status: 'published',
  });

  testTopic2 = await Topic.create({
    chapter_id: testChapter._id,
    topic_no: 2,
    title: 'S4 Weak Area Topic',
    status: 'published',
  });

  // 4. Create quizzes
  testQuiz1 = await Quiz.create({
    title: 'S4 Topic 1 Mastery Quiz',
    quiz_type: 'topic',
    topic_id: testTopic1._id,
    total_marks: 5,
    status: 'published',
  });

  testQuiz2 = await Quiz.create({
    title: 'S4 Topic 2 Difficult Quiz',
    quiz_type: 'topic',
    topic_id: testTopic2._id,
    total_marks: 5,
    status: 'published',
  });

  // 5. Create questions for Quiz 1 & Quiz 2
  const q1 = await Question.create({
    quiz_id: testQuiz1._id,
    question_text: 'What is the powerhouse of the cell?',
    options: [
      { option_label: 'A', option_text: 'Mitochondria' },
      { option_label: 'B', option_text: 'Ribosome' },
      { option_label: 'C', option_text: 'Nucleus' },
      { option_label: 'D', option_text: 'Vacuole' },
    ],
    correct_answer: 'A',
    positive_marks: 5,
    explanation: 'Mitochondria generate cellular ATP.',
  });

  const q2 = await Question.create({
    quiz_id: testQuiz2._id,
    question_text: 'Which organelle contains hydrolytic enzymes?',
    options: [
      { option_label: 'A', option_text: 'Lysosome' },
      { option_label: 'B', option_text: 'Ribosome' },
      { option_label: 'C', option_text: 'Golgi' },
      { option_label: 'D', option_text: 'Centrosome' },
    ],
    correct_answer: 'A',
    positive_marks: 5,
    explanation: 'Lysosomes contain digestive enzymes.',
  });

  // 6. Create submitted attempts
  // Attempt 1: 100% score on Quiz 1
  testAttempt1 = await QuizAttempt.create({
    student_id: testStudent._id,
    quiz_id: testQuiz1._id,
    score: 100,
    obtained_marks: 5,
    total_marks: 5,
    correct_count: 1,
    incorrect_count: 0,
    unanswered_count: 0,
    status: 'submitted',
    submitted_at: new Date(),
    answers: [{ question_id: q1._id, selected_option: 'A' }],
  });

  // Attempt 2: 40% score on Quiz 2 (Weak Area, Critical <50%)
  testAttempt2 = await QuizAttempt.create({
    student_id: testStudent._id,
    quiz_id: testQuiz2._id,
    score: 40,
    obtained_marks: 2,
    total_marks: 5,
    correct_count: 0,
    incorrect_count: 1,
    unanswered_count: 0,
    status: 'submitted',
    submitted_at: new Date(Date.now() - 3600000),
    answers: [{ question_id: q2._id, selected_option: 'B' }],
  });
});

test.after(async () => {
  try {
    if (testStudent) await Student.findByIdAndDelete(testStudent._id);
    if (testAdmin) await Admin.findByIdAndDelete(testAdmin._id);
    if (testAttempt1) await QuizAttempt.findByIdAndDelete(testAttempt1._id);
    if (testAttempt2) await QuizAttempt.findByIdAndDelete(testAttempt2._id);
    if (testQuiz1) {
      await Question.deleteMany({ quiz_id: testQuiz1._id });
      await Quiz.findByIdAndDelete(testQuiz1._id);
    }
    if (testQuiz2) {
      await Question.deleteMany({ quiz_id: testQuiz2._id });
      await Quiz.findByIdAndDelete(testQuiz2._id);
    }
    if (testTopic1) await Topic.findByIdAndDelete(testTopic1._id);
    if (testTopic2) await Topic.findByIdAndDelete(testTopic2._id);
    if (testChapter) await Chapter.findByIdAndDelete(testChapter._id);
    if (testPaper) await Paper.findByIdAndDelete(testPaper._id);
    if (testStudent) await StudentAchievement.deleteMany({ student_id: testStudent._id });
  } catch (err) {
    // cleanup
  } finally {
    await mongoose.disconnect();
  }
});

// ==========================================
// FEATURE 4.1: Track Progress & Weak Areas
// ==========================================

test('Sprint 4 - 4.1: Student progress requires student authorization', async () => {
  const unauthRes = await request(app).get('/api/progress/student');
  assert.equal(unauthRes.statusCode, 401);

  const adminRes = await request(app)
    .get('/api/progress/student')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(adminRes.statusCode, 403);
});

test('Sprint 4 - 4.1: Student progress returns real summary, papers, chapters, and weak areas', async () => {
  const res = await request(app)
    .get('/api/progress/student')
    .set('Authorization', `Bearer ${studentToken}`);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);

  const data = res.body.data;
  assert.ok(data.summary);
  assert.ok(typeof data.summary.overall_percentage === 'number');
  assert.ok(data.summary.completed_topics >= 2);
  assert.ok(data.summary.average_score > 0);

  // Check paper breakdown
  assert.ok(Array.isArray(data.papers));
  const foundPaper = data.papers.find((p) => p.paper_id.toString() === testPaper._id.toString());
  assert.ok(foundPaper, 'Test paper must be present in progress breakdown');
  assert.equal(foundPaper.completed_topics, 2);
  assert.equal(foundPaper.percentage, 100);

  // Check weak area threshold detection (<60% should be in weak_areas)
  assert.ok(Array.isArray(data.weak_areas));
  const weakTopic = data.weak_areas.find((w) => w.topic_id.toString() === testTopic2._id.toString());
  assert.ok(weakTopic, 'Topic 2 with 40% score must be identified as weak area');
  assert.equal(weakTopic.average_score, 40);
  assert.equal(weakTopic.is_critical, true, 'Score < 50% must be marked as critical');

  // Topic 1 with 100% score should NOT be in weak_areas
  const nonWeakTopic = data.weak_areas.find((w) => w.topic_id.toString() === testTopic1._id.toString());
  assert.equal(nonWeakTopic, undefined, 'Topic 1 with 100% score must NOT be in weak areas');

  // Check recently completed list
  assert.ok(Array.isArray(data.recently_completed));
  assert.ok(data.recently_completed.length > 0);
});

// ==========================================
// FEATURE 4.2: Achievements and Badges
// ==========================================

test('Sprint 4 - 4.2: Achievements requires student authentication', async () => {
  const res = await request(app).get('/api/achievements/my');
  assert.equal(res.statusCode, 401);
});

test('Sprint 4 - 4.2: Achievements evaluates eligibility and awards unlocked badges', async () => {
  const res = await request(app)
    .get('/api/achievements/my')
    .set('Authorization', `Bearer ${studentToken}`);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);

  const { summary, badges } = res.body.data;
  assert.ok(summary);
  assert.ok(summary.total_badges >= 8);
  assert.ok(badges.length >= 8);

  // Test student has completed 2 quizzes with one 100% score
  // Should unlock 'first_quiz' and 'perfect_score'
  const firstQuizBadge = badges.find((b) => b.badge_id === 'first_quiz');
  assert.ok(firstQuizBadge);
  assert.equal(firstQuizBadge.is_unlocked, true);

  const perfectScoreBadge = badges.find((b) => b.badge_id === 'perfect_score');
  assert.ok(perfectScoreBadge);
  assert.equal(perfectScoreBadge.is_unlocked, true);

  // 'dedicated_learner' requires 10 quizzes; should be locked with progress 2/10 (20%)
  const dedicatedBadge = badges.find((b) => b.badge_id === 'dedicated_learner');
  assert.ok(dedicatedBadge);
  assert.equal(dedicatedBadge.is_unlocked, false);
  assert.equal(dedicatedBadge.progress.current, 2);
  assert.equal(dedicatedBadge.progress.target, 10);
  assert.equal(dedicatedBadge.progress.percentage, 20);

  // Check persistence in MongoDB
  const savedAchievements = await StudentAchievement.find({ student_id: testStudent._id });
  assert.ok(savedAchievements.length >= 2, 'Earned badges must be persisted to MongoDB');

  // Duplicate award prevention: call again, count should not double
  const res2 = await request(app)
    .get('/api/achievements/my')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(res2.statusCode, 200);
  const countAfter = await StudentAchievement.countDocuments({ student_id: testStudent._id });
  assert.equal(countAfter, savedAchievements.length, 'Duplicate badges must not be created');
});

// ==========================================
// FEATURE 4.3: Ranking and Leaderboard
// ==========================================

test('Sprint 4 - 4.3: Leaderboard requires student authorization and protects privacy', async () => {
  const unauthRes = await request(app).get('/api/leaderboard');
  assert.equal(unauthRes.statusCode, 401);

  const res = await request(app)
    .get('/api/leaderboard?timeframe=all_time')
    .set('Authorization', `Bearer ${studentToken}`);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);

  const data = res.body.data;
  assert.ok(Array.isArray(data.rankings));
  assert.ok(data.pagination);

  // Privacy protection check: NEVER expose email, password, or phone
  data.rankings.forEach((entry) => {
    assert.equal(entry.email, undefined, 'Email must NOT be exposed in leaderboard');
    assert.equal(entry.phone, undefined, 'Phone must NOT be exposed in leaderboard');
    assert.equal(entry.password_hash, undefined, 'Password hash must NOT be exposed');
    assert.ok(entry.student_name, 'Student display name must be present');
    assert.ok(typeof entry.rank === 'number');
    assert.ok(typeof entry.total_score === 'number');
  });

  // Current student standing should be highlighted
  assert.ok(data.current_user_rank);
  assert.equal(data.current_user_rank.is_current_student, true);
  assert.equal(data.current_user_rank.total_score, 140); // 100 + 40
});

test('Sprint 4 - 4.3: Leaderboard supports weekly timeframe filtering', async () => {
  const res = await request(app)
    .get('/api/leaderboard?timeframe=weekly')
    .set('Authorization', `Bearer ${studentToken}`);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.data.timeframe, 'weekly');
  assert.ok(res.body.data.week_range);
  assert.ok(res.body.data.week_range.start);
  assert.ok(res.body.data.week_range.end);
});

// ==========================================
// FEATURE 4.5: Admin Quiz Results Monitoring
// ==========================================

test('Sprint 4 - 4.5: Admin quiz monitoring endpoints strictly reject students', async () => {
  const studentAttemptRes = await request(app)
    .get('/api/admin/quiz-monitoring/attempts')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(studentAttemptRes.statusCode, 403);

  const studentMetricsRes = await request(app)
    .get('/api/admin/quiz-monitoring/metrics')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(studentMetricsRes.statusCode, 403);
});

test('Sprint 4 - 4.5: Admin monitoring metrics aggregate accurate database statistics', async () => {
  const res = await request(app)
    .get('/api/admin/quiz-monitoring/metrics')
    .set('Authorization', `Bearer ${adminToken}`);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);

  const m = res.body.data;
  assert.ok(typeof m.total_attempts === 'number');
  assert.ok(typeof m.average_score === 'number');
  assert.ok(typeof m.highest_score === 'number');
  assert.ok(typeof m.lowest_score === 'number');
  assert.ok(typeof m.total_participating_students === 'number');
  assert.ok(typeof m.pass_rate === 'number');
});

test('Sprint 4 - 4.5: Admin can search, filter, and paginate quiz attempts', async () => {
  // Filter by quiz_type=topic
  const res = await request(app)
    .get('/api/admin/quiz-monitoring/attempts?quiz_type=topic&page=1&limit=10')
    .set('Authorization', `Bearer ${adminToken}`);

  assert.equal(res.statusCode, 200);
  assert.ok(Array.isArray(res.body.data.attempts));
  assert.ok(res.body.data.pagination);

  // Search by student name
  const searchRes = await request(app)
    .get(`/api/admin/quiz-monitoring/attempts?search=Sprint4`)
    .set('Authorization', `Bearer ${adminToken}`);

  assert.equal(searchRes.statusCode, 200);
  assert.ok(searchRes.body.data.attempts.length >= 2);
  const att = searchRes.body.data.attempts[0];
  assert.ok(att.student.name.includes('Sprint4'));
  assert.ok(att.quiz.title);
  assert.ok(att.hierarchy.paper_title);
});

test('Sprint 4 - 4.5: Admin can view detailed attempt inspection with answers & explanations', async () => {
  const res = await request(app)
    .get(`/api/admin/quiz-monitoring/attempts/${testAttempt1._id}`)
    .set('Authorization', `Bearer ${adminToken}`);

  assert.equal(res.statusCode, 200);
  assert.equal(res.body.success, true);

  const { attempt, student, quiz, questions } = res.body.data;
  assert.equal(attempt._id.toString(), testAttempt1._id.toString());
  assert.equal(attempt.score, 100);
  assert.equal(student.email, testStudent.email);
  assert.equal(quiz.title, testQuiz1.title);

  // Check question review
  assert.ok(Array.isArray(questions));
  assert.equal(questions.length, 1);
  assert.equal(questions[0].student_choice, 'A');
  assert.equal(questions[0].correct_answer, 'A');
  assert.equal(questions[0].is_correct, true);
  assert.ok(questions[0].explanation.includes('ATP'));
});

test.after(async () => {
  if (mongoose.connection.readyState !== 0) {
    if (testStudent) {
      await Subscription.deleteMany({ student_id: testStudent._id });
      await Student.deleteMany({ _id: testStudent._id });
    }
    if (testAdmin) {
      await Admin.deleteMany({ _id: testAdmin._id });
    }
  }
});
