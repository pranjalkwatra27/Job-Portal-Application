import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('pathlit_token') || localStorage.getItem('candidex_token') || null);
  const [loading, setLoading] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = localStorage.getItem('pathlit_token') || localStorage.getItem('candidex_token');
      if (storedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.success && res.user) {
            setUser(res.user);
          } else {
            logout();
          }
        } catch (err) {
          console.warn('[Pathlit Auth] Session expired:', err.message);
          logout();
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  useEffect(() => {
    if (!user || !token) return;

    let eventSource;
    try {
      eventSource = new EventSource(`/api/notifications/stream?token=${token}`);
      eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          if (data && data.title) {
            setUnreadNotifications((prev) => prev + 1);
          }
        } catch (e) {}
      };

      api.get('/notifications').then((res) => {
        if (res.success) {
          setUnreadNotifications(res.unreadCount || 0);
        }
      }).catch(() => {});
    } catch (e) {}

    return () => {
      if (eventSource) eventSource.close();
    };
  }, [user, token]);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    if (res.success && res.token) {
      localStorage.setItem('pathlit_token', res.token);
      setToken(res.token);
      setUser(res.user);
      return res.user;
    }
  };

  const register = async (userData) => {
    const res = await api.post('/auth/register', userData);
    if (res.success && res.token) {
      localStorage.setItem('pathlit_token', res.token);
      setToken(res.token);
      setUser(res.user);
      return res.user;
    }
  };

  const demoLogin = async (role = 'candidate') => {
    const res = await api.post('/auth/demo-login', { role });
    if (res.success && res.token) {
      localStorage.setItem('pathlit_token', res.token);
      setToken(res.token);
      setUser(res.user);
      return res.user;
    }
  };

  const logout = () => {
    localStorage.removeItem('pathlit_token');
    localStorage.removeItem('candidex_token');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.success && res.user) {
        setUser(res.user);
      }
    } catch (err) {
      console.warn('[Pathlit Auth] Refresh failed:', err.message);
    }
  };

  const submitRecruiterDocument = async (documentFile) => {
    const formData = new FormData();
    formData.append('companyDocument', documentFile);
    const res = await api.post('/auth/recruiter-document', formData);
    await refreshUser();
    return res;
  };

  const finishOnboarding = async () => {
    try {
      await api.post('/auth/onboarding-complete');
      if (user) {
        setUser({ ...user, onboardingCompleted: true });
      }
    } catch (err) {}
  };

  const toggleSavedJob = async (jobId) => {
    try {
      const res = await api.post(`/profile/save-job/${jobId}`);
      if (res.success && user) {
        setUser({
          ...user,
          savedJobs: res.savedJobs,
        });
      }
      return res;
    } catch (err) {
      throw err;
    }
  };

  const isJobSaved = (jobId) => {
    if (!user || !user.savedJobs) return false;
    return user.savedJobs.some((id) => {
      if (!id) return false;
      if (typeof id === 'string') return id === jobId;
      if (id._id) return id._id.toString() === jobId;
      return id.toString() === jobId;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        unreadNotifications,
        setUnreadNotifications,
        login,
        register,
        demoLogin,
        logout,
        refreshUser,
        submitRecruiterDocument,
        finishOnboarding,
        toggleSavedJob,
        isJobSaved,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
