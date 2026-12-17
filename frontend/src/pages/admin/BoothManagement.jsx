import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import FloorPlan from '../../components/FloorPlan';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  Grid,
  Plus,
  Layers,
  Building,
  DollarSign,
  Maximize2,
  Trash2,
  CheckCircle,
  Sparkles
} from 'lucide-react';

const BoothManagement = () => {
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [loading, setLoading] = useState(true);
  const [floorPlanKey, setFloorPlanKey] = useState(1);

  // Single booth modal
  const [singleModalOpen, setSingleModalOpen] = useState(false);
  const [boothNumber, setBoothNumber] = useState('');
  const [category, setCategory] = useState('Standard');
  const [size, setSize] = useState('10x10 ft');
  const [price, setPrice] = useState(800);
  const [location, setLocation] = useState('Main Exhibition Hall');
  const [gridRow, setGridRow] = useState(1);
  const [gridCol, setGridCol] = useState(1);

  // Batch generation modal
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchRows, setBatchRows] = useState(4);
  const [batchCols, setBatchCols] = useState(6);
  const [batchPrefix, setBatchPrefix] = useState('B');
  const [basePrice, setBasePrice] = useState(800);

  // Assign booth modal
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [boothToAssign, setBoothToAssign] = useState(null);
  const [approvedExhibitors, setApprovedExhibitors] = useState([]);
  const [selectedExhibitorId, setSelectedExhibitorId] = useState('');

  const [submitting, setSubmitting] = useState(false);

  // Load expos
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

  // Load approved exhibitors for current expo
  const fetchApprovedExhibitors = async () => {
    if (!selectedExpoId) return;
    try {
      const res = await API.get(`/applications?expoId=${selectedExpoId}&status=approved`);
      if (res.data.success) {
        setApprovedExhibitors(res.data.data.map((a) => a.exhibitor).filter(Boolean));
      }
    } catch (e) {
      console.warn('Could not load approved exhibitors');
    }
  };

  useEffect(() => {
    fetchApprovedExhibitors();
  }, [selectedExpoId]);

  // Create single booth
  const handleCreateSingle = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await API.post('/booths', {
        expo: selectedExpoId,
        boothNumber,
        category,
        size,
        price,
        location,
        gridRow,
        gridCol
      });
      if (res.data.success) {
        toast.success(`Booth ${boothNumber} created!`);
        setSingleModalOpen(false);
        setFloorPlanKey((prev) => prev + 1);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create booth');
    } finally {
      setSubmitting(false);
    }
  };

  // Batch generate
  const handleBatchGenerate = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await API.post('/booths/batch', {
        expoId: selectedExpoId,
        rows: batchRows,
        cols: batchCols,
        prefix: batchPrefix,
        basePrice
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setBatchModalOpen(false);
        setFloorPlanKey((prev) => prev + 1);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Batch generation failed');
    } finally {
      setSubmitting(false);
    }
  };

  // Open assign modal from floor plan
  const handleSelectBooth = (booth) => {
    if (booth.status === 'available') {
      setBoothToAssign(booth);
      setAssignModalOpen(true);
    }
  };

  // Confirm assign
  const handleConfirmAssign = async (e) => {
    e.preventDefault();
    if (!selectedExhibitorId) {
      toast.error('Please select an exhibitor');
      return;
    }
    try {
      setSubmitting(true);
      const res = await API.post(`/booths/${boothToAssign._id}/assign`, {
        exhibitorId: selectedExhibitorId,
        status: 'occupied'
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setAssignModalOpen(false);
        setFloorPlanKey((prev) => prev + 1);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Assignment failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Floor Layout Engine</span>
          <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Booth Space & Floor Plan Builder</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure exhibition layout grids, automate batch numbering, and allocate booths to exhibitors.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setBatchModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            Batch Grid Generator
          </button>
          <button
            onClick={() => setSingleModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Add Single Booth
          </button>
        </div>
      </div>

      {/* Select Target Expo */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <label className="text-xs font-bold text-slate-700 flex items-center gap-2">
          <Grid className="w-4 h-4 text-blue-600" />
          Select Target Exhibition:
        </label>
        <select
          value={selectedExpoId}
          onChange={(e) => {
            setSelectedExpoId(e.target.value);
            setFloorPlanKey((prev) => prev + 1);
          }}
          className="w-full sm:w-96 px-3 py-2 rounded-xl border border-slate-200 text-xs bg-slate-50 font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          {expos.map((expo) => (
            <option key={expo._id} value={expo._id}>
              {expo.title} ({expo.city})
            </option>
          ))}
        </select>
      </div>

      {/* Interactive Floor Plan Viewer with Admin Controls */}
      {selectedExpoId ? (
        <FloorPlan
          key={floorPlanKey}
          expoId={selectedExpoId}
          showAdminControls={true}
          onSelectBooth={handleSelectBooth}
        />
      ) : (
        <div className="py-16 text-center bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-400 text-sm">Please select or create an expo first.</p>
        </div>
      )}

      {/* SINGLE BOOTH MODAL */}
      <Modal
        isOpen={singleModalOpen}
        onClose={() => setSingleModalOpen(false)}
        title="Create Single Booth Space"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreateSingle} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Booth Number</label>
              <input
                type="text"
                required
                value={boothNumber}
                onChange={(e) => setBoothNumber(e.target.value.toUpperCase())}
                placeholder="e.g. A-05"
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
                <option value="Standard">Standard</option>
                <option value="Premium">Premium</option>
                <option value="Corner">Corner</option>
                <option value="Island">Island</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Dimensions (Size)</label>
              <input
                type="text"
                required
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="10x10 ft"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Price ($ USD)</label>
              <input
                type="number"
                min="0"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Location Zone</label>
            <input
              type="text"
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g. Main Hall - Zone A"
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Grid Row (1-10)</label>
              <input
                type="number"
                min="1"
                max="10"
                value={gridRow}
                onChange={(e) => setGridRow(parseInt(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Grid Column (1-10)</label>
              <input
                type="number"
                min="1"
                max="10"
                value={gridCol}
                onChange={(e) => setGridCol(parseInt(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setSingleModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
            >
              {submitting ? 'Creating...' : 'Create Booth'}
            </button>
          </div>
        </form>
      </Modal>

      {/* BATCH GENERATOR MODAL */}
      <Modal
        isOpen={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
        title="Batch Generate Floor Plan Grid"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleBatchGenerate} className="space-y-4 text-xs">
          <p className="text-slate-500">
            Automatically generates a complete coordinate grid of booth spaces with pricing tiers, dimensions, and categories (Standard, Premium, Island, Corner).
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Rows (Depth)</label>
              <input
                type="number"
                min="1"
                max="8"
                value={batchRows}
                onChange={(e) => setBatchRows(parseInt(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Columns (Width)</label>
              <input
                type="number"
                min="1"
                max="8"
                value={batchCols}
                onChange={(e) => setBatchCols(parseInt(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Booth Prefix</label>
              <input
                type="text"
                maxLength="2"
                value={batchPrefix}
                onChange={(e) => setBatchPrefix(e.target.value.toUpperCase())}
                placeholder="e.g. B or H"
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Base Price ($ USD)</label>
              <input
                type="number"
                min="100"
                step="50"
                value={basePrice}
                onChange={(e) => setBasePrice(parseInt(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="p-3 bg-purple-50 rounded-xl border border-purple-200 text-purple-900 text-[11px]">
            ⚡ Will generate <span className="font-bold">{batchRows * batchCols}</span> booth spaces for this expo.
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setBatchModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-purple-600 text-white font-semibold hover:bg-purple-700 transition"
            >
              {submitting ? 'Generating...' : 'Generate Grid'}
            </button>
          </div>
        </form>
      </Modal>

      {/* ASSIGN BOOTH MODAL */}
      <Modal
        isOpen={assignModalOpen}
        onClose={() => setAssignModalOpen(false)}
        title={`Assign Booth ${boothToAssign?.boothNumber}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmAssign} className="space-y-4 text-xs">
          <p className="text-slate-500">
            Select an approved exhibitor for this expo to allocate space {boothToAssign?.boothNumber} ({boothToAssign?.size} • ${boothToAssign?.price}).
          </p>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Approved Exhibitor</label>
            {approvedExhibitors.length === 0 ? (
              <p className="text-rose-600 text-[11px]">No approved exhibitor applications found for this expo.</p>
            ) : (
              <select
                value={selectedExhibitorId}
                onChange={(e) => setSelectedExhibitorId(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">-- Choose Approved Company --</option>
                {approvedExhibitors.map((ex) => (
                  <option key={ex._id} value={ex._id}>
                    {ex.companyName} ({ex.category})
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAssignModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || approvedExhibitors.length === 0}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
            >
              {submitting ? 'Assigning...' : 'Assign Exhibitor'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default BoothManagement;
