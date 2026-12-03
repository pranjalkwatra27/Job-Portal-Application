import mongoose from 'mongoose';

const candidateProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
      index: true,
    },
    headline: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      default: '',
    },
    location: {
      type: String,
      trim: true,
      default: '',
    },
    skills: {
      type: [String],
      index: true,
      default: [],
    },
    experienceYears: {
      type: Number,
      default: 0,
      min: 0,
    },
    expectedCtc: {
      type: Number,
      default: 0,
    },
    currentCtc: {
      type: Number,
      default: 0,
    },
    noticePeriod: {
      type: String,
      enum: ['Immediate', '15 Days', '30 Days', '45 Days', '60 Days', '90 Days'],
      default: '30 Days',
    },
    portfolioLinks: {
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      portfolio: { type: String, default: '' },
    },
    education: [
      {
        institution: { type: String, required: true },
        degree: { type: String, required: true },
        fieldOfStudy: { type: String, default: '' },
        startYear: { type: Number },
        endYear: { type: Number },
        grade: { type: String, default: '' },
      },
    ],
    experience: [
      {
        company: { type: String, required: true },
        role: { type: String, required: true },
        location: { type: String, default: '' },
        startDate: { type: String, default: '' },
        endDate: { type: String, default: '' },
        current: { type: Boolean, default: false },
        description: { type: String, default: '' },
      },
    ],
    resumes: [
      {
        filename: { type: String, required: true },
        originalName: { type: String, required: true },
        url: { type: String, required: true },
        size: { type: Number },
        mimeType: { type: String, default: 'application/pdf' },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    signalScore: {
      total: { type: Number, default: 35 },
      completeness: { type: Number, default: 20 },
      verifiedSkills: { type: Number, default: 5 },
      responsiveness: { type: Number, default: 10 },
      challengeProficiency: { type: Number, default: 0 },
    },
    verifiedSkills: [
      {
        skill: { type: String, required: true },
        verifiedAt: { type: Date, default: Date.now },
        sourceJobTitle: { type: String, default: 'Micro-Challenge' },
        score: { type: Number, default: 80 },
      },
    ],
    careerJournal: [
      {
        id: { type: String, required: true },
        company: { type: String, required: true },
        role: { type: String, required: true },
        stageReached: { type: String, default: 'applied' },
        outcome: { type: String, enum: ['active', 'offer', 'rejection', 'withdrawn'], default: 'active' },
        reflection: { type: String, required: true },
        learnings: [{ type: String }],
        loggedAt: { type: Date, default: Date.now },
      },
    ],
    isPublic: {
      type: Boolean,
      default: true,
    },
    showResumePublicly: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

candidateProfileSchema.methods.calculateSignalScore = function () {
  let completeness = 0;
  if (this.headline && this.headline.trim().length > 5) completeness += 6;
  if (this.bio && this.bio.trim().length > 15) completeness += 6;
  if (this.skills && this.skills.length >= 3) completeness += 6;
  if (this.education && this.education.length > 0) completeness += 4;
  if (this.experience && this.experience.length > 0) completeness += 4;
  if (this.resumes && this.resumes.length > 0) completeness += 4;
  completeness = Math.min(completeness, 30);

  const verifiedSkillsCount = this.verifiedSkills ? this.verifiedSkills.length : 0;
  const verifiedSkills = Math.min(verifiedSkillsCount * 10, 35);

  const responsiveness = 18;

  const challengesTaken = this.verifiedSkills?.length || 0;
  const challengeProficiency = Math.min(challengesTaken * 7.5, 15);

  const total = Math.min(Math.round(completeness + verifiedSkills + responsiveness + challengeProficiency), 100);

  this.signalScore = {
    total,
    completeness,
    verifiedSkills,
    responsiveness,
    challengeProficiency,
  };

  return this.signalScore;
};

candidateProfileSchema.pre('save', function (next) {
  this.calculateSignalScore();
  next();
});

export const CandidateProfile = mongoose.model('CandidateProfile', candidateProfileSchema);
