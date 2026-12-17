import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  Star,
  MessageSquare,
  CheckCircle,
  Clock,
  Send,
  AlertTriangle,
  Filter
} from 'lucide-react';

const FeedbackManagement = () => {
  const [feedbackList, setFeedbackList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  // Response modal state
  const [respondModalOpen, setRespondModalOpen] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [adminResponse, setAdminResponse] = useState('');
  const [resolveStatus, setResolveStatus] = useState('resolved');
  const [submitting, setSubmitting] = useState(false);

  const fetchFeedback = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await API.get('/feedback', { params });
      if (res.data.success) {
        setFeedbackList(res.data.data);
      }
    } catch (e) {
      toast.error('Failed to load feedback');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, [statusFilter]);

  const openRespondModal = (fb) => {
    setSelectedFeedback(fb);
    setAdminResponse(fb.adminResponse || '');
    setResolveStatus('resolved');
    setRespondModalOpen(true);
  };

  const handleSendResponse = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await API.put(`/feedback/${selectedFeedback._id}/respond`, {
        adminResponse,
        status: resolveStatus
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setRespondModalOpen(false);
        fetchFeedback();
      }
    } catch (e) {
      toast.error('Failed to save response');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Quality & Support</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Feedback & Complaint Management</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Review user ratings, address operational complaints, and dispatch official organizer responses.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex items-center gap-2">
          {['all', 'pending', 'reviewed', 'resolved'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition ${
                statusFilter === st
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingSpinner text="Loading user feedback submissions..." />
      ) : feedbackList.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-sm">No feedback items found under status "{statusFilter}".</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {feedbackList.map((fb) => (
            <div
              key={fb._id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-amber-500 font-bold text-sm">
                      {'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-slate-100 text-slate-700">
                      {fb.category}
                    </span>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                      fb.status === 'resolved'
                        ? 'bg-emerald-100 text-emerald-800'
                        : fb.status === 'reviewed'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {fb.status}
                  </span>
                </div>

                <p className="text-xs text-slate-700 leading-relaxed font-medium">"{fb.message}"</p>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>
                    By <span className="font-semibold text-slate-800">{fb.user?.name}</span> ({fb.user?.role})
                  </span>
                  <span>{fb.expo?.title}</span>
                </div>

                {fb.adminResponse && (
                  <div className="mt-3 p-3 rounded-xl bg-blue-50/80 border border-blue-100 text-xs text-blue-900">
                    <span className="font-bold block text-[11px] mb-0.5">Admin Response:</span>
                    <p>{fb.adminResponse}</p>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => openRespondModal(fb)}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white font-semibold text-xs transition flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  {fb.adminResponse ? 'Update Response' : 'Reply & Resolve'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RESPOND MODAL */}
      <Modal
        isOpen={respondModalOpen}
        onClose={() => setRespondModalOpen(false)}
        title="Respond to Feedback / Complaint"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSendResponse} className="space-y-4 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-slate-400 block text-[10px] uppercase font-bold">User Feedback</span>
            <p className="text-slate-800 italic mt-1 font-medium">"{selectedFeedback?.message}"</p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Official Response Message</label>
            <textarea
              rows={4}
              required
              value={adminResponse}
              onChange={(e) => setAdminResponse(e.target.value)}
              placeholder="e.g. Thank you for notifying us. We have instructed the venue facilities team..."
              className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Update Status</label>
            <select
              value={resolveStatus}
              onChange={(e) => setResolveStatus(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="resolved">Resolved</option>
              <option value="reviewed">Reviewed (In Progress)</option>
              <option value="pending">Pending</option>
            </select>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRespondModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
            >
              {submitting ? 'Sending...' : 'Send Response'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default FeedbackManagement;
