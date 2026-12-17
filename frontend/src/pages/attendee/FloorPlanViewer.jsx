import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../../api/axios';
import FloorPlan from '../../components/FloorPlan';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import { Grid, MapPin, Search } from 'lucide-react';

const FloorPlanViewer = () => {
  const [searchParams] = useSearchParams();
  const urlExpoId = searchParams.get('expoId');

  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchExpos = async () => {
      try {
        setLoading(true);
        const res = await API.get('/expos?status=all');
        if (res.data.success && res.data.data.length > 0) {
          setExpos(res.data.data);
          if (urlExpoId && res.data.data.some((e) => e._id === urlExpoId)) {
            setSelectedExpoId(urlExpoId);
          } else {
            setSelectedExpoId(res.data.data[0]._id);
          }
        }
      } catch (err) {
        toast.error('Failed to load exhibitions');
      } finally {
        setLoading(false);
      }
    };

    fetchExpos();
  }, [urlExpoId]);

  if (loading) return <LoadingSpinner text="Rendering interactive floor plan map..." />;

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Venue Exploration</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Interactive Exhibition Floor Plan</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Navigate physical exhibition halls, locate corporate exhibitor booths, and preview product displays.
        </p>
      </div>

      {/* Expo Switcher */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
          <Grid className="w-4 h-4 text-blue-600" />
          Select Exhibition to Explore:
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

      {/* Embedded FloorPlan */}
      {selectedExpoId && (
        <FloorPlan expoId={selectedExpoId} interactive={true} />
      )}
    </div>
  );
};

export default FloorPlanViewer;
