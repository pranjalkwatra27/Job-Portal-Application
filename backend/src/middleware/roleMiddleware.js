export const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Unauthorized: User authentication required.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Role '${req.user.role}' is not authorized to access this resource. Required: [${roles.join(', ')}]`,
      });
    }

    if (
      req.user.role === 'recruiter' &&
      roles.includes('recruiter') &&
      req.user.recruiterVerification?.status &&
      req.user.recruiterVerification?.status !== 'approved'
    ) {
      return res.status(403).json({
        success: false,
        code: 'RECRUITER_VERIFICATION_REQUIRED',
        status: req.user.recruiterVerification?.status || 'pending',
        message: 'Your recruiter account must be approved before you can access hiring tools.',
      });
    }

    next();
  };
};
