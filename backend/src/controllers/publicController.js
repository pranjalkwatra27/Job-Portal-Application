import { User } from '../models/User.js';
import { CandidateProfile } from '../models/CandidateProfile.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPublicProfile = asyncHandler(async (req, res) => {
  const { username } = req.params;

  const user = await User.findOne({ username: username.toLowerCase() }).select('name username avatarUrl role createdAt');
  if (!user || user.role !== 'candidate') {
    return res.status(404).json({ success: false, message: 'Public candidate profile not found.' });
  }

  const profile = await CandidateProfile.findOne({ userId: user._id });
  if (!profile || !profile.isPublic) {
    return res.status(404).json({
      success: false,
      message: 'This candidate profile is private or not published.',
    });
  }

  profile.calculateSignalScore();

  res.status(200).json({
    success: true,
    candidate: {
      name: user.name,
      username: user.username,
      avatarUrl: user.avatarUrl,
      headline: profile.headline,
      bio: profile.bio,
      location: profile.location,
      skills: profile.skills,
      experienceYears: profile.experienceYears,
      portfolioLinks: profile.portfolioLinks,
      education: profile.education,
      experience: profile.experience,
      verifiedSkills: profile.verifiedSkills,
      signalScore: profile.signalScore,
      showResumePublicly: profile.showResumePublicly,
      hasResume: profile.resumes && profile.resumes.length > 0,
    },
  });
});
