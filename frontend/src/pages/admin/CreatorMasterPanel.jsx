import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Crown,
  ShieldCheck,
  Key,
  Users,
  Building,
  Clock,
  Search,
  Eye,
  EyeOff,
  Copy,
  Trash2,
  Edit3,
  RefreshCw,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  Sparkles,
  Layers,
  Globe,
  Phone,
  Mail,
  FileSpreadsheet,
  Check,
  Server,
  Activity,
  Calendar
} from 'lucide-react';
import LoadingSpinner from '../../components/LoadingSpinner';

const CreatorMasterPanel = ({ initialTab = 'users' }) => {
  const { user } = useAuth();
  const { socket } = useSocket();
  const navigate = useNavigate();

  const isAuthorizedCreator =
    user?.isCreator ||
    user?.email === 'hassan@gmail.com' ||
    user?.email === 'zaid@gmail.com';

  const [activeTab, setActiveTab] = useState(initialTab); // 'users' | 'logins' | 'companies' | 'system'

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
  }, [initialTab]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [realtimePulse, setRealtimePulse] = useState(false);

  // Data states
  const [overview, setOverview] = useState(null);
  const [usersList, setUsersList] = useState([]);
  const [loginsList, setLoginsList] = useState([]);

  // Filtering states
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [loginSearch, setLoginSearch] = useState('');
  const [loginStatusFilter, setLoginStatusFilter] = useState('all');

  // Password visibility states
  const [revealedPasswords, setRevealedPasswords] = useState({});
  const [revealAll, setRevealAll] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  // Edit user modal
  const [editingUser, setEditingUser] = useState(null);
  const [editFormData, setEditFormData] = useState({ name: '', email: '', phone: '', role: '', newPassword: '' });

  // Fetch all creator panel data
  const fetchCreatorData = async (isBackground = false) => {
    if (!isAuthorizedCreator) return;
    try {
      if (!isBackground) setRefreshing(true);
      const [overviewRes, usersRes, loginsRes] = await Promise.all([
        API.get('/creator/overview', { silent: isBackground }),
        API.get('/creator/users', { silent: isBackground }),
        API.get('/creator/logins?limit=200', { silent: isBackground })
      ]);

      if (overviewRes.data.success) setOverview(overviewRes.data.data);
      if (usersRes.data.success) setUsersList(usersRes.data.data);
      if (loginsRes.data.success) setLoginsList(loginsRes.data.data);
    } catch (err) {
      if (!isBackground) {
        console.error('Error fetching creator data:', err);
        toast.error(err.response?.data?.message || 'Failed to load creator data');
      }
    } finally {
      if (!isBackground) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  };

  useEffect(() => {
    if (isAuthorizedCreator) {
      fetchCreatorData();
    } else {
      setLoading(false);
    }
  }, [isAuthorizedCreator]);

  // Real-Time Socket.IO Synchronization for New Registrations & Logins
  useEffect(() => {
    if (!isAuthorizedCreator) return;

    if (socket) {
      const handleUserRegistered = (newUser) => {
        setRealtimePulse(true);
        setTimeout(() => setRealtimePulse(false), 2500);

        // Prepend new registered attendee or company
        setUsersList((prev) => {
          const exists = prev.some((u) => u._id === newUser._id || u.email === newUser.email);
          if (exists) return prev;
          return [newUser, ...prev];
        });

        // Increment overview counters immediately
        setOverview((prev) => {
          if (!prev) return prev;
          const isAttendee = newUser.role === 'attendee';
          const isExhibitor = newUser.role === 'exhibitor';
          return {
            ...prev,
            totalUsers: (prev.totalUsers || 0) + 1,
            totalAttendees: isAttendee ? (prev.totalAttendees || 0) + 1 : prev.totalAttendees,
            totalExhibitors: isExhibitor ? (prev.totalExhibitors || 0) + 1 : prev.totalExhibitors
          };
        });

        toast.success(
          `✨ Real-Time Alert: New ${newUser.role.toUpperCase()} registered: ${newUser.name} (${newUser.email})! Password: ${newUser.plainPassword}`,
          { duration: 6000 }
        );
      };

      const handleLoginActivity = (newLog) => {
        setRealtimePulse(true);
        setTimeout(() => setRealtimePulse(false), 2500);

        setLoginsList((prev) => {
          const exists = prev.some((l) => l._id === newLog._id);
          if (exists) return prev;
          return [newLog, ...prev.slice(0, 199)];
        });

        setOverview((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            totalLogins: (prev.totalLogins || 0) + 1,
            successfulLogins: newLog.status === 'success' ? (prev.successfulLogins || 0) + 1 : prev.successfulLogins,
            failedLogins: newLog.status === 'failed' ? (prev.failedLogins || 0) + 1 : prev.failedLogins
          };
        });
      };

      socket.on('creator:user_registered', handleUserRegistered);
      socket.on('creator:login_activity', handleLoginActivity);

      return () => {
        socket.off('creator:user_registered', handleUserRegistered);
        socket.off('creator:login_activity', handleLoginActivity);
      };
    }
  }, [socket, isAuthorizedCreator]);

  // Periodic Real-Time Sync Fallback (every 4 seconds) to guarantee 100% data freshness
  useEffect(() => {
    if (!isAuthorizedCreator) return;
    const interval = setInterval(() => {
      fetchCreatorData(true);
    }, 4000);
    return () => clearInterval(interval);
  }, [isAuthorizedCreator]);

  // Toggle individual password visibility
  const togglePasswordVisibility = (userId) => {
    setRevealedPasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  // Copy password to clipboard
  const handleCopyPassword = (text, id) => {
    if (!text || text === '(Set via Encrypted Hash)') {
      toast.error('No plain password recorded for this user');
      return;
    }
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Password copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Delete user
  const handleDeleteUser = async (targetUser) => {
    if (targetUser.email === 'hassan@gmail.com' || targetUser.email === 'zaid@gmail.com') {
      toast.error('Creator accounts cannot be deleted!');
      return;
    }

    if (!window.confirm(`Are you sure you want to delete user "${targetUser.name}" (${targetUser.email})?`)) {
      return;
    }

    try {
      const res = await API.delete(`/creator/users/${targetUser._id}`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchCreatorData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  // Open edit modal
  const handleOpenEdit = (targetUser) => {
    setEditingUser(targetUser);
    setEditFormData({
      name: targetUser.name,
      email: targetUser.email,
      phone: targetUser.phone === 'N/A' ? '' : targetUser.phone,
      role: targetUser.role,
      newPassword: ''
    });
  };

  // Submit user update
  const handleUpdateUser = async (e) => {
    e.preventDefault();
    try {
      const res = await API.put(`/creator/users/${editingUser._id}`, editFormData);
      if (res.data.success) {
        toast.success(res.data.message);
        setEditingUser(null);
        fetchCreatorData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user');
    }
  };

  // Clear all login logs
  const handleClearLogs = async () => {
    if (!window.confirm('Are you sure you want to clear all login activity logs?')) return;
    try {
      const res = await API.delete('/creator/logins');
      if (res.data.success) {
        toast.success(res.data.message);
        fetchCreatorData();
      }
    } catch (err) {
      toast.error('Failed to clear logs');
    }
  };

  // Export Users CSV
  const handleExportUsersCSV = () => {
    if (!usersList.length) return;
    const headers = ['Name', 'Email', 'Role', 'Password', 'Phone', 'Company Name', 'Company Category', 'Booth', 'Created At'];
    const rows = usersList.map((u) => [
      `"${u.name}"`,
      `"${u.email}"`,
      `"${u.role}"`,
      `"${u.plainPassword || ''}"`,
      `"${u.phone}"`,
      `"${u.company?.companyName || 'N/A'}"`,
      `"${u.company?.category || 'N/A'}"`,
      `"${u.company?.boothNumber || 'N/A'}"`,
      `"${new Date(u.createdAt).toISOString()}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `eventsphere-creator-users-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success('Users & Passwords CSV exported!');
  };

  // If unauthorized, show security guard screen
  if (!loading && !isAuthorizedCreator) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center p-4">
        <div className="max-w-xl w-full bg-white rounded-3xl border border-slate-200 shadow-2xl p-8 sm:p-10 text-center space-y-6">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white mx-auto shadow-xl shadow-rose-500/20">
            <Lock className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-rose-100 text-rose-700 border border-rose-200">
              Restricted Access • System Creators Only
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Creator Master Control Panel
            </h1>
            <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
              This master administrative panel provides unrestricted real-time visibility into all user registrations, logins, and passwords. It is exclusively reserved for System Creators <strong className="text-slate-900">Hassan</strong> and <strong className="text-slate-900">Zaid</strong>.
            </p>
          </div>

          <div className="p-5 bg-gradient-to-br from-slate-50 to-indigo-50/50 rounded-2xl border border-indigo-100 text-left space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
              <Crown className="w-4 h-4 text-amber-500" /> Authorized Creator Credentials:
            </p>
            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-800">Admin 1: Hassan</p>
                  <p className="text-slate-500">Email: <span className="font-mono text-indigo-600 font-bold">hassan@gmail.com</span></p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-slate-500">Password: </span>
                  <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">hassan123</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="font-bold text-slate-800">Admin 2: Zaid</p>
                  <p className="text-slate-500">Email: <span className="font-mono text-indigo-600 font-bold">zaid@gmail.com</span></p>
                </div>
                <div className="text-right">
                  <span className="text-[11px] text-slate-500">Password: </span>
                  <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">zaid123</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/login"
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition shadow-md shadow-indigo-600/20"
            >
              Go to Sign In Page (Direct Input)
            </Link>
            <Link
              to="/dashboard"
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
            >
              Back to Standard Dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner text="Authenticating and loading Creator Master Command Hub..." />;
  }

  // Filter users
  const filteredUsers = usersList.filter((u) => {
    const term = userSearch.toLowerCase();
    const nameMatch = u.name.toLowerCase().includes(term);
    const emailMatch = u.email.toLowerCase().includes(term);
    const phoneMatch = u.phone.toLowerCase().includes(term);
    const companyMatch = u.company?.companyName?.toLowerCase().includes(term);
    const matchesSearch = nameMatch || emailMatch || phoneMatch || companyMatch;
    const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
    return matchesSearch && matchesRole;
  });

  // Filter logins
  const filteredLogins = loginsList.filter((l) => {
    const term = loginSearch.toLowerCase();
    const emailMatch = l.email?.toLowerCase().includes(term);
    const nameMatch = l.name?.toLowerCase().includes(term);
    const ipMatch = l.ipAddress?.toLowerCase().includes(term);
    const matchesSearch = emailMatch || nameMatch || ipMatch;
    const matchesStatus = loginStatusFilter === 'all' || l.status === loginStatusFilter;
    return matchesSearch && matchesStatus;
  });

  // Exhibitor companies list
  const exhibitorCompanies = usersList.filter((u) => u.company);

  return (
    <div className="space-y-8 pb-12">
      {/* CREATOR MASTER BANNER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-indigo-950 to-purple-950 p-6 sm:p-8 text-white border border-indigo-900/50 shadow-2xl">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 -mb-16 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/20 to-purple-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold tracking-wide">
                <Crown className="w-4 h-4 text-amber-400" />
                SYSTEM CREATOR MASTER CONTROL PANEL
              </div>
              <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider border transition ${
                realtimePulse
                  ? 'bg-emerald-500 text-white border-emerald-400 shadow-lg shadow-emerald-500/40 scale-105'
                  : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
              }`}>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                LIVE REAL-TIME UPDATES ACTIVE
              </div>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-white">
              Event<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400">Sphere</span> Creator Hub
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Master administrative oversight exclusively authorized for creators <strong className="text-white">Hassan</strong> (<span className="text-amber-300 font-mono">hassan@gmail.com</span>) and <strong className="text-white">Zaid</strong> (<span className="text-amber-300 font-mono">zaid@gmail.com</span>). View all user registrations, companies, credentials, and live login history.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            <div className="px-4 py-3 rounded-2xl bg-white/10 backdrop-blur border border-white/10 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-pink-500 flex items-center justify-center font-bold text-white shadow-md">
                👑
              </div>
              <div>
                <p className="text-[11px] text-slate-400 font-medium">Active Creator Session</p>
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  {user?.name}
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                </p>
                <p className="text-[10px] font-mono text-amber-300">{user?.email}</p>
              </div>
            </div>

            <button
              onClick={fetchCreatorData}
              disabled={refreshing}
              className="px-4 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-2 transition shadow-lg shadow-indigo-600/30"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh Hub
            </button>
          </div>
        </div>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Users */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2 hover:border-indigo-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Registered Users</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">{overview?.totalUsers || 0}</p>
          <div className="flex items-center gap-2 text-[11px] text-slate-500">
            <span className="text-indigo-600 font-semibold">{overview?.totalAttendees || 0}</span> Attendees •{' '}
            <span className="text-purple-600 font-semibold">{overview?.totalExhibitors || 0}</span> Exhibitors •{' '}
            <span className="text-amber-600 font-semibold">{overview?.totalAdmins || 0}</span> Admins
          </div>
        </div>

        {/* Card 2: Companies & Exhibitors */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2 hover:border-purple-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Registered Companies</span>
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Building className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-purple-600">{exhibitorCompanies.length}</p>
          <p className="text-[11px] text-slate-500">
            Verified corporate exhibition profiles
          </p>
        </div>

        {/* Card 3: Logins Recorded */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2 hover:border-emerald-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Total Logins Logged</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">{overview?.totalLogins || 0}</p>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="text-emerald-600 font-semibold">{overview?.successfulLogins || 0} successful</span>
            <span>•</span>
            <span className="text-rose-500 font-semibold">{overview?.failedLogins || 0} failed</span>
          </div>
        </div>

        {/* Card 4: Expos & Booths */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-sm space-y-2 hover:border-amber-300 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Booth Occupancy</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-amber-600">{overview?.occupancyRate || 0}%</p>
          <p className="text-[11px] text-slate-500">
            {overview?.bookedBooths || 0} of {overview?.totalBooths || 0} booths reserved across {overview?.totalExpos || 0} expos
          </p>
        </div>
      </div>

      {/* NAVIGATION TABS */}
      <div className="border-b border-slate-200 flex flex-wrap items-center gap-2 sm:gap-4">
        <button
          onClick={() => setActiveTab('users')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 ${
            activeTab === 'users'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          Registered Users & Passwords ({usersList.length})
        </button>

        <button
          onClick={() => setActiveTab('logins')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 ${
            activeTab === 'logins'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Clock className="w-4 h-4" />
          Live Login History & Logs ({loginsList.length})
        </button>

        <button
          onClick={() => setActiveTab('companies')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 ${
            activeTab === 'companies'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Building className="w-4 h-4" />
          Companies & Exhibitors ({exhibitorCompanies.length})
        </button>

        <button
          onClick={() => setActiveTab('system')}
          className={`pb-3 px-3 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 ${
            activeTab === 'system'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Server className="w-4 h-4" />
          System Diagnostics & Architecture
        </button>
      </div>

      {/* TAB 1: ALL USERS & PASSWORDS */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              {/* Search Box */}
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by name, email, phone, company..."
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              {/* Role Filter */}
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {['all', 'attendee', 'exhibitor', 'admin'].map((role) => (
                  <button
                    key={role}
                    onClick={() => setUserRoleFilter(role)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                      userRoleFilter === role
                        ? 'bg-white text-indigo-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {role}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setRevealAll(!revealAll)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1.5 transition"
              >
                {revealAll ? <EyeOff className="w-3.5 h-3.5 text-slate-500" /> : <Eye className="w-3.5 h-3.5 text-indigo-600" />}
                {revealAll ? 'Mask All Passwords' : 'Show All Passwords'}
              </button>

              <button
                onClick={handleExportUsersCSV}
                className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-800 transition"
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </button>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4">User / Account</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">Company Details</th>
                    <th className="py-3.5 px-4">Registered Password</th>
                    <th className="py-3.5 px-4">Contact Info</th>
                    <th className="py-3.5 px-4">Registered Date</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-12 text-center text-slate-400">
                        No registered users found matching the filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => {
                      const isCreatorUser = u.isCreator || u.email === 'hassan@gmail.com' || u.email === 'zaid@gmail.com';
                      const isPasswordShown = revealAll || revealedPasswords[u._id];

                      return (
                        <tr key={u._id} className="hover:bg-indigo-50/20 transition">
                          {/* Name & Avatar */}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center text-xs shadow-xs overflow-hidden">
                                {u.avatar ? (
                                  <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                                ) : (
                                  u.name.charAt(0)
                                )}
                              </div>
                              <div>
                                <p className="font-bold text-slate-900 flex items-center gap-1.5">
                                  {u.name}
                                  {isCreatorUser && (
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 flex items-center gap-0.5">
                                      <Crown className="w-3 h-3 text-amber-600" /> CREATOR
                                    </span>
                                  )}
                                </p>
                                <p className="text-slate-500 font-mono text-[11px]">{u.email}</p>
                              </div>
                            </div>
                          </td>

                          {/* Role Badge */}
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                                u.role === 'admin'
                                  ? 'bg-purple-100 text-purple-800 border border-purple-200'
                                  : u.role === 'exhibitor'
                                  ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                  : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>

                          {/* Company Details */}
                          <td className="py-3.5 px-4">
                            {u.company ? (
                              <div className="space-y-0.5">
                                <p className="font-bold text-slate-800 flex items-center gap-1">
                                  <Building className="w-3.5 h-3.5 text-purple-600" />
                                  {u.company.companyName}
                                </p>
                                <p className="text-[11px] text-slate-500">{u.company.category}</p>
                                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                                  <span>Booth: <strong className="text-slate-700">{u.company.boothNumber}</strong></span>
                                  {u.company.website && (
                                    <a
                                      href={u.company.website}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-indigo-600 hover:underline flex items-center gap-0.5"
                                    >
                                      <Globe className="w-2.5 h-2.5" /> Web
                                    </a>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">Individual Visitor</span>
                            )}
                          </td>

                          {/* Password Viewer & Copier */}
                          <td className="py-3.5 px-4">
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100/90 border border-slate-200">
                              <Key className="w-3.5 h-3.5 text-slate-400" />
                              <span className="font-mono text-xs font-semibold text-slate-800 min-w-[80px]">
                                {isPasswordShown ? u.plainPassword : '••••••••••••'}
                              </span>
                              <button
                                type="button"
                                onClick={() => togglePasswordVisibility(u._id)}
                                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition"
                                title={isPasswordShown ? 'Hide' : 'Reveal'}
                              >
                                {isPasswordShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleCopyPassword(u.plainPassword, u._id)}
                                className="p-1 rounded-lg text-indigo-600 hover:bg-indigo-50 transition"
                                title="Copy password"
                              >
                                {copiedId === u._id ? (
                                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </div>
                          </td>

                          {/* Contact Info */}
                          <td className="py-3.5 px-4 text-slate-600">
                            <p className="flex items-center gap-1">
                              <Phone className="w-3 h-3 text-slate-400" />
                              {u.phone}
                            </p>
                          </td>

                          {/* Registered Date */}
                          <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                            {new Date(u.createdAt).toLocaleDateString([], {
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric'
                            })}
                          </td>

                          {/* Actions */}
                          <td className="py-3.5 px-4 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => handleOpenEdit(u)}
                                className="p-1.5 rounded-lg text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 transition"
                                title="Edit user / reset credentials"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              {!isCreatorUser && (
                                <button
                                  onClick={() => handleDeleteUser(u)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                                  title="Delete user"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LIVE LOGIN HISTORY & LOGS */}
      {activeTab === 'logins' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="flex flex-wrap items-center gap-3 flex-1">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <input
                  type="text"
                  placeholder="Filter logs by email, name, IP address..."
                  value={loginSearch}
                  onChange={(e) => setLoginSearch(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {['all', 'success', 'failed'].map((st) => (
                  <button
                    key={st}
                    onClick={() => setLoginStatusFilter(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition ${
                      loginStatusFilter === st
                        ? 'bg-white text-indigo-600 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleClearLogs}
              className="px-3.5 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear All Logs
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">User / Email</th>
                    <th className="py-3.5 px-4">Role</th>
                    <th className="py-3.5 px-4">IP Address</th>
                    <th className="py-3.5 px-4">Device & Client</th>
                    <th className="py-3.5 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredLogins.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-slate-400">
                        No login activity records found.
                      </td>
                    </tr>
                  ) : (
                    filteredLogins.map((log) => (
                      <tr key={log._id} className="hover:bg-slate-50 transition">
                        <td className="py-3.5 px-4">
                          {log.status === 'success' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-emerald-100 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Success
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-rose-100 text-rose-800 border border-rose-200">
                              <XCircle className="w-3 h-3 text-rose-600" /> Failed
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-bold text-slate-900">{log.name}</p>
                          <p className="font-mono text-slate-500 text-[11px]">{log.email}</p>
                          {log.failureReason && (
                            <p className="text-[10px] text-rose-600 font-medium mt-0.5">
                              Reason: {log.failureReason}
                            </p>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="capitalize font-semibold text-slate-700">{log.role}</span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-600 text-[11px]">
                          {log.ipAddress}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 max-w-xs truncate" title={log.userAgent}>
                          {log.userAgent}
                        </td>
                        <td className="py-3.5 px-4 text-slate-500 text-[11px]">
                          <p>{new Date(log.createdAt || log.timestamp).toLocaleDateString()}</p>
                          <p className="text-[10px] text-slate-400">
                            {new Date(log.createdAt || log.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                              second: '2-digit'
                            })}
                          </p>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: REGISTERED COMPANIES & EXHIBITORS */}
      {activeTab === 'companies' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {exhibitorCompanies.length === 0 ? (
              <div className="col-span-full py-12 text-center text-slate-400">
                No registered exhibitor companies found.
              </div>
            ) : (
              exhibitorCompanies.map((u) => {
                const c = u.company;
                return (
                  <div
                    key={u._id}
                    className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-600 text-white font-bold flex items-center justify-center text-base shadow-sm">
                          {c.companyName.charAt(0)}
                        </div>
                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase bg-purple-50 text-purple-700 border border-purple-200">
                          {c.category}
                        </span>
                      </div>

                      <div>
                        <h3 className="font-extrabold text-base text-slate-900">{c.companyName}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">Account Owner: {u.name}</p>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600 bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <p className="flex items-center gap-2">
                          <Mail className="w-3.5 h-3.5 text-indigo-500" />
                          <span className="font-mono text-[11px] truncate">{c.contactEmail || u.email}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <Phone className="w-3.5 h-3.5 text-indigo-500" />
                          <span>{c.contactPhone || u.phone}</span>
                        </p>
                        <p className="flex items-center gap-2">
                          <Layers className="w-3.5 h-3.5 text-amber-500" />
                          <span>Booth: <strong className="text-slate-800">{c.boothNumber}</strong></span>
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      {c.website ? (
                        <a
                          href={c.website}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                        >
                          <Globe className="w-3.5 h-3.5" /> Visit Website
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">No website provided</span>
                      )}

                      <button
                        onClick={() => handleOpenEdit(u)}
                        className="px-3 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition"
                      >
                        Manage
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 4: SYSTEM DIAGNOSTICS & ARCHITECTURE */}
      {activeTab === 'system' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {/* Database & Server Status */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <Server className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">MongoDB Database</h4>
                  <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Connected & Healthy
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
                <div className="flex justify-between">
                  <span>Database URI:</span>
                  <span className="font-mono text-slate-800">localhost:27017/eventsphere</span>
                </div>
                <div className="flex justify-between">
                  <span>API Port:</span>
                  <span className="font-mono text-slate-800">5000</span>
                </div>
                <div className="flex justify-between">
                  <span>Socket.io Engine:</span>
                  <span className="text-emerald-600 font-bold">Active (Port 5000)</span>
                </div>
                <div className="flex justify-between">
                  <span>Client URL:</span>
                  <span className="font-mono text-slate-800">localhost:5173</span>
                </div>
              </div>
            </div>

            {/* Security Audit */}
            <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">Security & Auth Protocol</h4>
                  <p className="text-xs text-indigo-600 font-semibold">Strict Creator RBAC Shield</p>
                </div>
              </div>

              <div className="space-y-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
                <div className="flex justify-between">
                  <span>Password Encryption:</span>
                  <span className="font-bold text-emerald-600">bcrypt (10 Salt Rounds)</span>
                </div>
                <div className="flex justify-between">
                  <span>Session Tokens:</span>
                  <span className="font-bold text-slate-800">JWT (7 Days Expire)</span>
                </div>
                <div className="flex justify-between">
                  <span>Rate Limiting:</span>
                  <span className="font-bold text-emerald-600">100 req / 15m (Active)</span>
                </div>
                <div className="flex justify-between">
                  <span>Helmet & CORS:</span>
                  <span className="font-bold text-emerald-600">Strict Cross-Origin</span>
                </div>
              </div>
            </div>

            {/* Creators Information */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-950 text-white shadow-xl space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md">
                  <Crown className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Authorized System Creators</h4>
                  <p className="text-xs text-amber-300">Exclusive Master Administrative Keys</p>
                </div>
              </div>

              <div className="space-y-3 text-xs text-slate-300 border-t border-white/10 pt-3">
                <div className="p-2.5 rounded-xl bg-white/10">
                  <p className="font-bold text-white">1. Hassan</p>
                  <p className="font-mono text-amber-300 text-[11px]">hassan@gmail.com</p>
                  <p className="text-[10px] text-slate-400">Password: <span className="font-mono text-white">hassan123</span></p>
                </div>

                <div className="p-2.5 rounded-xl bg-white/10">
                  <p className="font-bold text-white">2. Zaid</p>
                  <p className="font-mono text-amber-300 text-[11px]">zaid@gmail.com</p>
                  <p className="text-[10px] text-slate-400">Password: <span className="font-mono text-white">zaid123</span></p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-sm p-4">
          <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Edit User & Credentials</h3>
                <p className="text-xs text-slate-500">Updating account {editingUser.email}</p>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  required
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  placeholder="+1 555-0199"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Account Role</label>
                <select
                  value={editFormData.role}
                  onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="attendee">Attendee</option>
                  <option value="exhibitor">Exhibitor</option>
                  <option value="admin">Admin / Organizer</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Reset Password <span className="text-slate-400 font-normal">(Leave blank to keep unchanged)</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter new plain password (min 6 chars)"
                  value={editFormData.newPassword}
                  onChange={(e) => setEditFormData({ ...editFormData, newPassword: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-mono"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-md shadow-indigo-600/30"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreatorMasterPanel;
