import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  Users,
  Search,
  Ticket,
  Calendar,
  XCircle,
  Download,
  CheckCircle,
  Filter
} from 'lucide-react';

const AttendeeManagement = () => {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('all');

  const fetchExpos = async () => {
    try {
      const res = await API.get('/expos?status=all');
      if (res.data.success) {
        setExpos(res.data.data);
      }
    } catch (e) {
      console.warn('Could not fetch expos list');
    }
  };

  const fetchRegistrations = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (selectedExpoId !== 'all') params.expoId = selectedExpoId;

      const res = await API.get('/registrations', { params });
      if (res.data.success) {
        setRegistrations(res.data.data);
      }
    } catch (e) {
      toast.error('Failed to load registrations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpos();
  }, []);

  useEffect(() => {
    fetchRegistrations();
  }, [statusFilter, selectedExpoId]);

  const handleCancelTicket = async (id) => {
    if (!window.confirm('Cancel this attendee registration?')) return;
    try {
      const res = await API.post(`/registrations/${id}/cancel`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchRegistrations();
      }
    } catch (e) {
      toast.error('Failed to cancel registration');
    }
  };

  const handleExportCSV = async () => {
    try {
      const params = selectedExpoId !== 'all' ? `?type=registrations&expoId=${selectedExpoId}` : '?type=registrations';
      const response = await API.get(`/analytics/export${params}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `eventsphere-attendees-${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Attendee report downloaded successfully!');
    } catch (e) {
      toast.error('Export failed');
    }
  };

  const filtered = registrations.filter((r) => {
    const term = search.toLowerCase();
    const nameMatch = r.attendee?.name?.toLowerCase().includes(term);
    const emailMatch = r.attendee?.email?.toLowerCase().includes(term);
    const ticketMatch = r.ticketNumber?.toLowerCase().includes(term);
    return nameMatch || emailMatch || ticketMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Visitor Governance</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Attendee & Ticket Registrations</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor registered delegates, audit ticket numbers, revoke access passes, and export attendance records.
          </p>
        </div>

        <button
          onClick={handleExportCSV}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-md shadow-blue-500/20 flex items-center gap-1.5"
        >
          <Download className="w-4 h-4" />
          Export Attendees CSV
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search attendee name, email, or ticket number..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <select
          value={selectedExpoId}
          onChange={(e) => setSelectedExpoId(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="all">All Exhibitions</option>
          {expos.map((e) => (
            <option key={e._id} value={e._id}>{e.title}</option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="all">All Statuses</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Registrations Table */}
      {loading ? (
        <LoadingSpinner text="Loading attendee records..." />
      ) : filtered.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-sm">No attendee registrations match your query.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Attendee Info</th>
                  <th className="px-6 py-3.5">Ticket Number</th>
                  <th className="px-6 py-3.5">Exhibition</th>
                  <th className="px-6 py-3.5">Registered Date</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((reg) => (
                  <tr key={reg._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                          {reg.attendee?.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{reg.attendee?.name}</p>
                          <p className="text-slate-400 text-[11px]">{reg.attendee?.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-md text-xs border border-blue-200">
                        {reg.ticketNumber}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{reg.expo?.title}</p>
                      <p className="text-[11px] text-slate-400">{reg.expo?.city}</p>
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {new Date(reg.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          reg.status === 'confirmed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {reg.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      {reg.status === 'confirmed' && (
                        <button
                          onClick={() => handleCancelTicket(reg._id)}
                          className="px-3 py-1 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 text-xs font-semibold transition"
                        >
                          Revoke Pass
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendeeManagement;
