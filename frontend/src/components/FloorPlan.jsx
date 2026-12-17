import React, { useState, useEffect } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import API from '../api/axios';
import toast from 'react-hot-toast';
import {
  Grid,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Building,
  DollarSign,
  Maximize2,
  ExternalLink,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';

const FloorPlan = ({ expoId, onSelectBooth, interactive = true, showAdminControls = false }) => {
  const { socket, joinExpoRoom, leaveExpoRoom } = useSocket();
  const { user, isExhibitor, isAdmin } = useAuth();
  const [booths, setBooths] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBooth, setSelectedBooth] = useState(null);
  const [searchFilter, setSearchFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [reserving, setReserving] = useState(false);
  const [hasApprovedApp, setHasApprovedApp] = useState(false);
  const [myAssignedBooth, setMyAssignedBooth] = useState(null);

  // Load booths
  const fetchBooths = async () => {
    if (!expoId) return;
    try {
      setLoading(true);
      const res = await API.get(`/booths?expoId=${expoId}`);
      if (res.data.success) {
        setBooths(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load booths:', err);
      toast.error('Could not load expo floor plan');
    } finally {
      setLoading(false);
    }
  };

  // Check exhibitor application status
  const checkExhibitorStatus = async () => {
    if (!isExhibitor || !expoId) return;
    try {
      const res = await API.get('/applications/my');
      if (res.data.success) {
        const thisApp = res.data.data.find(
          (a) => (a.expo?._id || a.expo) === expoId && a.status === 'approved'
        );
        setHasApprovedApp(!!thisApp);
      }
    } catch (e) {
      console.warn('Status check warning');
    }
  };

  useEffect(() => {
    fetchBooths();
    checkExhibitorStatus();
    joinExpoRoom(expoId);

    // Socket.io real-time floor plan updates
    if (socket) {
      const handleBoothUpdate = (updatedBooth) => {
        setBooths((prev) =>
          prev.map((b) => (b._id === updatedBooth._id ? updatedBooth : b))
        );
        if (selectedBooth && selectedBooth._id === updatedBooth._id) {
          setSelectedBooth(updatedBooth);
        }
      };

      socket.on('booth:updated', handleBoothUpdate);

      return () => {
        socket.off('booth:updated', handleBoothUpdate);
        leaveExpoRoom(expoId);
      };
    }
  }, [expoId, socket]);

  // Handle exhibitor atomic reservation
  const handleReserve = async (boothId) => {
    try {
      setReserving(true);
      const res = await API.post(`/booths/${boothId}/reserve`);
      if (res.data.success) {
        toast.success(`Success! ${res.data.message}`);
        setSelectedBooth(res.data.data);
        fetchBooths();
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Booth reservation failed';
      toast.error(msg);
    } finally {
      setReserving(false);
    }
  };

  // Handle admin release/cancel reservation
  const handleCancelReservation = async (boothId) => {
    if (!window.confirm('Are you sure you want to release this booth reservation?')) return;
    try {
      const res = await API.post(`/booths/${boothId}/cancel`);
      if (res.data.success) {
        toast.success('Booth reservation released and is now available.');
        setSelectedBooth(res.data.data);
        fetchBooths();
      }
    } catch (error) {
      toast.error('Failed to cancel booth reservation');
    }
  };

  // Status Color mapping matching project specifications
  const getStatusBadge = (status) => {
    switch (status) {
      case 'available':
        return {
          bg: 'bg-emerald-500 hover:bg-emerald-600 text-white',
          border: 'border-emerald-600',
          dot: 'bg-emerald-500',
          label: 'Available'
        };
      case 'reserved':
        return {
          bg: 'bg-rose-500 hover:bg-rose-600 text-white',
          border: 'border-rose-600',
          dot: 'bg-rose-500',
          label: 'Reserved'
        };
      case 'occupied':
        return {
          bg: 'bg-blue-600 hover:bg-blue-700 text-white',
          border: 'border-blue-700',
          dot: 'bg-blue-600',
          label: 'Occupied'
        };
      default:
        return {
          bg: 'bg-slate-400 hover:bg-slate-500 text-white',
          border: 'border-slate-500',
          dot: 'bg-slate-400',
          label: 'Unavailable'
        };
    }
  };

  // Filter booths
  const filteredBooths = booths.filter((b) => {
    const matchesSearch = b.boothNumber.toLowerCase().includes(searchFilter.toLowerCase()) ||
      b.assignedExhibitor?.companyName?.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || b.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 sm:p-6">
      {/* Top Header & Legend */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Grid className="w-5 h-5 text-blue-600" />
            Interactive Exhibition Floor Plan
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Real-time booth occupancy visualizer. Click any booth space for dimensions, category, and exhibitor details.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-700">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-emerald-500 inline-block" />
            Green = Available
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-rose-500 inline-block" />
            Red = Reserved
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-blue-600 inline-block" />
            Blue = Occupied
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded bg-slate-400 inline-block" />
            Gray = Unavailable
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3 my-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search booth number (e.g., A-01) or company name..."
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white text-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        >
          <option value="all">All Categories</option>
          <option value="Standard">Standard (10x10 ft)</option>
          <option value="Premium">Premium (15x15 ft)</option>
          <option value="Corner">Corner (High Traffic)</option>
          <option value="Island">Island (20x20 ft)</option>
        </select>
      </div>

      {/* Interactive Grid Area */}
      {loading ? (
        <div className="py-20 text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-slate-500">Loading interactive floor plan...</p>
        </div>
      ) : filteredBooths.length === 0 ? (
        <div className="py-16 text-center text-slate-400 text-sm">
          No booths match your current filter.
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto pb-4">
          {/* Main Stage / Hall banner */}
          <div className="mb-4 bg-slate-100 rounded-lg py-2 text-center border border-slate-200 text-xs font-semibold tracking-wider uppercase text-slate-500">
            ★ MAIN STAGE & KEYNOTE PRESENTATION HALL ENTRANCE ★
          </div>

          {/* Grid Layout */}
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3 min-w-[640px]">
            {filteredBooths.map((booth) => {
              const statusStyle = getStatusBadge(booth.status);
              const isSelected = selectedBooth?._id === booth._id;

              return (
                <button
                  key={booth._id}
                  onClick={() => {
                    setSelectedBooth(booth);
                    if (onSelectBooth) onSelectBooth(booth);
                  }}
                  className={`p-3 rounded-xl border-2 transition-all flex flex-col justify-between text-left min-h-[92px] shadow-sm relative ${
                    statusStyle.bg
                  } ${
                    isSelected ? 'ring-4 ring-blue-400 ring-offset-2 scale-[1.03]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="font-bold text-sm tracking-wide">{booth.boothNumber}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/25 font-medium uppercase tracking-tight">
                      {booth.category}
                    </span>
                  </div>

                  <div className="mt-1">
                    <p className="text-[11px] font-medium opacity-90 truncate">
                      {booth.assignedExhibitor
                        ? booth.assignedExhibitor.companyName
                        : statusStyle.label}
                    </p>
                    <p className="text-[10px] opacity-75">
                      ${booth.price} • {booth.size}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 bg-slate-100 rounded-lg py-1.5 text-center border border-slate-200 text-[11px] font-medium text-slate-500">
            ▼ MAIN PUBLIC REGISTRATION & ENTRANCE FOYER ▼
          </div>
        </div>
      )}

      {/* Selected Booth Details Modal / Drawer */}
      {selectedBooth && (
        <div className="mt-6 p-4 sm:p-5 rounded-xl border border-slate-200 bg-slate-50/80 transition-all">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-slate-900">
                Booth Space {selectedBooth.boothNumber}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
                  getStatusBadge(selectedBooth.status).bg
                }`}
              >
                {selectedBooth.status}
              </span>
            </div>
            <button
              onClick={() => setSelectedBooth(null)}
              className="text-xs font-medium text-slate-500 hover:text-slate-800"
            >
              Close Details ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-xs">
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-slate-400 block mb-0.5">Category & Dimensions</span>
              <p className="font-semibold text-slate-800 text-sm">{selectedBooth.category}</p>
              <p className="text-slate-600">{selectedBooth.size}</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-slate-400 block mb-0.5">Booth Rate</span>
              <p className="font-semibold text-slate-800 text-sm">${selectedBooth.price}</p>
              <p className="text-slate-600">Location: {selectedBooth.location}</p>
            </div>
            <div className="p-3 bg-white rounded-lg border border-slate-200">
              <span className="text-slate-400 block mb-0.5">Assigned Exhibitor</span>
              {selectedBooth.assignedExhibitor ? (
                <div>
                  <p className="font-semibold text-slate-800 text-sm">
                    {selectedBooth.assignedExhibitor.companyName}
                  </p>
                  <p className="text-slate-600">{selectedBooth.assignedExhibitor.category}</p>
                  {selectedBooth.assignedExhibitor.website && (
                    <a
                      href={selectedBooth.assignedExhibitor.website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-600 hover:underline inline-flex items-center gap-1 mt-1 font-medium"
                    >
                      Visit Website <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-slate-500 italic mt-1">No exhibitor assigned yet (Space Available)</p>
              )}
            </div>
          </div>

          {/* Action buttons based on Role */}
          <div className="mt-4 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {isExhibitor && selectedBooth.status === 'available' && (
              hasApprovedApp ? (
                <button
                  onClick={() => handleReserve(selectedBooth._id)}
                  disabled={reserving}
                  className="px-5 py-2.5 rounded-lg bg-emerald-600 text-white font-semibold text-xs hover:bg-emerald-700 transition flex items-center gap-2 shadow-sm"
                >
                  <CheckCircle className="w-4 h-4" />
                  {reserving ? 'Reserving...' : `Reserve Booth ${selectedBooth.boothNumber} ($${selectedBooth.price})`}
                </button>
              ) : (
                <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 px-3 py-2 rounded-lg border border-amber-200">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>You must have an approved application for this expo before you can reserve a booth.</span>
                </div>
              )
            )}

            {isAdmin && selectedBooth.status !== 'available' && (
              <button
                onClick={() => handleCancelReservation(selectedBooth._id)}
                className="px-4 py-2 rounded-lg bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100 font-medium text-xs transition"
              >
                Release / Make Available
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default FloorPlan;
