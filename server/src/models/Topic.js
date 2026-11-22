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

const topicSchema = new mongoose.Schema(
  {
    chapter_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Chapter',
      required: [true, 'Associated chapter is required'],
      index: true,
    },
    topic_no: {
      type: Number,
      required: [true, 'Topic number is required'],
      min: [1, 'Topic number must be at least 1'],
    },
    title: {
      type: String,
      required: [true, 'Topic title is required'],
      trim: true,
      maxlength: [180, 'Title cannot exceed 180 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    introduction: {
      type: String,
      default: '',
    },
    content_blocks: [contentBlockSchema],
    rich_content: {
      type: String,
      default: '',
    },
    video_title: {
      type: String,
      default: '',
    },
    youtube_url: {
      type: String,
      default: '',
    },
    youtube_video_id: {
      type: String,
      default: '',
    },
    video_thumbnail: {
      type: String,
      default: '',
    },
    is_free: {
      type: Boolean,
      default: true,
    },
    access_level: {
      type: String,
      enum: ['free', 'student', 'premium'],
      default: 'free',
    },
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

// Compound unique index ensuring unique topic numbers per chapter
topicSchema.index({ chapter_id: 1, topic_no: 1 }, { unique: true });
topicSchema.index({ status: 1, access_level: 1, is_free: 1 });

module.exports = mongoose.model('Topic', topicSchema);
