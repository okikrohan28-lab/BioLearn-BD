const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

const app = require('../src/app');
const env = require('../src/config/env');
const Student = require('../src/models/Student');
const Admin = require('../src/models/Admin');
const Resource = require('../src/models/Resource');
const Question = require('../src/models/Question');
const ExerciseQuestion = require('../src/models/ExerciseQuestion');
const WeeklyChallenge = require('../src/models/WeeklyChallenge');
const Topic = require('../src/models/Topic');
const Quiz = require('../src/models/Quiz');
const Subscription = require('../src/models/Subscription');
const QuizAttempt = require('../src/models/QuizAttempt');
const { extractYoutubeId, getYoutubeThumbnail } = require('../src/utils/youtube');
const { fileFilter } = require('../src/middleware/upload.middleware');

let testStudentId = null;
let testAdminId = null;

test.before(async () => {
  if (mongoose.connection.readyState === 0) {
    await mongoose.connect(env.MONGODB_URI);
  }

  const student = await Student.create({
    name: 'Corrections Test Student',
    email: `corr_stud_${Date.now()}@example.com`,
    password_hash: 'test_hashed_pwd',
    status: 'active',
  });
  testStudentId = student._id.toString();

  const admin = await Admin.create({
    name: 'Corrections Test Admin',
    email: `corr_admin_${Date.now()}@biolearnbd.com`,
    password_hash: 'test_hashed_pwd',
    role: 'admin',
  });
  testAdminId = admin._id.toString();
});

test.after(async () => {
  try {
    if (testStudentId) await Student.findByIdAndDelete(testStudentId);
    if (testAdminId) await Admin.findByIdAndDelete(testAdminId);
  } catch (e) {
    // ignore
  } finally {
    await mongoose.disconnect();
  }
});

const createAdminToken = (role = 'admin') => {
  return jwt.sign(
    { id: testAdminId || '507f1f77bcf86cd799439011', role, email: 'admin@biolearn.edu.bd' },
    env.JWT_SECRET || 'testsecret',
    { expiresIn: '1h' }
  );
};

const createStudentToken = () => {
  return jwt.sign(
    { id: testStudentId || '507f1f77bcf86cd799439012', role: 'student', email: 'student@biolearn.edu.bd' },
    env.JWT_SECRET || 'testsecret',
    { expiresIn: '1h' }
  );
};

test('Corrections Part 1.1 & 1.5 - Admin Premium and Subscription Route Protection', async () => {
  // Non-authenticated user should be blocked from GET /api/subscriptions
  const unauthRes = await request(app).get('/api/subscriptions');
  assert.equal(unauthRes.status, 401, 'Unauthenticated request to /api/subscriptions must return 401');

  // Student should be forbidden from accessing admin subscriptions endpoint
  const studentToken = createStudentToken();
  const studentRes = await request(app)
    .get('/api/subscriptions')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(studentRes.status, 403, 'Student access to /api/subscriptions must return 403 Forbidden');
});

test('Corrections Part 1.4 - Bulk Question Creation Endpoint Authorization & Validation', async () => {
  const adminToken = createAdminToken();
  const studentToken = createStudentToken();

  // Student forbidden
  const studentRes = await request(app)
    .post('/api/questions/bulk')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({ quiz_id: '507f1f77bcf86cd799439013', questions: [] });
  assert.equal(studentRes.status, 403, 'Student must not be allowed to bulk create questions');

  // Admin validation error when questions array is missing or empty
  const emptyRes = await request(app)
    .post('/api/questions/bulk')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ quiz_id: '507f1f77bcf86cd799439013', questions: [] });
  assert.equal(emptyRes.status, 400, 'Empty questions array must return 400 Bad Request');
  assert.match(emptyRes.body.message, /at least one question/i);

  // Missing quiz_id validation
  const noQuizRes = await request(app)
    .post('/api/questions/bulk')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({ questions: [{ question_text: 'Sample?' }] });
  assert.equal(noQuizRes.status, 400, 'Missing quiz_id must return 400 Bad Request');
});

test('Corrections Part 1.3 - Learning Resource Upload Middleware Filter & Restrictions', () => {
  // Test PDF allowed
  let allowedPdf = false;
  fileFilter({}, { originalname: 'botany-notes.pdf', mimetype: 'application/pdf' }, (err, allow) => {
    allowedPdf = allow && !err;
  });
  assert.equal(allowedPdf, true, 'PDF documents must be accepted');

  // Test DOC and DOCX allowed
  let allowedDoc = false;
  fileFilter({}, { originalname: 'zoology-syllabus.docx', mimetype: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }, (err, allow) => {
    allowedDoc = allow && !err;
  });
  assert.equal(allowedDoc, true, 'DOCX documents must be accepted');

  // Test JPEG and PNG allowed
  let allowedImage = false;
  fileFilter({}, { originalname: 'plant-cell.png', mimetype: 'image/png' }, (err, allow) => {
    allowedImage = allow && !err;
  });
  assert.equal(allowedImage, true, 'PNG images must be accepted');

  // Test Executable / Disallowed File Rejected
  let rejectedExe = false;
  fileFilter({}, { originalname: 'malware.exe', mimetype: 'application/x-msdownload' }, (err, allow) => {
    if (err || !allow) rejectedExe = true;
  });
  assert.equal(rejectedExe, true, 'Executable or disallowed extensions must be rejected');
});

test('Corrections Part 1.3 - Resource Schema Supports Upload Fields and Enums', () => {
  const resource = new Resource({
    topic_id: '507f1f77bcf86cd799439014',
    title: 'Cell Division Diagram',
    resource_type: 'diagram',
    file_url: '/uploads/resources/diagram-1234.png',
    file_name: 'diagram.png',
    file_type: 'image/png',
    file_size: 1048576,
  });

  assert.equal(resource.resource_type, 'diagram');
  assert.equal(resource.file_url, '/uploads/resources/diagram-1234.png');
  assert.equal(resource.file_name, 'diagram.png');
  assert.equal(resource.file_size, 1048576);
});

test('W3Schools Feature - ExerciseQuestion Model Schema Validation', () => {
  const ex = new ExerciseQuestion({
    topic_id: '507f1f77bcf86cd799439014',
    question_text: 'What organelle is known as the powerhouse of the cell?',
    options: [
      { option_label: 'A', option_text: 'Nucleus' },
      { option_label: 'B', option_text: 'Mitochondria' },
      { option_label: 'C', option_text: 'Ribosome' },
      { option_label: 'D', option_text: 'Golgi Apparatus' },
    ],
    correct_answer: 'B',
    explanation: 'Mitochondria generate most of the chemical energy needed by the cell (ATP).',
    positive_marks: 1,
  });

  assert.equal(ex.question_text, 'What organelle is known as the powerhouse of the cell?');
  assert.equal(ex.options.length, 4);
  assert.equal(ex.correct_answer, 'B');
  assert.equal(ex.positive_marks, 1);
});

test('W3Schools Feature - YouTube ID and Fallback Thumbnail Extraction', () => {
  const url1 = 'https://www.youtube.com/watch?v=dQw4w9WgXcQ';
  const id1 = extractYoutubeId(url1);
  assert.equal(id1, 'dQw4w9WgXcQ');
  assert.equal(getYoutubeThumbnail(url1), 'https://img.youtube.com/vi/dQw4w9WgXcQ/hqdefault.jpg');

  const url2 = 'https://youtu.be/abc123XYZ00';
  assert.equal(extractYoutubeId(url2), 'abc123XYZ00');

  // Custom thumbnail takes precedence
  assert.equal(
    getYoutubeThumbnail(url1, 'https://example.com/custom.png'),
    'https://example.com/custom.png'
  );
});

test('W3Schools Feature - Exercise Management Route Protection', async () => {
  const studentToken = createStudentToken();

  // Student forbidden from creating exercise questions
  const res = await request(app)
    .post('/api/exercises')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({
      topic_id: '507f1f77bcf86cd799439014',
      question_text: 'Sample test?',
    });

  assert.equal(res.status, 403, 'Students cannot create exercise questions');
});

test('Free User Access - View Exercise Questions & Protect Answer Checking Submission', async () => {
  // Free guest visitor can view exercise questions without correct_answer or explanation
  const guestGet = await request(app).get('/api/exercises/topic/507f1f77bcf86cd799439014');
  assert.equal(guestGet.status, 200, 'Free visitors must be able to view topic MCQ exercise questions');
  if (Array.isArray(guestGet.body.data) && guestGet.body.data.length > 0) {
    const firstQ = guestGet.body.data[0];
    assert.equal(firstQ.correct_answer, undefined, 'Free visitor must not receive correct_answer');
    assert.equal(firstQ.explanation, undefined, 'Free visitor must not receive explanation before checking');
  }

  // Answer checking endpoint requires authenticated student account
  const unauthSubmit = await request(app)
    .post('/api/exercises/topic/507f1f77bcf86cd799439014/submit')
    .send({ answers: [] });
  assert.equal(unauthSubmit.status, 401, 'Unauthenticated POST /api/exercises/topic/:topicId/submit must return 401');

  // Authenticated student can access exercises endpoint
  const studentToken = createStudentToken();
  const studentGet = await request(app)
    .get('/api/exercises/topic/507f1f77bcf86cd799439014')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(studentGet.status, 200);
});

test('Bug Fixes Part 6 - Admin Role Normalization for superadmin and content_manager', async () => {
  const superadminToken = createAdminToken('superadmin');

  // An admin-only route like /api/subscriptions should allow superadmin through normalization
  const res = await request(app)
    .get('/api/subscriptions')
    .set('Authorization', `Bearer ${superadminToken}`);
  assert.notEqual(res.status, 403, 'superadmin role must normalize to admin without 403 Access denied');
});

test('Bug Fixes Part 7 - Curriculum Progress API Endpoint Protection and Payload', async () => {
  // Unauthenticated blocked
  const unauthRes = await request(app).get('/api/catalogue/curriculum-progress');
  assert.equal(unauthRes.status, 401, 'Unauthenticated curriculum-progress must return 401');

  // Student forbidden
  const studentToken = createStudentToken();
  const studentRes = await request(app)
    .get('/api/catalogue/curriculum-progress')
    .set('Authorization', `Bearer ${studentToken}`);
  assert.equal(studentRes.status, 403, 'Student access to curriculum-progress must return 403');

  // Admin allowed and returns proper structure
  const adminToken = createAdminToken();
  const adminRes = await request(app)
    .get('/api/catalogue/curriculum-progress')
    .set('Authorization', `Bearer ${adminToken}`);
  assert.equal(adminRes.status, 200, 'Admin must receive 200 OK from curriculum-progress');
  assert.ok(adminRes.body.data, 'Response should contain data object');
  assert.ok(adminRes.body.data.overview, 'Should contain overview object');
  assert.ok('totalPapers' in adminRes.body.data.overview, 'Should contain totalPapers');
  assert.ok('totalChapters' in adminRes.body.data.overview, 'Should contain totalChapters');
  assert.ok('totalTopics' in adminRes.body.data.overview, 'Should contain totalTopics');
  assert.ok('completionPercentage' in adminRes.body.data.overview, 'Should contain completionPercentage');
  assert.ok(Array.isArray(adminRes.body.data.papers), 'Should contain papers array');
});

test('Final Fixes Part 1.3 - Weekly Challenge Question Management & 0-Question Student Filtering', async () => {
  const adminToken = createAdminToken();
  const studentToken = createStudentToken();

  // 1. Admin creates a challenge without questions
  const chRes = await request(app)
    .post('/api/challenges')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      title: 'Automated Test Weekly Challenge',
      description: 'Testing question authoring and student visibility gating',
      duration_minutes: 25,
      total_marks: 10,
      start_date: new Date(Date.now() - 3600000), // started 1h ago
      end_date: new Date(Date.now() + 86400000),  // ends in 1 day
      is_premium_only: true,
      status: 'published',
    });
  assert.equal(chRes.status, 201);
  const challengeId = chRes.body.data._id;

  try {
    // 2. Since it has 0 questions, students must NOT see this published challenge
    const studentListRes = await request(app)
      .get('/api/challenges')
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(studentListRes.status, 200);
    const visibleToStudent = (studentListRes.body.data || []).some((c) => c._id.toString() === challengeId.toString());
    assert.equal(visibleToStudent, false, '0-question published challenge must NOT be visible to students');

    // 3. Admin can view it in the challenge list with question_count === 0
    const adminListRes = await request(app)
      .get('/api/challenges')
      .set('Authorization', `Bearer ${adminToken}`);
    const adminChallenge = (adminListRes.body.data || []).find((c) => c._id.toString() === challengeId.toString());
    assert.ok(adminChallenge, 'Challenge should be visible to admin');
    assert.equal(adminChallenge.question_count, 0, 'Initial question_count must be 0');

    // 4. Admin adds a question to this challenge
    const addQRes = await request(app)
      .post(`/api/challenges/${challengeId}/questions`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        question_text: 'What is the primary function of ribosomes?',
        options: [
          { option_label: 'A', option_text: 'Protein synthesis' },
          { option_label: 'B', option_text: 'Lipid synthesis' },
          { option_label: 'C', option_text: 'ATP production' },
          { option_label: 'D', option_text: 'DNA replication' },
        ],
        correct_answer: 'A',
        positive_marks: 2,
        explanation: 'Ribosomes are the cellular machinery responsible for synthesizing proteins.',
      });
    assert.equal(addQRes.status, 201, 'Admin must be able to add a question to challenge');
    const questionId = addQRes.body.data._id;

    // 5. Admin retrieves challenge questions
    const qListRes = await request(app)
      .get(`/api/challenges/${challengeId}/questions`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(qListRes.status, 200);
    assert.equal(qListRes.body.data.length, 1);
    assert.equal(qListRes.body.data[0].correct_answer, 'A', 'Admin should receive correct_answer');

    // 6. Now that it has a question, it MUST be visible to students
    const studentListWithQ = await request(app)
      .get('/api/challenges')
      .set('Authorization', `Bearer ${studentToken}`);
    const nowVisible = (studentListWithQ.body.data || []).some((c) => c._id.toString() === challengeId.toString());
    assert.equal(nowVisible, true, 'Challenge with questions must become visible to students');

    // 7. Admin updates and deletes the question
    const updateQRes = await request(app)
      .put(`/api/challenges/${challengeId}/questions/${questionId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ positive_marks: 3 });
    assert.equal(updateQRes.status, 200);

    const delQRes = await request(app)
      .delete(`/api/challenges/${challengeId}/questions/${questionId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(delQRes.status, 200);
  } finally {
    // Cleanup
    await request(app)
      .delete(`/api/challenges/${challengeId}`)
      .set('Authorization', `Bearer ${adminToken}`);
  }
});

test('Final Fixes Part 3 - Topic Access Control: Public, Registered Student, and Premium Tiers', async () => {
  const studentToken = createStudentToken();

  // Find a topic in DB
  const topic = await Topic.findOne();
  if (!topic) return;

  const originalAccessLevel = topic.access_level;
  const originalIsFree = topic.is_free;

  try {
    // Case 1: Topic with access_level: 'student' (free registered students only)
    topic.access_level = 'student';
    topic.is_free = false;
    await topic.save();

    // Guest without login gets 401 with requires_login: true and is_premium: false
    const guestRes = await request(app).get(`/api/topics/${topic._id}`);
    assert.equal(guestRes.status, 401);
    assert.equal(guestRes.body.requires_login, true);
    assert.equal(guestRes.body.is_premium, false);
    assert.match(guestRes.body.message, /Log in to your BioLearn BD account/i);

    // Authenticated student gets 200 OK
    const studentRes = await request(app)
      .get(`/api/topics/${topic._id}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(studentRes.status, 200, 'Registered free student must have access to student-tier topics');

    // Case 2: Topic with access_level: 'premium'
    topic.access_level = 'premium';
    await topic.save();

    // Free student without active subscription gets 403 Forbidden with is_premium: true
    const freeSubRes = await request(app)
      .get(`/api/topics/${topic._id}`)
      .set('Authorization', `Bearer ${studentToken}`);
    assert.equal(freeSubRes.status, 403);
    assert.equal(freeSubRes.body.is_premium, true);
    assert.match(freeSubRes.body.message, /active BioLearn BD Premium subscription/i);
  } finally {
    topic.access_level = originalAccessLevel;
    topic.is_free = originalIsFree;
    await topic.save();
  }
});

test('Final Fixes Part 1.2 - Batch Question Creation for Weekly Challenges', async () => {
  const adminToken = createAdminToken();

  const chRes = await request(app)
    .post('/api/challenges')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      title: 'Batch Question Creation Test Challenge',
      description: 'Testing bulk question creation',
      duration_minutes: 20,
      total_marks: 0,
      start_date: new Date(Date.now() - 10000),
      end_date: new Date(Date.now() + 86400000),
      is_premium_only: false,
      status: 'published',
    });
  assert.equal(chRes.status, 201);
  const challengeId = chRes.body.data._id;

  try {
    const bulkRes = await request(app)
      .post(`/api/challenges/${challengeId}/questions/bulk`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        questions: [
          {
            question_text: 'Batch Question 1?',
            options: [
              { option_label: 'A', option_text: 'Opt A1' },
              { option_label: 'B', option_text: 'Opt B1' },
            ],
            correct_answer: 'A',
            positive_marks: 2,
            explanation: 'Explanation 1',
          },
          {
            question_text: 'Batch Question 2?',
            options: [
              { option_label: 'A', option_text: 'Opt A2' },
              { option_label: 'B', option_text: 'Opt B2' },
            ],
            correct_answer: 'B',
            positive_marks: 3,
            explanation: 'Explanation 2',
          },
        ],
      });
    assert.equal(bulkRes.status, 201);
    assert.equal(bulkRes.body.data.length, 2);

    const questionsRes = await request(app)
      .get(`/api/challenges/${challengeId}/questions`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(questionsRes.status, 200);
    assert.equal(questionsRes.body.data.length, 2);
  } finally {
    await request(app)
      .delete(`/api/challenges/${challengeId}`)
      .set('Authorization', `Bearer ${adminToken}`);
  }
});

test('Final Fixes Part 2.2 - Already-Attempted Quiz Returns 409 Conflict with attempt_id', async () => {
  const studentToken = createStudentToken();

  // Find a published topic quiz
  const quiz = await Quiz.findOne({ quiz_type: 'topic', status: 'published' });
  if (!quiz) return;

  // Create an existing submitted attempt
  const existingAttempt = await QuizAttempt.create({
    student_id: testStudentId,
    quiz_id: quiz._id,
    status: 'submitted',
    total_marks: quiz.total_marks || 10,
    obtained_marks: 8,
    score: 80,
  });

  try {
    const res = await request(app)
      .get(`/api/quizzes/${quiz._id}/start`)
      .set('Authorization', `Bearer ${studentToken}`);

    assert.equal(res.status, 409, 'Duplicate start must return 409 Conflict');
    assert.equal(res.body.already_attempted, true);
    assert.equal(res.body.attempt_id.toString(), existingAttempt._id.toString());
  } finally {
    await QuizAttempt.findByIdAndDelete(existingAttempt._id);
  }
});



