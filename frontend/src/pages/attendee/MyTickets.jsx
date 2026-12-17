import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  Ticket,
  Calendar,
  MapPin,
  Clock,
  XCircle,
  Download,
  CheckCircle,
  Share2
} from 'lucide-react';
import { Link } from 'react-router-dom';

const MyTickets = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const res = await API.get('/registrations/my');
      if (res.data.success) {
        setRegistrations(res.data.data);
      }
    } catch (err) {
      toast.error('Could not load your tickets');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleCancelTicket = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this exhibition pass? Your reserved seat will be returned to the pool.')) {
      return;
    }
    try {
      const res = await API.post(`/registrations/${id}/cancel`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchRegistrations();
      }
    } catch (err) {
      toast.error('Failed to cancel pass');
    }
  };

  if (loading) return <LoadingSpinner text="Retrieving digital passes..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Access Passes</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">My Digital Exhibition Tickets</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Present your unique ticket number or digital pass badge at the entrance turnstiles.
          </p>
        </div>

        <Link
          to="/expos"
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-md shadow-blue-500/20"
        >
          Browse Upcoming Expos
        </Link>
      </div>

      {registrations.length === 0 ? (
        <div className="py-20 text-center bg-white rounded-3xl border border-slate-200 p-8 max-w-md mx-auto space-y-3">
          <Ticket className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">No Tickets Found</h3>
          <p className="text-xs text-slate-500">
            You haven't registered for any exhibitions yet. Explore our calendar to claim your free passes.
          </p>
          <Link
            to="/expos"
            className="inline-block mt-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-xs"
          >
            Find an Expo
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {registrations.map((reg) => (
            <div
              key={reg._id}
              className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              {/* Ticket Top Part */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-blue-50 text-blue-700">
                    {reg.expo?.category || 'Expo Pass'}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                      reg.status === 'confirmed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {reg.status}
                  </span>
                </div>

                <h3 className="font-bold text-slate-900 text-lg">{reg.expo?.title}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{reg.expo?.description}</p>

                <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-2 text-xs text-slate-700">
                  <p className="flex items-center gap-2 font-medium">
                    <Calendar className="w-4 h-4 text-blue-600" />
                    {new Date(reg.expo?.startDate).toLocaleDateString()} – {new Date(reg.expo?.endDate).toLocaleDateString()}
                  </p>
                  <p className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    {reg.expo?.startTime || '09:00'} – {reg.expo?.endTime || '18:00'}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-rose-600" />
                    {reg.expo?.venue}, {reg.expo?.city}
                  </p>
                </div>
              </div>

              {/* Perforated Divider */}
              <div className="relative border-t-2 border-dashed border-slate-200 my-1">
                <div className="absolute -top-3 -left-3 w-6 h-6 rounded-full bg-slate-50 border-r border-slate-200" />
                <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-slate-50 border-l border-slate-200" />
              </div>

              {/* Ticket Bottom Stub */}
              <div className="p-6 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">
                    Digital Ticket Identifier
                  </span>
                  <span className="font-mono text-base font-black text-slate-900">
                    {reg.ticketNumber}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/dashboard/floor-plan?expoId=${reg.expo?._id}`}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition"
                  >
                    View Floor Plan
                  </Link>

                  {reg.status === 'confirmed' && (
                    <button
                      onClick={() => handleCancelTicket(reg._id)}
                      className="px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition"
                    >
                      Cancel Pass
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTickets;
