import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch initial notifications when authenticated
  const fetchNotifications = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await API.get('/notifications', { silent: true });
      if (res.data.success) {
        setNotifications(res.data.data);
        setUnreadCount(res.data.unreadCount);
      }
    } catch (e) {
      console.warn('Could not fetch notifications');
    }
  };

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchNotifications();

      const socketInstance = io('/', {
        transports: ['websocket', 'polling']
      });

      socketInstance.on('connect', () => {
        // console.log('[Socket Connected]:', socketInstance.id);
        socketInstance.emit('join:user', user.id || user._id);
        if (user.role) {
          socketInstance.emit('join:role', user.role);
        }
      });

      // Handle incoming notification
      socketInstance.on('notification:new', (notif) => {
        setNotifications((prev) => [notif, ...prev]);
        setUnreadCount((prev) => prev + 1);

        // Display interactive toast
        toast((t) => (
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="font-semibold text-sm text-slate-900">{notif.title}</p>
              <p className="text-xs text-slate-600 mt-0.5">{notif.message}</p>
            </div>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="text-xs text-slate-400 hover:text-slate-700"
            >
              ✕
            </button>
          </div>
        ), { duration: 6000, icon: '🔔' });
      });

      setSocket(socketInstance);

      return () => {
        socketInstance.disconnect();
      };
    } else {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [isAuthenticated, user?.id]);

  const markAsRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id || n.id === id ? { ...n, isRead: true } : n))
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (e) {
      console.warn('Failed to mark read', e);
    }
  };

  const markAllAsRead = async () => {
    try {
      await API.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success('All notifications marked as read');
    } catch (e) {
      console.warn('Failed to mark all read', e);
    }
  };

  const joinExpoRoom = (expoId) => {
    if (socket && expoId) {
      socket.emit('join:expo', expoId);
    }
  };

  const leaveExpoRoom = (expoId) => {
    if (socket && expoId) {
      socket.emit('leave:expo', expoId);
    }
  };

  return (
    <SocketContext.Provider
      value={{
        socket,
        notifications,
        unreadCount,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
        joinExpoRoom,
        leaveExpoRoom
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
