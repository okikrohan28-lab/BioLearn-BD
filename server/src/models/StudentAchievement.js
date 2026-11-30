const mongoose = require('mongoose');

const studentAchievementSchema = new mongoose.Schema(
  {
    student_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student ID is required'],
      index: true,
    },
    badge_id: {
      type: String,
      required: [true, 'Badge ID is required'],
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    icon: {
      type: String,
      default: 'award',
    },
    category: {
      type: String,
      enum: ['quiz', 'score', 'milestone', 'challenge', 'chapter'],
      default: 'quiz',
    },
    earned_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Compound unique index ensuring no duplicate badge per student
studentAchievementSchema.index({ student_id: 1, badge_id: 1 }, { unique: true });

module.exports = mongoose.model('StudentAchievement', studentAchievementSchema);
