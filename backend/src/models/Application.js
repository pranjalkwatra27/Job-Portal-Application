import mongoose from 'mongoose';

export const STAGE_FLOW = {
  applied: ['screening', 'shortlisted', 'rejected'],
  screening: ['shortlisted', 'rejected'],
  shortlisted: ['interview', 'rejected'],
  interview: ['offered', 'rejected'],
  offered: ['hired', 'rejected'],
  hired: [],
  rejected: [],
};

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
      index: true,
    },
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    resumeUrl: {
      type: String,
      required: [true, 'Resume is required for application'],
    },
    resumeFilename: {
      type: String,
    },
    coverNote: {
      type: String,
      trim: true,
      default: '',
    },
    stage: {
      type: String,
      enum: ['applied', 'screening', 'shortlisted', 'interview', 'offered', 'hired', 'rejected'],
      default: 'applied',
      index: true,
    },
    stageHistory: [
      {
        stage: {
          type: String,
          enum: ['applied', 'screening', 'shortlisted', 'interview', 'offered', 'hired', 'rejected'],
          required: true,
        },
        changedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        actorName: {
          type: String,
          default: 'System',
        },
        actorRole: {
          type: String,
          default: 'recruiter',
        },
        changedAt: {
          type: Date,
          default: Date.now,
        },
        note: {
          type: String,
          default: '',
        },
      },
    ],
    challengeSubmission: {
      completed: { type: Boolean, default: false },
      score: { type: Number, default: 0 },
      maxScore: { type: Number, default: 0 },
      percentage: { type: Number, default: 0 },
      passed: { type: Boolean, default: false },
      timeTakenMinutes: { type: Number, default: 0 },
      completedAt: { type: Date },
      answers: [
        {
          questionId: String,
          question: String,
          selectedOption: Number,
          correctOption: Number,
          isCorrect: Boolean,
          pointsAwarded: Number,
        },
      ],
    },
    matchAnalysis: {
      score: { type: Number, default: 70 },
      matchingSkills: [{ type: String }],
      missingSkills: [{ type: String }],
      experienceFit: {
        type: String,
        enum: ['Exact Fit', 'Strong Fit', 'Growth Opportunity', 'Overqualified'],
        default: 'Strong Fit',
      },
      salaryFit: { type: String, default: 'Within Budget' },
      summary: { type: String, default: '' },
    },
    slaDays: {
      type: Number,
      default: 7,
    },
    slaDeadline: {
      type: Date,
      index: true,
    },
    slaBreached: {
      type: Boolean,
      default: false,
      index: true,
    },
    lastRecruiterActivityAt: {
      type: Date,
      default: Date.now,
    },
    interviewSlots: [
      {
        date: { type: String, required: true },
        startTime: { type: String, required: true },
        endTime: { type: String, required: true },
        location: { type: String, default: 'Google Meet / Video Room' },
        timezone: { type: String, default: 'IST (UTC+5:30)' },
        selected: { type: Boolean, default: false },
      },
    ],
    selectedInterviewSlot: {
      date: String,
      startTime: String,
      endTime: String,
      location: String,
      timezone: String,
      bookedAt: Date,
    },
    blindMasked: {
      type: Boolean,
      default: false,
    },
    recruiterNotes: [
      {
        author: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
        },
        authorName: {
          type: String,
          default: 'Recruiter',
        },
        note: {
          type: String,
          required: true,
        },
        createdAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  }
);

applicationSchema.index({ jobId: 1, candidateId: 1 }, { unique: true });

applicationSchema.pre('save', function (next) {
  if (!this.slaDeadline && this.isNew) {
    const days = this.slaDays || 7;
    const deadline = new Date(this.createdAt || Date.now());
    deadline.setDate(deadline.getDate() + days);
    this.slaDeadline = deadline;
  }
  next();
});

applicationSchema.methods.canTransitionTo = function (nextStage) {
  if (this.stage === nextStage) return true;
  const allowed = STAGE_FLOW[this.stage] || [];
  return allowed.includes(nextStage);
};

export const Application = mongoose.model('Application', applicationSchema);
