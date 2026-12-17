import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  Calendar,
  Clock,
  MapPin,
  Bookmark,
  CheckCircle,
  XCircle,
  Users
} from 'lucide-react';
import { Link } from 'react-router-dom';

const EventSchedule = () => {
  const [scheduleData, setScheduleData] = useState({ registered: [], bookmarked: [] });
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('registered'); // 'registered' or 'bookmarked'

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      const res = await API.get('/sessions/my/schedule');
      if (res.data.success) {
        setScheduleData(res.data);
      }
    } catch (e) {
      toast.error('Failed to load my schedule');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  const handleCancelSession = async (sessionId) => {
    if (!window.confirm('Cancel your seat registration for this keynote?')) return;
    try {
      const res = await API.post(`/sessions/${sessionId}/cancel`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchSchedule();
      }
    } catch (e) {
      toast.error('Failed to cancel session');
    }
  };

  const handleRemoveBookmark = async (sessionId) => {
    try {
      const res = await API.post(`/sessions/${sessionId}/bookmark`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchSchedule();
      }
    } catch (e) {
      toast.error('Failed to update bookmark');
    }
  };

  if (loading) return <LoadingSpinner text="Retrieving personal event timetable..." />;

  const displayList = activeTab === 'registered' ? scheduleData.registered : scheduleData.bookmarked;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Personal Agenda</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">My Schedule & Keynote Sessions</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your reserved auditorium seats, track workshop start times, and review bookmarked sessions.
          </p>
        </div>

        <Link
          to="/expos"
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-md shadow-blue-500/20"
        >
          Find More Sessions
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-3 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('registered')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'registered'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CheckCircle className="w-4 h-4" />
          Reserved Seats ({scheduleData.registered.length})
        </button>

        <button
          onClick={() => setActiveTab('bookmarked')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'bookmarked'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          Bookmarked Keynotes ({scheduleData.bookmarked.length})
        </button>
      </div>

      {displayList.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-slate-200 p-8 max-w-md mx-auto space-y-3">
          <Calendar className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">
            No {activeTab === 'registered' ? 'Registered' : 'Bookmarked'} Sessions
          </h3>
          <p className="text-xs text-slate-500">
            Visit any expo details page to explore keynote tracks and reserve seats.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {displayList.map((session) => (
            <div
              key={session._id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-50 text-blue-700">
                    {session.category}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {session.expo?.title}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-base">{session.title}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{session.description}</p>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-slate-100 overflow-hidden shrink-0">
                    <img
                      src={
                        session.speakerPhoto ||
                        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'
                      }
                      alt={session.speakerName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-xs">{session.speakerName}</p>
                    <p className="text-[10px] text-slate-400">{session.speakerBio || 'Industry Specialist'}</p>
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-500 space-y-1">
                  <p>📍 Room: <span className="text-slate-800 font-medium">{session.venue}</span></p>
                  <p>⏰ Time: <span className="text-slate-800 font-medium">{session.startTime} – {session.endTime}</span></p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                {activeTab === 'registered' ? (
                  <>
                    <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> Seat Guaranteed
                    </span>
                    <button
                      onClick={() => handleCancelSession(session._id)}
                      className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
                    >
                      Release Seat
                    </button>
                  </>
                ) : (
                  <>
                    <span className="text-xs text-slate-500">Bookmarked</span>
                    <button
                      onClick={() => handleRemoveBookmark(session._id)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-semibold transition"
                    >
                      Remove Bookmark
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EventSchedule;
