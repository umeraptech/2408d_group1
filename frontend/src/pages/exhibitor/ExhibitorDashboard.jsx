import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import StatsCard from '../../components/StatsCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import {
  Building,
  Calendar,
  Grid,
  ClipboardCheck,
  Package,
  Users,
  MessageSquare,
  ArrowRight,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

const ExhibitorDashboard = () => {
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [assignedBooths, setAssignedBooths] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const [profileRes, appsRes] = await Promise.all([
          API.get('/exhibitors/me/profile'),
          API.get('/applications/my')
        ]);

        if (profileRes.data.success) {
          setProfile(profileRes.data.data);
          // Fetch booths for this exhibitor
          const boothRes = await API.get(`/exhibitors/${profileRes.data.data._id}`);
          if (boothRes.data.success) {
            setAssignedBooths(boothRes.data.data.booths || []);
          }
        }

        if (appsRes.data.success) {
          setApplications(appsRes.data.data);
        }
      } catch (err) {
        console.error('Failed to load exhibitor dashboard:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) return <LoadingSpinner text="Loading exhibitor headquarters..." />;

  const approvedApps = applications.filter((a) => a.status === 'approved');
  const pendingApps = applications.filter((a) => a.status === 'pending');

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Exhibitor Hub</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            {profile?.companyName || 'Company Headquarters'}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage your booth reservations, staff credentials, product showcases, and organizer communications.
          </p>
        </div>

        <Link
          to="/dashboard/apply-expos"
          className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-md shadow-blue-500/20 flex items-center gap-1.5"
        >
          <Calendar className="w-4 h-4" />
          Apply for New Expo
        </Link>
      </div>

      {/* METRIC CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Applied Expos"
          value={applications.length}
          icon={Calendar}
          color="blue"
          change="Exhibitions Portfolio"
          trend="up"
        />
        <StatsCard
          title="Approved Applications"
          value={approvedApps.length}
          icon={CheckCircle}
          color="emerald"
          change="Eligible for Booth Reservation"
          trend="up"
        />
        <StatsCard
          title="Pending Reviews"
          value={pendingApps.length}
          icon={Clock}
          color="amber"
          change="Awaiting Organizer Decision"
          trend="up"
        />
        <StatsCard
          title="Allocated Booths"
          value={assignedBooths.length}
          icon={Grid}
          color="purple"
          change="Confirmed Physical Spaces"
          trend="up"
        />
      </div>

      {/* ASSIGNED BOOTHS BANNER */}
      {assignedBooths.length > 0 && (
        <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-600 to-teal-700 text-white shadow-md">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-white/20 backdrop-blur">
                ★ Active Physical Presence
              </span>
              <h3 className="text-lg font-bold mt-1.5">
                Confirmed Exhibition Booth: Space {assignedBooths[0].boothNumber}
              </h3>
              <p className="text-xs text-emerald-100 mt-1">
                {assignedBooths[0].size} • {assignedBooths[0].category} tier • {assignedBooths[0].expo?.title} ({assignedBooths[0].expo?.venue})
              </p>
            </div>

            <Link
              to={`/dashboard/reserve-booth?expoId=${assignedBooths[0].expo?._id}`}
              className="px-4 py-2 rounded-xl bg-white text-emerald-800 font-semibold text-xs hover:bg-emerald-50 transition shadow-sm"
            >
              View on Floor Plan
            </Link>
          </div>
        </div>
      )}

      {/* APPLICATION PIPELINE STATUS */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Exhibition Application Pipeline</h3>
            <p className="text-xs text-slate-500">Track approval status for upcoming events</p>
          </div>
          <Link
            to="/dashboard/apply-expos"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            Apply for more <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {applications.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-xs">
            You haven't submitted any expo applications yet.{' '}
            <Link to="/dashboard/apply-expos" className="text-blue-600 underline font-semibold">
              Browse available expos
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Exhibition Title</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Dates</th>
                  <th className="px-6 py-3.5">Application Status</th>
                  <th className="px-6 py-3.5 text-right">Next Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {applications.map((app) => (
                  <tr key={app._id} className="hover:bg-slate-50/70 transition">
                    <td className="px-6 py-4 font-bold text-slate-900">{app.expo?.title}</td>
                    <td className="px-6 py-4 text-slate-600">{app.expo?.category}</td>
                    <td className="px-6 py-4 text-slate-500">
                      {new Date(app.expo?.startDate).toLocaleDateString()}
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
                      {app.status === 'rejected' && app.rejectionReason && (
                        <p className="text-[11px] text-rose-600 mt-1 italic">
                          Reason: {app.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {app.status === 'approved' && (
                        <Link
                          to={`/dashboard/reserve-booth?expoId=${app.expo?._id}`}
                          className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition inline-flex items-center gap-1"
                        >
                          Select Booth <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      )}
                      {app.status === 'pending' && (
                        <span className="text-slate-400 italic">Review in progress</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* QUICK WORKSPACE TILES */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Link
          to="/dashboard/products"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-xs hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="p-3.5 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Product Catalog</h4>
            <p className="text-xs text-slate-400 mt-0.5">Manage products & showcased services</p>
          </div>
        </Link>

        <Link
          to="/dashboard/staff"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-xs hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="p-3.5 rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Booth Staff Details</h4>
            <p className="text-xs text-slate-400 mt-0.5">Assign badges & booth reps</p>
          </div>
        </Link>

        <Link
          to="/dashboard/messages"
          className="p-5 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 shadow-xs hover:shadow-md transition flex items-center gap-4 group"
        >
          <div className="p-3.5 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-slate-900 text-sm">Organizer Messaging</h4>
            <p className="text-xs text-slate-400 mt-0.5">Direct chat with operations team</p>
          </div>
        </Link>
      </div>
    </div>
  );
};

export default ExhibitorDashboard;
