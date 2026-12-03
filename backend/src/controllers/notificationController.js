import { Notification } from '../models/Notification.js';
import { sseClients } from '../events/appEvents.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const notifications = await Notification.find({ recipientId: req.user._id })
    .sort({ createdAt: -1 })
    .limit(30);

  const unreadCount = await Notification.countDocuments({
    recipientId: req.user._id,
    read: false,
  });

  res.status(200).json({
    success: true,
    notifications,
    unreadCount,
  });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate(
    { _id: req.params.id, recipientId: req.user._id },
    { read: true },
    { new: true }
  );

  if (!notification) {
    return res.status(404).json({ success: false, message: 'Notification not found.' });
  }

  res.status(200).json({
    success: true,
    notification,
  });
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ recipientId: req.user._id, read: false }, { read: true });

  res.status(200).json({
    success: true,
    message: 'All notifications marked as read.',
  });
});

export const streamNotifications = (req, res) => {
  const userIdStr = req.user._id.toString();

  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'Access-Control-Allow-Origin': req.headers.origin || '*',
  });

  res.write('retry: 10000\n\n');
  res.write(`data: ${JSON.stringify({ type: 'connected', message: 'Pathlit real-time notification stream active.' })}\n\n`);

  if (!sseClients.has(userIdStr)) {
    sseClients.set(userIdStr, new Set());
  }
  sseClients.get(userIdStr).add(res);

  req.on('close', () => {
    const set = sseClients.get(userIdStr);
    if (set) {
      set.delete(res);
      if (set.size === 0) sseClients.delete(userIdStr);
    }
    res.end();
  });
};
