import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import StatsCard from '../../components/StatsCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  Ticket,
  Calendar,
  Grid,
  Bookmark,
  Building,
  ArrowRight,
  Clock,
  MapPin,
  CheckCircle,
  Star
} from 'lucide-react';
import toast from 'react-hot-toast';

const AttendeeDashboard = () => {
  const [registrations, setRegistrations] = useState([]);
  const [mySessions, setMySessions] = useState({ registered: [], bookmarked: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [regsRes, sessionsRes] = await Promise.all([
          API.get('/registrations/my'),
          API.get('/sessions/my/schedule')
        ]);

        if (regsRes.data.success) {
          setRegistrations(regsRes.data.data);
        }
        if (sessionsRes.data.success) {
          setMySessions(sessionsRes.data);
        }
      } catch (err) {
        console.error('Failed to load attendee dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <LoadingSpinner text="Loading attendee command center..." />;

  const confirmedTickets = registrations.filter((r) => r.status === 'confirmed');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Visitor Lounge</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">My Attendee Dashboard</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Your centralized portal for digital passes, floor plan navigation, bookmarked workshops, and feedback.
          </p>
        </div>

        <Link
          to="/expos"
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-md shadow-blue-500/20 flex items-center gap-1.5"
        >
          <Calendar className="w-4 h-4" />
          Explore More Expos
        </Link>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Active Digital Passes"
          value={confirmedTickets.length}
          icon={Ticket}
          color="blue"
          change="Confirmed Event Entries"
          trend="up"
        />
        <StatsCard
          title="Registered Sessions"
          value={mySessions.registered.length}
          icon={Calendar}
          color="emerald"
          change="Reserved Keynote Seats"
          trend="up"
        />
        <StatsCard
          title="Bookmarked Keynotes"
          value={mySessions.bookmarked.length}
          icon={Bookmark}
          color="amber"
          change="Saved to Timetable"
          trend="up"
        />
        <StatsCard
          title="Event Inquiries"
          value="Live"
          icon={Building}
          color="purple"
          change="Direct Exhibitor Chat"
          trend="up"
        />
      </div>

      {/* ACTIVE TICKETS PREVIEW */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Confirmed Digital Passes</h3>
            <p className="text-xs text-slate-500">Present your ticket number at the exhibition reception desk</p>
          </div>
          <Link
            to="/dashboard/tickets"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            Manage all passes <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {confirmedTickets.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            You don't have any active expo passes yet.{' '}
            <Link to="/expos" className="text-blue-600 underline font-semibold">
              Browse upcoming expos
            </Link>
          </div>
        ) : (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {confirmedTickets.map((ticket) => (
              <div
                key={ticket._id}
                className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-blue-500 text-white">
                      {ticket.expo?.category || 'Summit Pass'}
                    </span>
                    <span className="font-mono text-xs font-bold text-emerald-400">
                      {ticket.ticketNumber}
                    </span>
                  </div>

                  <h4 className="font-bold text-base text-white">{ticket.expo?.title}</h4>
                  <div className="mt-3 space-y-1 text-xs text-slate-300">
                    <p className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-blue-400" />
                      {new Date(ticket.expo?.startDate).toLocaleDateString()} – {new Date(ticket.expo?.endDate).toLocaleDateString()}
                    </p>
                    <p className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-rose-400" />
                      {ticket.expo?.venue}, {ticket.expo?.city}
                    </p>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-700/80 flex items-center justify-between">
                  <span className="text-[11px] text-emerald-400 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5" /> Entry Confirmed
                  </span>
                  <Link
                    to={`/dashboard/floor-plan?expoId=${ticket.expo?._id}`}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium transition"
                  >
                    View Floor Plan
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* QUICK ACCESS ACTIONS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/dashboard/floor-plan"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-xs hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="p-3.5 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition">
            <Grid className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Interactive Floor Plan</h4>
            <p className="text-xs text-slate-400 mt-0.5">Locate exhibitor booths on live map</p>
          </div>
        </Link>

        <Link
          to="/dashboard/my-schedule"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-xs hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="p-3.5 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-600 group-hover:text-white transition">
            <Bookmark className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">My Timetable & Bookmarks</h4>
            <p className="text-xs text-slate-400 mt-0.5">Review your registered sessions</p>
          </div>
        </Link>

        <Link
          to="/dashboard/submit-feedback"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-xs hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition">
            <Star className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Submit Event Feedback</h4>
            <p className="text-xs text-slate-400 mt-0.5">Rate expos and share suggestions</p>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default AttendeeDashboard;
