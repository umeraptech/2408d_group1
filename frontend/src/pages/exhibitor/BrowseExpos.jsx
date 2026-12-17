import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import API from '../../api/axios';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  Calendar,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Upload,
  ArrowRight,
  Filter
} from 'lucide-react';

const BrowseExpos = () => {
  const [searchParams] = useSearchParams();
  const preselectedExpoId = searchParams.get('expoId');

  const [expos, setExpos] = useState([]);
  const [myApplications, setMyApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  // Application modal state
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [selectedExpo, setSelectedExpo] = useState(null);
  const [boothPreference, setBoothPreference] = useState('Standard');
  const [notes, setNotes] = useState('');
  const [docFiles, setDocFiles] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [exposRes, appsRes] = await Promise.all([
        API.get('/expos?status=published'),
        API.get('/applications/my')
      ]);

      if (exposRes.data.success) {
        setExpos(exposRes.data.data);
      }
      if (appsRes.data.success) {
        setMyApplications(appsRes.data.data);
      }

      // Check if URL has preselected expoId
      if (preselectedExpoId && exposRes.data.data) {
        const found = exposRes.data.data.find((e) => e._id === preselectedExpoId);
        if (found) {
          openApplyModal(found);
        }
      }
    } catch (err) {
      toast.error('Could not load exhibitions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [preselectedExpoId]);

  const openApplyModal = (expo) => {
    // Check if already applied
    const existing = myApplications.find(
      (a) => (a.expo?._id || a.expo) === expo._id
    );
    if (existing) {
      toast('You have already applied for this expo. Status: ' + existing.status, {
        icon: 'ℹ️'
      });
      return;
    }

    setSelectedExpo(expo);
    setBoothPreference('Standard');
    setNotes('');
    setDocFiles([]);
    setApplyModalOpen(true);
  };

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('expoId', selectedExpo._id);
      formData.append('boothPreference', boothPreference);
      formData.append('notes', notes);

      if (docFiles && docFiles.length > 0) {
        for (let i = 0; i < docFiles.length; i++) {
          formData.append('documents', docFiles[i]);
        }
      }

      const res = await API.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data.success) {
        toast.success(res.data.message);
        setApplyModalOpen(false);
        fetchData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Application submission failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading available exhibitions..." />;

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Exhibition Portfolio</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Available Expos & Trade Summits</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Submit your company profile and compliance documentation to secure booth eligibility at top exhibitions.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {expos.map((expo) => {
          const app = myApplications.find(
            (a) => (a.expo?._id || a.expo) === expo._id
          );

          return (
            <div
              key={expo._id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs flex flex-col justify-between"
            >
              <div>
                <div className="h-44 relative overflow-hidden">
                  <img
                    src={
                      expo.bannerImage ||
                      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80'
                    }
                    alt={expo.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase bg-white/95 text-slate-900 shadow-xs">
                    {expo.category}
                  </span>
                </div>

                <div className="p-5">
                  <h3 className="font-bold text-slate-900 text-base">{expo.title}</h3>
                  <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">{expo.description}</p>

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      <span>
                        {new Date(expo.startDate).toLocaleDateString()} – {new Date(expo.endDate).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span className="truncate">{expo.venue}, {expo.city}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-5 pt-0 border-t border-slate-100 mt-2">
                {app ? (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500">Application Status:</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          app.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : app.status === 'rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {app.status}
                      </span>
                    </div>

                    {app.status === 'approved' && (
                      <Link
                        to={`/dashboard/reserve-booth?expoId=${expo._id}`}
                        className="w-full py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5"
                      >
                        Select & Reserve Booth <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    )}

                    {app.status === 'rejected' && app.rejectionReason && (
                      <p className="text-[11px] text-rose-600 italic">
                        Rejection reason: {app.rejectionReason}
                      </p>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => openApplyModal(expo)}
                    className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-sm"
                  >
                    Apply for Participation
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* APPLICATION MODAL */}
      <Modal
        isOpen={applyModalOpen}
        onClose={() => setApplyModalOpen(false)}
        title={`Apply for ${selectedExpo?.title}`}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleApplySubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Booth Type Preference</label>
            <select
              value={boothPreference}
              onChange={(e) => setBoothPreference(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              <option value="Standard">Standard Booth (10x10 ft)</option>
              <option value="Premium">Premium Aisle Booth (15x15 ft)</option>
              <option value="Corner">Corner High-Footfall Space</option>
              <option value="Island">Centerpiece Island Pavilion (20x20 ft)</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Exhibition Notes & Equipment Requirements
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Bringing physical machinery, require 3-phase power, 50A connection..."
              className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Upload Compliance Documents (PDF, DOCX, Certificates)
            </label>
            <input
              type="file"
              multiple
              accept=".pdf,.doc,.docx,image/*"
              onChange={(e) => setDocFiles(e.target.files)}
              className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setApplyModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
            >
              {submitting ? 'Submitting Application...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BrowseExpos;
