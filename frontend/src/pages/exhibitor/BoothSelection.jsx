import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../../api/axios';
import FloorPlan from '../../components/FloorPlan';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  Grid,
  CheckCircle,
  Building,
  DollarSign,
  AlertCircle
} from 'lucide-react';

const BoothSelection = () => {
  const [searchParams] = useSearchParams();
  const urlExpoId = searchParams.get('expoId');

  const [approvedExpos, setApprovedExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchApprovedExpos = async () => {
      try {
        setLoading(true);
        const res = await API.get('/applications/my');
        if (res.data.success) {
          const approved = res.data.data
            .filter((a) => a.status === 'approved' && a.expo)
            .map((a) => a.expo);

          setApprovedExpos(approved);

          if (urlExpoId && approved.some((e) => e._id === urlExpoId)) {
            setSelectedExpoId(urlExpoId);
          } else if (approved.length > 0) {
            setSelectedExpoId(approved[0]._id);
          }
        }
      } catch (e) {
        toast.error('Failed to load approved exhibitions');
      } finally {
        setLoading(false);
      }
    };

    fetchApprovedExpos();
  }, [urlExpoId]);

  if (loading) return <LoadingSpinner text="Checking booth eligibility..." />;

  if (approvedExpos.length === 0) {
    return (
      <div className="py-16 text-center bg-white rounded-3xl border border-slate-200 p-8 max-w-xl mx-auto space-y-3">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold text-slate-900">No Approved Applications Yet</h3>
        <p className="text-xs text-slate-500 leading-relaxed">
          You must apply for an expo and have your application approved by the organizer before selecting a booth space.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Space Reservation</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Booth Space Selection & Booking</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Select an available green booth on the interactive floor plan to reserve your company's physical expo location.
        </p>
      </div>

      {/* Target Expo Switcher */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
          <Grid className="w-4 h-4 text-blue-600" />
          Exhibition with Approved Eligibility:
        </label>
        <select
          value={selectedExpoId}
          onChange={(e) => setSelectedExpoId(e.target.value)}
          className="w-full sm:w-96 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          {approvedExpos.map((expo) => (
            <option key={expo._id} value={expo._id}>
              {expo.title} ({expo.city})
            </option>
          ))}
        </select>
      </div>

      {/* Interactive Floor Plan */}
      {selectedExpoId && (
        <FloorPlan expoId={selectedExpoId} interactive={true} />
      )}
    </div>
  );
};

export default BoothSelection;
