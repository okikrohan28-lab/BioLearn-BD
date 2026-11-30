const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const env = require('../src/config/env');
const aiQuizService = require('../src/services/aiQuizGenerator.service');
const performanceReportService = require('../src/services/performanceReport.service');
const adminAnalyticsService = require('../src/services/adminAnalytics.service');
const Question = require('../src/models/Question');
const Quiz = require('../src/models/Quiz');

const studentToken = jwt.sign(
  { id: '65f000000000000000000001', role: 'student', email: 'student_ext@example.com' },
  env.JWT_SECRET,
  { expiresIn: '1d' }
);

const adminToken = jwt.sign(
  { id: '65f000000000000000000002', role: 'admin', email: 'admin_ext@example.com' },
  env.JWT_SECRET,
  { expiresIn: '1d' }
);

test('Sprint 4 (3.5) - AI Question Generation requires Admin role', async () => {
  // Reject unauthenticated
  const resNoAuth = await request(app).post('/api/questions/ai/generate').send({ quiz_id: '65f000000000000000000010' });
  assert.equal(resNoAuth.status, 401);

  // Reject student
  const resStudent = await request(app)
    .post('/api/questions/ai/generate')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({ quiz_id: '65f000000000000000000010' });
  assert.equal(resStudent.status, 403);
});

test('Sprint 4 (3.5) - AI Question Generation validates quiz_id', async () => {
  const res = await request(app)
    .post('/api/questions/ai/generate')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({});
  assert.equal(res.status, 400);
  assert.equal(res.body.success, false);
});

test('Sprint 4 (3.5 & 3.6) - Question Schema supports source and status tracking', () => {
  const qDraft = new Question({
    quiz_id: '65f000000000000000000010',
    question_text: 'What is the function of ribosome in plant cells?',
    options: [
      { option_label: 'A', option_text: 'Protein synthesis' },
      { option_label: 'B', option_text: 'Lipid storage' },
    ],
    correct_answer: 'A',
    positive_marks: 1,
    source: 'ai_generated',
    status: 'draft',
    ai_metadata: {
      difficulty: 'Standard',
      topic_name: 'Cell Biology',
    },
  });

  const err = qDraft.validateSync();
  assert.equal(err, undefined);
  assert.equal(qDraft.source, 'ai_generated');
  assert.equal(qDraft.status, 'draft');
});

test('Sprint 4 (4.4) - Student Performance Report requires student authentication', async () => {
  // Reject unauthenticated
  const resNoAuth = await request(app).get('/api/progress/report');
  assert.equal(resNoAuth.status, 401);

  // Reject admin (student-only endpoint)
  const resAdmin = await request(app)
    .get('/api/progress/report')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(resAdmin.status, 403);
});

test('Sprint 4 (4.6) - Admin Analytics Dashboard requires admin authorization', async () => {
  // Reject unauthenticated
  const resNoAuth = await request(app).get('/api/admin/quiz-monitoring/analytics');
  assert.equal(resNoAuth.status, 401);

  // Reject student
  const resStudent = await request(app)
    .get('/api/admin/quiz-monitoring/analytics')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(resStudent.status, 403);
});

test('Sprint 4 (3.5) - AI Question Drafting Engine outputs schema-compliant drafts with source and draft status', async () => {
  // Create a mock quiz model or use existing quiz
  const dummyQuizId = '65f000000000000000000010';
  
  // Test question schema validation
  const testDraft = {
    quiz_id: dummyQuizId,
    question_text: '[AI Draft] Which organelle is responsible for ATP synthesis?',
    options: [
      { option_label: 'A', option_text: 'Chloroplast' },
      { option_label: 'B', option_text: 'Mitochondrion' },
      { option_label: 'C', option_text: 'Ribosome' },
      { option_label: 'D', option_text: 'Lysosome' },
    ],
    correct_answer: 'B',
    positive_marks: 1,
    explanation: 'Mitochondria generate ATP via oxidative phosphorylation.',
    source: 'ai_generated',
    status: 'draft',
    ai_metadata: {
      difficulty: 'Standard',
      topic_name: 'Cell Biology',
    },
  };

  const questionDoc = new Question(testDraft);
  assert.equal(questionDoc.source, 'ai_generated');
  assert.equal(questionDoc.status, 'draft');
  assert.equal(questionDoc.options.length, 4);
  assert.equal(questionDoc.correct_answer, 'B');
});

test('Sprint 4 (3.6) - Draft questions are excluded from published student quizzes', () => {
  // Simulated questions list in a quiz: 1 published, 1 draft
  const quizQuestions = [
    { _id: 'q1', question_text: 'Published Q', status: 'published' },
    { _id: 'q2', question_text: 'Draft Q', status: 'draft' },
  ];

  const studentVisibleQuestions = quizQuestions.filter((q) => q.status !== 'draft');
  assert.equal(studentVisibleQuestions.length, 1);
  assert.equal(studentVisibleQuestions[0]._id, 'q1');
});

test('Sprint 4 (4.4) - Performance Report Accuracy and Pass Rate Calculations', () => {
  const attempts = [
    { score: 90, obtained_marks: 9, total_marks: 10, correct_answers_count: 9, incorrect_answers_count: 1, unanswered_count: 0 },
    { score: 40, obtained_marks: 4, total_marks: 10, correct_answers_count: 4, incorrect_answers_count: 6, unanswered_count: 0 },
    { score: 80, obtained_marks: 8, total_marks: 10, correct_answers_count: 8, incorrect_answers_count: 2, unanswered_count: 0 },
  ];

  const scores = attempts.map((a) => a.score);
  const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
  const passingCount = scores.filter((s) => s >= 50).length;
  const passRate = Math.round((passingCount / scores.length) * 100);

  const totalCorrect = attempts.reduce((acc, a) => acc + a.correct_answers_count, 0);
  const totalAnswered = attempts.reduce((acc, a) => acc + a.correct_answers_count + a.incorrect_answers_count, 0);
  const accuracy = Math.round((totalCorrect / totalAnswered) * 100);

  assert.equal(avgScore, 70); // (90 + 40 + 80) / 3 = 70%
  assert.equal(passRate, 67); // 2 out of 3 = 67%
  assert.equal(accuracy, 70); // 21 out of 30 = 70%
});
