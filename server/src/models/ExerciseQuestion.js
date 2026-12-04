const mongoose = require('mongoose');

const exerciseOptionSchema = new mongoose.Schema(
  {
    option_label: {
      type: String,
      required: true,
      trim: true,
    },
    option_text: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: false }
);

const exerciseQuestionSchema = new mongoose.Schema(
  {
    topic_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: [true, 'Associated topic is required'],
      index: true,
    },
    subtopic_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Subtopic',
      default: null,
      index: true,
    },
    question_text: {
      type: String,
      required: [true, 'Question text is required'],
      trim: true,
    },
    options: {
      type: [exerciseOptionSchema],
      validate: {
        validator: function (opts) {
          return Array.isArray(opts) && opts.length >= 2;
        },
        message: 'At least 2 options are required for an exercise question',
      },
    },
    correct_answer: {
      type: String,
      required: [true, 'Correct answer option label is required'],
      trim: true,
      select: false, // Protected: Never exposed to students before submission
    },
    positive_marks: {
      type: Number,
      default: 1,
      min: [0, 'Marks cannot be negative'],
    },
    explanation: {
      type: String,
      trim: true,
      default: '',
    },
    order: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['published', 'draft'],
      default: 'published',
    },
  },
  {
    timestamps: true,
  }
);

exerciseQuestionSchema.index({ topic_id: 1, order: 1 });
exerciseQuestionSchema.index({ topic_id: 1, status: 1 });

module.exports = mongoose.model('ExerciseQuestion', exerciseQuestionSchema);
