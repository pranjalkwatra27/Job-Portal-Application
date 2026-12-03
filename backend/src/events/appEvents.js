import { EventEmitter } from 'events';
import { Notification } from '../models/Notification.js';

class ApplicationEventEmitter extends EventEmitter {}

export const appEvents = new ApplicationEventEmitter();

export const sseClients = new Map();

export const sendNotificationToUser = async ({ recipientId, title, message, type, link }) => {
  try {
    const notif = await Notification.create({
      recipientId,
      title,
      message,
      type: type || 'system',
      link: link || '',
    });

    const userIdStr = recipientId.toString();
    const clientSet = sseClients.get(userIdStr);
    if (clientSet && clientSet.size > 0) {
      const payload = `data: ${JSON.stringify(notif)}\n\n`;
      clientSet.forEach((res) => {
        try {
          res.write(payload);
        } catch (e) {}
      });
    }

    return notif;
  } catch (err) {
    console.error('[Notification Dispatch Error]:', err.message);
  }
};

appEvents.on('application:submitted', async (data) => {
  const { applicationId, candidateName, jobTitle, recruiterId } = data;
  console.log(`[Event: application:submitted] ${candidateName} applied for "${jobTitle}"`);
  if (recruiterId) {
    await sendNotificationToUser({
      recipientId: recruiterId,
      title: 'New Applicant Received',
      message: `${candidateName} has applied for "${jobTitle}". Review dossier and verify skills.`,
      type: 'new_applicant',
      link: '/recruiter/applicants',
    });
  }
});

appEvents.on('application:stageChanged', async (data) => {
  const { candidateId, jobTitle, newStage, companyName } = data;
  console.log(`[Event: application:stageChanged] Status updated to "${newStage}" for "${jobTitle}"`);
  if (candidateId) {
    await sendNotificationToUser({
      recipientId: candidateId,
      title: `Application Update: ${newStage.toUpperCase()}`,
      message: `Your application for "${jobTitle}" at ${companyName || 'the hiring company'} moved to "${newStage}".`,
      type: 'stage_change',
      link: '/applications',
    });
  }
});

appEvents.on('application:interviewProposed', async (data) => {
  const { candidateId, jobTitle, recruiterName } = data;
  if (candidateId) {
    await sendNotificationToUser({
      recipientId: candidateId,
      title: 'Interview Slots Proposed',
      message: `${recruiterName || 'The hiring lead'} has proposed interview times for "${jobTitle}". Please select your preferred slot.`,
      type: 'interview_invite',
      link: '/applications',
    });
  }
});

appEvents.on('application:slaWarning', async (data) => {
  const { recruiterId, candidateName, jobTitle, hoursRemaining } = data;
  if (recruiterId) {
    await sendNotificationToUser({
      recipientId: recruiterId,
      title: 'Anti-Ghosting SLA Warning',
      message: `Application from ${candidateName} for "${jobTitle}" has ${hoursRemaining}h remaining before SLA breach.`,
      type: 'sla_warning',
      link: '/recruiter/applicants',
    });
  }
});
