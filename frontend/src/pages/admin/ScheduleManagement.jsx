import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  Clock,
  Plus,
  Edit2,
  Trash2,
  Users,
  Calendar,
  MapPin,
  Mic
} from 'lucide-react';

const ScheduleManagement = () => {
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal & Form state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [speakerName, setSpeakerName] = useState('');
  const [speakerBio, setSpeakerBio] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:30');
  const [venue, setVenue] = useState('Main Auditorium');
  const [category, setCategory] = useState('Keynote');
  const [maxParticipants, setMaxParticipants] = useState(150);
  const [speakerFile, setSpeakerFile] = useState(null);

  useEffect(() => {
    const fetchExpos = async () => {
      try {
        setLoading(true);
        const res = await API.get('/expos?status=all');
        if (res.data.success && res.data.data.length > 0) {
          setExpos(res.data.data);
          setSelectedExpoId(res.data.data[0]._id);
        }
      } catch (e) {
        toast.error('Failed to load expos');
      } finally {
        setLoading(false);
      }
    };
    fetchExpos();
  }, []);

  const fetchSessions = async () => {
    if (!selectedExpoId) return;
    try {
      const res = await API.get(`/sessions?expoId=${selectedExpoId}`);
      if (res.data.success) {
        setSessions(res.data.data);
      }
    } catch (e) {
      toast.error('Could not load sessions');
    }
  };

  useEffect(() => {
    fetchSessions();
  }, [selectedExpoId]);

  const openCreateModal = () => {
    setEditingSession(null);
    setTitle('');
    setDescription('');
    setSpeakerName('');
    setSpeakerBio('');
    setDate('');
    setStartTime('10:00');
    setEndTime('11:30');
    setVenue('Main Auditorium');
    setCategory('Keynote');
    setMaxParticipants(150);
    setSpeakerFile(null);
    setModalOpen(true);
  };

  const openEditModal = (s) => {
    setEditingSession(s);
    setTitle(s.title);
    setDescription(s.description);
    setSpeakerName(s.speakerName);
    setSpeakerBio(s.speakerBio || '');
    setDate(s.date ? s.date.split('T')[0] : '');
    setStartTime(s.startTime);
    setEndTime(s.endTime);
    setVenue(s.venue);
    setCategory(s.category);
    setMaxParticipants(s.maxParticipants);
    setSpeakerFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('expo', selectedExpoId);
      formData.append('title', title);
      formData.append('description', description);
      formData.append('speakerName', speakerName);
      formData.append('speakerBio', speakerBio);
      formData.append('date', date);
      formData.append('startTime', startTime);
      formData.append('endTime', endTime);
      formData.append('venue', venue);
      formData.append('category', category);
      formData.append('maxParticipants', maxParticipants);

      if (speakerFile) {
        formData.append('speakerPhoto', speakerFile);
      }

      if (editingSession) {
        await API.put(`/sessions/${editingSession._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('Session updated successfully!');
      } else {
        await API.post('/sessions', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        toast.success('New session created successfully!');
      }

      setModalOpen(false);
      fetchSessions();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save session');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this session from the schedule?')) return;
    try {
      await API.delete(`/sessions/${id}`);
      toast.success('Session removed');
      fetchSessions();
    } catch (e) {
      toast.error('Failed to delete session');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Event Timetable</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Schedule & Sessions Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Organize keynote tracks, panels, workshops, and manage seat capacities for attendees.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-md shadow-blue-500/20 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add New Session
        </button>
      </div>

      {/* Select Expo */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-600" />
          Select Exhibition:
        </label>
        <select
          value={selectedExpoId}
          onChange={(e) => setSelectedExpoId(e.target.value)}
          className="w-full sm:w-96 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          {expos.map((expo) => (
            <option key={expo._id} value={expo._id}>
              {expo.title} ({expo.city})
            </option>
          ))}
        </select>
      </div>

      {/* Sessions Grid */}
      {sessions.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-sm">No sessions scheduled for this exhibition. Click "Add New Session" to create one.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sessions.map((session) => (
            <div
              key={session._id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-50 text-blue-700">
                    {session.category}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => openEditModal(session)}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-slate-50"
                      title="Edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(session._id)}
                      className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <h3 className="font-bold text-slate-900 text-base">{session.title}</h3>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{session.description}</p>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-slate-100 overflow-hidden shrink-0">
                    <img
                      src={session.speakerPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                      alt={session.speakerName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-bold text-slate-800 text-xs">{session.speakerName}</p>
                    <p className="text-[11px] text-slate-400">{session.speakerBio || 'Featured Keynote Speaker'}</p>
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-500 space-y-1">
                  <p>📍 Venue: <span className="text-slate-800 font-medium">{session.venue}</span></p>
                  <p>⏰ Time: <span className="text-slate-800 font-medium">{session.startTime} – {session.endTime}</span></p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  Registered: <span className="font-bold text-slate-800">{session.currentParticipantsCount || 0}</span> / {session.maxParticipants} seats
                </span>
                <span className="font-semibold text-blue-600">
                  {Math.round(((session.currentParticipantsCount || 0) / (session.maxParticipants || 1)) * 100)}% Full
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SESSION MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingSession ? 'Edit Session' : 'Add New Session / Workshop'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Session Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. AI Autonomous Agents Architecture"
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Abstract, learning outcomes, and technical topics..."
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Speaker Name</label>
              <input
                type="text"
                required
                value={speakerName}
                onChange={(e) => setSpeakerName(e.target.value)}
                placeholder="e.g. Dr. Jane Smith"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="Keynote">Keynote</option>
                <option value="Workshop">Workshop</option>
                <option value="Panel">Panel Discussion</option>
                <option value="Presentation">Presentation</option>
                <option value="Networking">Networking</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Start Time</label>
              <input
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">End Time</label>
              <input
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Venue / Room</label>
              <input
                type="text"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="e.g. Auditorium Hall A"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Max Seat Capacity</label>
              <input
                type="number"
                min="1"
                required
                value={maxParticipants}
                onChange={(e) => setMaxParticipants(parseInt(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Speaker Photo (Optional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setSpeakerFile(e.target.files[0])}
              className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
            >
              {submitting ? 'Saving...' : editingSession ? 'Update Session' : 'Create Session'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ScheduleManagement;
