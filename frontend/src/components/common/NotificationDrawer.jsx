import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Clock, Award, Users, AlertTriangle, ArrowRight, X, Building2 } from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export const NotificationDrawer = () => {
  const navigate = useNavigate();
  const { unreadNotifications, setUnreadNotifications } = useAuth();
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      fetchNotifications();
    }
  }, [open]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      if (res.success) {
        setNotifications(res.notifications || []);
        setUnreadNotifications(res.unreadCount || 0);
      }
    } catch (e) {
      console.error('Failed to load notifications:', e);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (notif) => {
    try {
      await api.patch(`/notifications/${notif._id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === notif._id ? { ...n, read: true } : n))
      );
      setUnreadNotifications((prev) => Math.max(0, prev - 1));
      if (notif.link) {
        setOpen(false);
        navigate(notif.link);
      }
    } catch (e) {}
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      setUnreadNotifications(0);
    } catch (e) {}
  };

  const getIcon = (type) => {
    switch (type) {
      case 'sla_warning':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      case 'challenge_passed':
        return <Award className="w-4 h-4 text-emerald-400" />;
      case 'interview_invite':
        return <Clock className="w-4 h-4 text-sky-400" />;
      case 'new_applicant':
        return <Users className="w-4 h-4 text-teal-400" />;
      case 'recruiter_verification':
        return <Building2 className="w-4 h-4 text-indigo-400" />;
      default:
        return <Bell className="w-4 h-4 text-slate-400" />;
    }
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
        title="Notifications"
      >
        <Bell className="w-5 h-5" />
        {unreadNotifications > 0 && (
          <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-[#0B1020] animate-pulse">
            {unreadNotifications > 9 ? '9+' : unreadNotifications}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-transparent" onClick={() => setOpen(false)} />

          <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#0E152A] border border-[#1E293B] shadow-2xl z-50 overflow-hidden text-slate-100 animate-in fade-in slide-in-from-top-2 duration-150">
            
            <div className="px-4 py-3 border-b border-[#1E293B] flex items-center justify-between bg-slate-900/60">
              <div className="flex items-center gap-2">
                <span className="font-heading font-bold text-xs text-white">Live Signals & Notifications</span>
                {unreadNotifications > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                    {unreadNotifications} new
                  </span>
                )}
              </div>
              {unreadNotifications > 0 && (
                <button
                  onClick={handleMarkAllRead}
                  className="text-[11px] text-slate-300 hover:text-white hover:underline flex items-center gap-1 font-medium"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            
            <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/40">
              {loading ? (
                <div className="p-8 text-center text-xs text-slate-400">Loading notifications...</div>
              ) : notifications.length === 0 ? (
                <div className="p-8 text-center text-xs text-slate-400 space-y-1">
                  <Bell className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="font-medium">No notifications right now.</p>
                  <p className="text-[11px] text-slate-500">You will be notified live of stage updates and SLA alerts.</p>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div
                    key={notif._id}
                    onClick={() => handleMarkAsRead(notif)}
                    className={`p-3.5 hover:bg-slate-800/50 cursor-pointer transition-colors text-left flex gap-3 ${
                      !notif.read ? 'bg-slate-800/40 border-l-2 border-slate-400' : ''
                    }`}
                  >
                    <div className="mt-0.5 p-1.5 rounded-lg bg-slate-800/80 shrink-0">
                      {getIcon(notif.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-white leading-tight">{notif.title}</p>
                      <p className="text-[11px] text-slate-300 mt-0.5 leading-snug">{notif.message}</p>
                      <span className="text-[10px] text-slate-500 mt-1 inline-block">
                        {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default NotificationDrawer;
