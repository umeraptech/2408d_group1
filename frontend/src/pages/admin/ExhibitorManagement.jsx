import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  ClipboardCheck,
  Check,
  X,
  FileText,
  Building,
  Mail,
  Phone,
  Calendar,
  AlertCircle,
  ExternalLink
} from 'lucide-react';

const ExhibitorManagement = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState(null);

  // Reject modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectingAppId, setRejectingAppId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [processing, setProcessing] = useState(false);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await API.get('/applications', { params });
      if (res.data.success) {
        setApplications(res.data.data);
      }
    } catch (e) {
      toast.error('Failed to load exhibitor applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const handleApprove = async (id) => {
    try {
      setProcessing(true);
      const res = await API.put(`/applications/${id}/status`, { status: 'approved' });
      if (res.data.success) {
        toast.success('Exhibitor application APPROVED! Notification dispatched.');
        fetchApplications();
      }
    } catch (e) {
      toast.error('Approval failed');
    } finally {
      setProcessing(false);
    }
  };

  const openRejectModal = (id) => {
    setRejectingAppId(id);
    setRejectionReason('Documents or booth requirements could not be verified.');
    setRejectModalOpen(true);
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    try {
      setProcessing(true);
      const res = await API.put(`/applications/${rejectingAppId}/status`, {
        status: 'rejected',
        rejectionReason
      });
      if (res.data.success) {
        toast.success('Application rejected and reason transmitted to exhibitor.');
        setRejectModalOpen(false);
        fetchApplications();
      }
    } catch (e) {
      toast.error('Rejection failed');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Onboarding & Compliance</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Exhibitor Applications</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Review company credentials, compliance files, and approve/reject booth allocation eligibility.
          </p>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          {['all', 'pending', 'approved', 'rejected'].map((st) => (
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
        <LoadingSpinner text="Loading applications pipeline..." />
      ) : applications.length === 0 ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-sm">No applications found under status "{statusFilter}".</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Exhibitor Company</th>
                  <th className="px-6 py-3.5">Target Exhibition</th>
                  <th className="px-6 py-3.5">Booth Preference</th>
                  <th className="px-6 py-3.5">Applied Date</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5 text-right">Review Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-bold text-slate-900 text-sm">
                          {app.exhibitor?.companyName || 'Unknown Company'}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">
                          Rep: {app.user?.name} ({app.user?.email})
                        </p>
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <p className="font-semibold text-slate-800">{app.expo?.title || 'Unknown Expo'}</p>
                      <p className="text-[11px] text-slate-400">{app.expo?.category}</p>
                    </td>

                    <td className="px-6 py-4">
                      <span className="px-2.5 py-0.5 rounded text-[11px] font-semibold bg-slate-100 text-slate-700">
                        {app.boothPreference || 'Standard'}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-slate-500">
                      {new Date(app.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          app.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : app.status === 'rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {app.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {app.status === 'pending' ? (
                          <>
                            <button
                              onClick={() => handleApprove(app._id)}
                              disabled={processing}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs transition flex items-center gap-1"
                              title="Approve Application"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => openRejectModal(app._id)}
                              disabled={processing}
                              className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200 font-semibold text-xs transition flex items-center gap-1"
                              title="Reject Application"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">
                            Reviewed by {app.reviewedBy?.name || 'Admin'}
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Reject Exhibitor Application"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmReject} className="space-y-4 text-xs">
          <p className="text-slate-500">
            Please state the justification for rejecting this exhibitor application. This reason will be recorded and notified to the applicant.
          </p>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Rejection Reason</label>
            <textarea
              rows={4}
              required
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-rose-500 focus:outline-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={processing}
              className="px-4 py-2 rounded-xl bg-rose-600 text-white font-semibold hover:bg-rose-700 transition"
            >
              {processing ? 'Processing...' : 'Confirm Rejection'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExhibitorManagement;
