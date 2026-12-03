import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    company: {
      name: { type: String, required: true, trim: true },
      website: { type: String, default: '' },
      logoUrl: { type: String, default: '' },
      location: { type: String, default: '' },
      responsivenessScore: { type: Number, default: 98 },
      isLightsOn: { type: Boolean, default: true },
    },
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [150, 'Job title cannot exceed 150 characters'],
    },
    role: {
      type: String,
      required: true,
      trim: true,
    },
    department: {
      type: String,
      default: 'Engineering',
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
    },
    requirements: [
      {
        type: String,
      },
    ],
    responsibilities: [
      {
        type: String,
      },
    ],
    skills: {
      type: [String],
      required: true,
      index: true,
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true,
    },
    workMode: {
      type: String,
      enum: ['Remote', 'Hybrid', 'On-site'],
      default: 'Hybrid',
      index: true,
    },
    minExp: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    maxExp: {
      type: Number,
      default: 5,
    },
    ctcRange: {
      min: { type: Number, required: [true, 'Minimum salary is required'] },
      max: { type: Number, required: [true, 'Maximum salary is required'] },
      currency: { type: String, default: 'INR' },
      isPublic: { type: Boolean, default: true },
    },
    marketFairness: {
      median: { type: Number, default: 0 },
      status: {
        type: String,
        enum: ['fair', 'above_market', 'below_market', 'calculating'],
        default: 'fair',
      },
      percentile: { type: Number, default: 50 },
    },
    slaDays: {
      type: Number,
      default: 7,
      min: 1,
      max: 30,
    },
    challenge: {
      enabled: { type: Boolean, default: false },
      title: { type: String, default: '' },
      description: { type: String, default: '' },
      timeLimitMinutes: { type: Number, default: 20 },
      type: {
        type: String,
        enum: ['mcq', 'short_answer', 'code'],
        default: 'mcq',
      },
      passPercentage: { type: Number, default: 60 },
      questions: [
        {
          id: { type: String, default: () => `q_${Date.now()}` },
          question: { type: String, default: '' },
          prompt: { type: String, default: '' },
          options: [{ type: String }],
          correctOption: { type: Number, default: 0 },
          codeSnippet: { type: String, default: '' },
          points: { type: Number, default: 10 },
        },
      ],
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'closed', 'paused'],
      default: 'active',
      index: true,
    },
    deadline: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

jobSchema.index({ role: 1, location: 1, minExp: 1 });
jobSchema.index({ status: 1, createdAt: -1 });
jobSchema.index({ 'ctcRange.min': 1, 'ctcRange.max': 1 });
jobSchema.index(
  { title: 'text', description: 'text', role: 'text', skills: 'text' },
  { weights: { title: 10, role: 8, skills: 6, description: 1 } }
);

export const Job = mongoose.model('Job', jobSchema);
