const mongoose = require('mongoose');

const contentBlockSchema = new mongoose.Schema(
  {
    block_type: {
      type: String,
      enum: ['heading', 'subheading', 'paragraph', 'image', 'list', 'table', 'note'],
      default: 'paragraph',
    },
    content: { type: String, default: '' },
    image_url: { type: String, default: '' },
    image_caption: { type: String, default: '' },
    list_items: [{ type: String }],
    table_headers: [{ type: String }],
    table_rows: [[{ type: String }]],
    order: { type: Number, default: 0 },
  },
  { _id: true }
);

const subtopicSchema = new mongoose.Schema(
  {
    topic_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Topic',
      required: [true, 'Associated topic is required'],
      index: true,
    },
    subtopic_no: {
      type: Number,
      required: [true, 'Subtopic number is required'],
      min: [1, 'Subtopic number must be at least 1'],
    },
    title: {
      type: String,
      required: [true, 'Subtopic title is required'],
      trim: true,
      maxlength: [180, 'Title cannot exceed 180 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    content_blocks: [contentBlockSchema],
    status: {
      type: String,
      enum: ['published', 'draft', 'archived'],
      default: 'published',
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Compound unique index ensuring unique subtopic numbers per topic
subtopicSchema.index({ topic_id: 1, subtopic_no: 1 }, { unique: true });

module.exports = mongoose.model('Subtopic', subtopicSchema);
