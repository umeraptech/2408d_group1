import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import StatsCard from '../../components/StatsCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import {
  Users,
  Building,
  Calendar,
  Grid,
  ClipboardCheck,
  TrendingUp,
  Download,
  DollarSign,
  Ticket,
  BarChart2,
  Clock,
  Eye,
  EyeOff,
  Copy,
  Check,
  Search,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Radio,
  ChevronLeft,
  ChevronRight,
  Filter
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import toast from 'react-hot-toast';

const AdminDashboard = () => {
  const { user } = useAuth();
  const { socket } = useSocket();

  const [stats, setStats] = useState(null);
  const [registrationTrends, setRegistrationTrends] = useState([]);
  const [boothStats, setBoothStats] = useState([]);
  const [popularSessions, setPopularSessions] = useState([]);
  const [recentUsers, setRecentUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [revealedPasswords, setRevealedPasswords] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [livePulse, setLivePulse] = useState(false);
  const [loading, setLoading] = useState(true);

  const handleExportUsersCSV = () => {
    if (!recentUsers || recentUsers.length === 0) return;
    const headers = ['Name', 'Email', 'Phone', 'Role', 'Company', 'Registered_Password', 'Registered_At'];
    const rows = recentUsers.map(u => [
      `"${u.name || ''}"`,
      `"${u.email || ''}"`,
      `"${u.phone || ''}"`,
      `"${u.role || ''}"`,
      `"${u.company?.companyName || 'N/A'}"`,
      `"${u.plainPassword || ''}"`,
      `"${u.createdAt || ''}"`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `eventsphere-all-users-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    toast.success(`Exported ${recentUsers.length} users to CSV!`);
  };

  const playChime = () => {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime);
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } catch (e) {}
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, trendsRes, boothRes, sessionsRes, usersRes] = await Promise.all([
        API.get('/analytics/dashboard'),
        API.get('/analytics/registrations'),
        API.get('/analytics/booths'),
        API.get('/analytics/sessions'),
        API.get('/creator/users').catch(() => ({ data: { success: false, data: [] } }))
      ]);

      if (statsRes.data.success) setStats(statsRes.data.data);
      if (trendsRes.data.success) setRegistrationTrends(trendsRes.data.data);
      if (boothRes.data.success) setBoothStats(boothRes.data.data);
      if (sessionsRes.data.success) setPopularSessions(sessionsRes.data.data);
      if (usersRes.data.success) setRecentUsers(usersRes.data.data);
    } catch (err) {
      console.error('Failed to load dashboard metrics:', err);
      toast.error('Could not load dashboard analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Real-Time Socket Listener for Incoming Registrations
  useEffect(() => {
    if (!socket) return;

    const handleNewRegistration = (newUser) => {
      playChime();
      setLivePulse(true);
      setTimeout(() => setLivePulse(false), 3000);

      setRecentUsers((prev) => {
        const exists = prev.some((u) => u._id === newUser._id || u.email === newUser.email);
        if (exists) return prev;
        return [newUser, ...prev];
      });

      // Update total registered users counter live
      setStats((prev) => prev ? { ...prev, totalUsers: (prev.totalUsers || 0) + 1 } : prev);

      toast.success(`⚡ Live Registration: ${newUser.name} (${newUser.role}) just registered!`, {
        icon: '🔔',
        duration: 5000
      });
    };

    socket.on('creator:user_registered', handleNewRegistration);
    return () => {
      socket.off('creator:user_registered', handleNewRegistration);
    };
  }, [socket]);

  const togglePassword = (userId) => {
    setRevealedPasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId]
    }));
  };

  const copyToClipboard = (text, userId) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedId(userId);
    toast.success('Password copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportCSV = async (type) => {
    try {
      const response = await API.get(`/analytics/export?type=${type}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `eventsphere-${type}-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success(`${type.toUpperCase()} report exported successfully!`);
    } catch (e) {
      toast.error('Export failed');
    }
  };

  if (loading) return <LoadingSpinner text="Computing analytics & database metrics..." />;

  return (
    <div className="space-y-8">
      {/* Top Header & Export Quick Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Executive Control</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Platform Analytics & Command</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time tracking of expos, booth occupancy rates, ticket sales, and applications.
          </p>
        </div>

        {/* CSV Export Dropdown / Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => handleExportCSV('registrations')}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-blue-600 hover:border-blue-300 font-semibold text-xs transition flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-blue-600" />
            Attendees CSV
          </button>
          <button
            onClick={() => handleExportCSV('booths')}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-emerald-600 hover:border-emerald-300 font-semibold text-xs transition flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            Booths CSV
          </button>
          <button
            onClick={() => handleExportCSV('exhibitors')}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-purple-600 hover:border-purple-300 font-semibold text-xs transition flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-purple-600" />
            Exhibitors CSV
          </button>
        </div>
      </div>

      {/* METRIC STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Registered Users"
          value={stats?.totalUsers || 0}
          icon={Users}
          color="blue"
          change="Organizers, Exhibitors & Visitors"
          trend="up"
        />
        <StatsCard
          title="Active Exhibitors"
          value={stats?.totalExhibitors || 0}
          icon={Building}
          color="purple"
          change="Corporate Enterprise Partners"
          trend="up"
        />
        <StatsCard
          title="Total Exhibitions"
          value={stats?.totalExpos || 0}
          icon={Calendar}
          color="cyan"
          change={`${stats?.upcomingEvents || 0} Upcoming Summits`}
          trend="up"
        />
        <StatsCard
          title="Pending Applications"
          value={stats?.pendingApplications || 0}
          icon={ClipboardCheck}
          color={stats?.pendingApplications > 0 ? 'amber' : 'emerald'}
          change="Awaiting Review & Approval"
          trend="up"
        />
      </div>

      {/* BOOTH METRICS BANNER */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-semibold uppercase">Total Booth Spaces</p>
            <h4 className="text-2xl font-black text-slate-900 mt-1">{stats?.totalBooths || 0}</h4>
            <p className="text-xs text-slate-400 mt-0.5">Across All Registered Halls</p>
          </div>
          <div className="p-3 rounded-xl bg-slate-100 text-slate-600">
            <Grid className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-rose-600 font-semibold uppercase">Booked / Reserved</p>
            <h4 className="text-2xl font-black text-rose-600 mt-1">{stats?.bookedBooths || 0}</h4>
            <p className="text-xs text-slate-400 mt-0.5">{stats?.occupancyRate || 0}% Overall Occupancy</p>
          </div>
          <div className="p-3 rounded-xl bg-rose-50 text-rose-600 border border-rose-100">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-emerald-600 font-semibold uppercase">Available Spaces</p>
            <h4 className="text-2xl font-black text-emerald-600 mt-1">{stats?.availableBooths || 0}</h4>
            <p className="text-xs text-slate-400 mt-0.5">Ready for Reservation</p>
          </div>
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
            <Grid className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* RECHARTS INTERACTIVE VISUALIZATIONS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Registration Velocity AreaChart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Attendee Registration Velocity</h3>
              <p className="text-xs text-slate-400">Cumulative ticket registrations over time</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-blue-50 text-blue-700">
              Daily Trends
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={registrationTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="count" name="Registrations" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Booth Occupancy Breakdown BarChart */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Booth Occupancy by Category</h3>
              <p className="text-xs text-slate-400">Standard, Premium, Corner, and Island spaces</p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-emerald-50 text-emerald-700">
              Live Capacity
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={boothStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="category" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '0.75rem', color: '#fff', fontSize: '12px' }}
                />
                <Legend textStyle={{ fontSize: '11px', color: '#64748b' }} />
                <Bar dataKey="booked" name="Booked" fill="#F43F5E" radius={[4, 4, 0, 0]} />
                <Bar dataKey="available" name="Available" fill="#10B981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* REAL-TIME REGISTERED USERS FEED & REGISTRY */}
      {(() => {
        const filtered = recentUsers.filter((u) => {
          const term = userSearch.toLowerCase();
          const nameMatch = u.name?.toLowerCase().includes(term);
          const emailMatch = u.email?.toLowerCase().includes(term);
          const phoneMatch = u.phone?.toLowerCase().includes(term);
          const compMatch = u.company?.companyName?.toLowerCase().includes(term);
          const matchesTerm = nameMatch || emailMatch || phoneMatch || compMatch;
          const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
          return matchesTerm && matchesRole;
        });

        const totalFiltered = filtered.length;
        const totalPages = Math.ceil(totalFiltered / pageSize) || 1;
        const startIndex = (currentPage - 1) * pageSize;
        const endIndex = Math.min(startIndex + pageSize, totalFiltered);
        const paginatedUsers = filtered.slice(startIndex, endIndex);

        return (
          <div className={`bg-white rounded-3xl border transition-all duration-300 shadow-xs overflow-hidden ${
            livePulse ? 'border-emerald-500 ring-4 ring-emerald-500/20' : 'border-slate-200'
          }`}>
            <div className="p-6 border-b border-slate-100 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 bg-gradient-to-r from-slate-50/80 via-white to-blue-50/30">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600">
                    Live WebSocket Stream
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                    {recentUsers.length} Total Users Registered
                  </span>
                  {livePulse && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold animate-bounce">
                      New Register Incoming!
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-extrabold text-slate-900 tracking-tight">
                  Live Registered Users & Credentials Directory
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time database of all 220+ Pakistani attendees and exhibitors with instant search & passwords
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search Pakistani name, email, phone..."
                    value={userSearch}
                    onChange={(e) => {
                      setUserSearch(e.target.value);
                      setCurrentPage(1);
                    }}
                    className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleExportUsersCSV}
                  className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-emerald-600 hover:border-emerald-300 font-semibold text-xs transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-600" />
                  Export All CSV
                </button>
                <Link
                  to="/dashboard/users"
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-sm shadow-blue-500/20 flex items-center gap-1.5 shrink-0"
                >
                  <span>Master Registry</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {/* Quick Role Filter Pills */}
            <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400 text-[11px] font-semibold mr-1 flex items-center gap-1">
                  <Filter className="w-3 h-3" /> Filter:
                </span>
                {[
                  { key: 'all', label: `All Users (${recentUsers.length})` },
                  { key: 'attendee', label: `Attendees (${recentUsers.filter(u => u.role === 'attendee').length})` },
                  { key: 'exhibitor', label: `Exhibitors (${recentUsers.filter(u => u.role === 'exhibitor').length})` },
                  { key: 'admin', label: `Admins (${recentUsers.filter(u => u.role === 'admin').length})` }
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => {
                      setUserRoleFilter(item.key);
                      setCurrentPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition cursor-pointer ${
                      userRoleFilter === item.key
                        ? 'bg-blue-600 text-white shadow-xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-500 text-[11px]">Per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-slate-700 text-[11px] focus:outline-none"
                >
                  <option value={15}>15</option>
                  <option value={25}>25</option>
                  <option value={50}>50</option>
                  <option value={100}>100</option>
                  <option value={250}>All (250)</option>
                </select>
              </div>
            </div>

            {/* Users Table */}
            <div className="overflow-x-auto max-h-[520px]">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 sticky top-0 bg-slate-50 z-10">
                  <tr>
                    <th className="px-5 py-3">User & Contact</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Company / Details</th>
                    <th className="px-5 py-3">Registered Password</th>
                    <th className="px-5 py-3">Registered At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {paginatedUsers.length === 0 ? (
                    <tr>
                      <td colSpan="5" className="text-center py-10 text-slate-400">
                        No registered users found matching query
                      </td>
                    </tr>
                  ) : (
                    paginatedUsers.map((u) => {
                      const isRevealed = !!revealedPasswords[u._id];
                      const isCopied = copiedId === u._id;
                      const displayPassword = u.plainPassword || '••••••••';
                      return (
                        <tr key={u._id} className="hover:bg-blue-50/30 transition">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-8 h-8 rounded-full bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-600 font-bold text-xs shrink-0 overflow-hidden">
                                {u.avatar ? (
                                  <img src={u.avatar} alt={u.name} className="w-full h-full object-cover" />
                                ) : (
                                  u.name?.charAt(0) || 'U'
                                )}
                              </div>
                              <div>
                                <div className="font-bold text-slate-900 flex items-center gap-1.5">
                                  <span>{u.name}</span>
                                  {u.isCreator && (
                                    <span className="px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 text-[9px] font-extrabold uppercase">
                                      Admin
                                    </span>
                                  )}
                                </div>
                                <div className="text-slate-500 text-[11px] flex items-center gap-2">
                                  <span>{u.email}</span>
                                  {u.phone && <span className="text-slate-400">• {u.phone}</span>}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3">
                            <span
                              className={`inline-block px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                u.role === 'admin'
                                  ? 'bg-rose-100 text-rose-700'
                                  : u.role === 'exhibitor'
                                  ? 'bg-purple-100 text-purple-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-slate-600">
                            {u.company ? (
                              <div>
                                <span className="font-semibold text-slate-800">{u.company.companyName}</span>
                                <span className="block text-[11px] text-slate-400">{u.company.category}</span>
                              </div>
                            ) : (
                              <span className="text-slate-400">Regular Attendee</span>
                            )}
                          </td>
                          <td className="px-5 py-3">
                            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 text-slate-800 font-mono text-[11px]">
                              <span>{isRevealed ? displayPassword : '••••••••'}</span>
                              <button
                                type="button"
                                onClick={() => togglePassword(u._id)}
                                className="p-1 text-slate-400 hover:text-slate-700 transition cursor-pointer"
                                title={isRevealed ? 'Hide password' : 'Show password'}
                              >
                                {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              </button>
                              {u.plainPassword && (
                                <button
                                  type="button"
                                  onClick={() => copyToClipboard(u.plainPassword, u._id)}
                                  className="p-1 text-slate-400 hover:text-blue-600 transition cursor-pointer"
                                  title="Copy password"
                                >
                                  {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                </button>
                              )}
                            </div>
                          </td>
                          <td className="px-5 py-3 text-slate-500 text-[11px]">
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active'}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600">
              <div>
                Showing <strong className="text-slate-900">{totalFiltered === 0 ? 0 : startIndex + 1}</strong> to{' '}
                <strong className="text-slate-900">{endIndex}</strong> of{' '}
                <strong className="text-slate-900">{totalFiltered}</strong> users
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed font-medium flex items-center gap-1"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <span className="px-3 py-1 font-semibold text-slate-700">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed font-medium flex items-center gap-1"
                >
                  Next <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* TOP ATTENDED SESSIONS TABLE */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Highest Engagement Sessions</h3>
            <p className="text-xs text-slate-500">Keynotes and workshops with highest attendee registrations</p>
          </div>
          <span className="text-xs font-semibold text-blue-600">Top Capacity</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3">Session Title</th>
                <th className="px-6 py-3">Keynote Speaker</th>
                <th className="px-6 py-3">Venue / Hall</th>
                <th className="px-6 py-3">Attendance</th>
                <th className="px-6 py-3">Capacity %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {popularSessions.map((session) => {
                const pct = Math.round(
                  ((session.currentParticipantsCount || 0) / (session.maxParticipants || 100)) * 100
                );
                return (
                  <tr key={session._id} className="hover:bg-slate-50/60 transition">
                    <td className="px-6 py-3.5 font-bold text-slate-900">{session.title}</td>
                    <td className="px-6 py-3.5 text-slate-600">{session.speakerName}</td>
                    <td className="px-6 py-3.5 text-slate-500">{session.venue}</td>
                    <td className="px-6 py-3.5 font-semibold text-slate-800">
                      {session.currentParticipantsCount || 0} / {session.maxParticipants}
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-blue-600 h-full rounded-full"
                            style={{ width: `${Math.min(pct, 100)}%` }}
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-600">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
