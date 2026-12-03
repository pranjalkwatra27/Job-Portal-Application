import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,})+$/, 'Please provide a valid email'],
    },
    username: {
      type: String,
      unique: true,
      sparse: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
    },
    role: {
      type: String,
      enum: ['candidate', 'recruiter', 'admin'],
      default: 'candidate',
      index: true,
    },
    company: {
      name: { type: String, trim: true },
      website: { type: String, trim: true },
      location: { type: String, trim: true },
      logoUrl: { type: String, trim: true },
      bio: { type: String, trim: true },
      responsivenessScore: { type: Number, default: 98, min: 0, max: 100 },
      isLightsOn: { type: Boolean, default: true },
    },
    recruiterVerification: {
      status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'approved',
      },
      documentFilename: { type: String, default: '' },
      documentOriginalName: { type: String, default: '' },
      submittedAt: { type: Date },
      reviewedAt: { type: Date },
      reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      rejectionReason: { type: String, default: '' },
    },
    avatarUrl: {
      type: String,
      default: '',
    },
    savedJobs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
      },
    ],
    onboardingCompleted: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: function (doc, ret) {
        delete ret.passwordHash;
        if (ret.recruiterVerification) {
          delete ret.recruiterVerification.documentFilename;
        }
        return ret;
      },
    },
  }
);

userSchema.pre('save', function (next) {
  if (!this.username && this.email) {
    const base = this.email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    this.username = `${base}-${Math.floor(100 + Math.random() * 900)}`;
  }
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.passwordHash);
};

userSchema.statics.hashPassword = async function (plainPassword) {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(plainPassword, salt);
};

export const User = mongoose.model('User', userSchema);
