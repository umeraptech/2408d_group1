import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  Calendar,
  Plus,
  Edit2,
  Trash2,
  MapPin,
  Clock,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle
} from 'lucide-react';

const ExpoManagement = () => {
  const [expos, setExpos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpo, setEditingExpo] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Technology & AI');
  const [theme, setTheme] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('18:00');
  const [venue, setVenue] = useState('');
  const [city, setCity] = useState('');
  const [country, setCountry] = useState('United States');
  const [maxAttendees, setMaxAttendees] = useState(1000);
  const [status, setStatus] = useState('published');
  const [bannerFile, setBannerFile] = useState(null);

  const fetchExpos = async () => {
    try {
      setLoading(true);
      const res = await API.get('/expos?status=all');
      if (res.data.success) {
        setExpos(res.data.data);
      }
    } catch (e) {
      toast.error('Failed to load expos');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpos();
  }, []);

  const openCreateModal = () => {
    setEditingExpo(null);
    setTitle('');
    setDescription('');
    setCategory('Technology & AI');
    setTheme('');
    setStartDate('');
    setEndDate('');
    setStartTime('09:00');
    setEndTime('18:00');
    setVenue('');
    setCity('');
    setCountry('United States');
    setMaxAttendees(1000);
    setStatus('published');
    setBannerFile(null);
    setModalOpen(true);
  };

  const openEditModal = (expo) => {
    setEditingExpo(expo);
    setTitle(expo.title);
    setDescription(expo.description);
    setCategory(expo.category);
    setTheme(expo.theme || '');
    setStartDate(expo.startDate ? expo.startDate.split('T')[0] : '');
    setEndDate(expo.endDate ? expo.endDate.split('T')[0] : '');
    setStartTime(expo.startTime || '09:00');
    setEndTime(expo.endTime || '18:00');
    setVenue(expo.venue);
    setCity(expo.city);
    setCountry(expo.country);
    setMaxAttendees(expo.maxAttendees);
    setStatus(expo.status);
    setBannerFile(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('title', title);
      formData.append('description', description);
      formData.append('category', category);
      formData.append('theme', theme);
      formData.append('startDate', startDate);
      formData.append('endDate', endDate);
      formData.append('startTime', startTime);
      formData.append('endTime', endTime);
      formData.append('venue', venue);
      formData.append('city', city);
      formData.append('country', country);
      formData.append('maxAttendees', maxAttendees);
      formData.append('status', status);

      if (bannerFile) {
        formData.append('bannerImage', bannerFile);
      }

      if (editingExpo) {
        const res = await API.put(`/expos/${editingExpo._id}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (res.data.success) {
          toast.success('Expo updated successfully!');
        }
      } else {
        const res = await API.post('/expos', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
        if (res.data.success) {
          toast.success('New Expo created successfully!');
        }
      }

      setModalOpen(false);
      fetchExpos();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save expo';
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this Expo? All related booths and sessions will also be removed.')) {
      return;
    }
    try {
      const res = await API.delete(`/expos/${id}`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchExpos();
      }
    } catch (e) {
      toast.error('Failed to delete expo');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Event Operations</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Expo & Trade Show Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Create, edit, schedule, and control the lifecycle of all exhibitions on EventSphere.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-md shadow-blue-500/20 flex items-center gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Create New Expo
        </button>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading exhibitions..." />
      ) : expos.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-sm">No exhibitions found. Click "Create New Expo" to get started.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Expo Title & Category</th>
                  <th className="px-6 py-3.5">Dates & Hours</th>
                  <th className="px-6 py-3.5">Venue Location</th>
                  <th className="px-6 py-3.5">Capacity</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {expos.map((expo) => (
                  <tr key={expo._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                          <img
                            src={expo.bannerImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=150&q=80'}
                            alt={expo.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{expo.title}</p>
                          <span className="text-[10px] font-semibold text-blue-600 uppercase">
                            {expo.category}
                          </span>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      <div className="space-y-0.5">
                        <p className="font-medium text-slate-800">
                          {new Date(expo.startDate).toLocaleDateString()} – {new Date(expo.endDate).toLocaleDateString()}
                        </p>
                        <p className="text-slate-400 text-[11px]">{expo.startTime} – {expo.endTime}</p>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-slate-600">
                      <p className="font-medium text-slate-800">{expo.venue}</p>
                      <p className="text-slate-400 text-[11px]">{expo.city}, {expo.country}</p>
                    </td>

                    <td className="px-6 py-4 text-slate-700 font-semibold">
                      {expo.currentAttendeesCount || 0} / {expo.maxAttendees}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          expo.status === 'published'
                            ? 'bg-emerald-100 text-emerald-800'
                            : expo.status === 'ongoing'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {expo.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(expo)}
                          className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-blue-600 hover:bg-slate-50 transition"
                          title="Edit Expo"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(expo._id)}
                          className="p-1.5 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 transition"
                          title="Delete Expo"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingExpo ? 'Edit Exhibition' : 'Create New Exhibition'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Expo Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. World AI & Quantum Summit 2026"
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
              placeholder="Detailed overview of themes, expected audience, and highlights..."
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="Technology & AI">Technology & AI</option>
                <option value="Green Energy & Environment">Green Energy & Environment</option>
                <option value="Healthcare & Medical">Healthcare & Medical</option>
                <option value="Automobile & Mobility">Automobile & Mobility</option>
                <option value="Fashion & Retail">Fashion & Retail</option>
                <option value="Education & EdTech">Education & EdTech</option>
                <option value="General Business">General Business</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Key Theme / Motto</label>
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="e.g. Frontier Autonomous Systems"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">End Date</label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Venue Name</label>
              <input
                type="text"
                required
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="e.g. Convention Center"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                required
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. San Francisco"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Country</label>
              <input
                type="text"
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="e.g. USA"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Max Attendee Capacity</label>
              <input
                type="number"
                min="10"
                value={maxAttendees}
                onChange={(e) => setMaxAttendees(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Banner Image (Optional file upload)</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setBannerFile(e.target.files[0])}
              className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex justify-end gap-2">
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
              className="px-5 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
            >
              {submitting ? 'Saving...' : editingExpo ? 'Update Expo' : 'Create Expo'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExpoManagement;
