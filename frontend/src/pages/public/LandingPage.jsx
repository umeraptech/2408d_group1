import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import {
  Calendar,
  Grid,
  ShieldCheck,
  Zap,
  Users,
  Building,
  ArrowRight,
  Sparkles,
  MapPin,
  Clock,
  CheckCircle2,
  ChevronRight,
  Award,
  BarChart3,
  MessageSquare
} from 'lucide-react';

const LandingPage = () => {
  const [featuredExpos, setFeaturedExpos] = useState([]);
  const [featuredExhibitors, setFeaturedExhibitors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [exposRes, exhibitorsRes] = await Promise.all([
          API.get('/expos?limit=3&upcoming=true', { silent: true }),
          API.get('/exhibitors?limit=4', { silent: true })
        ]);
        if (exposRes.data.success) setFeaturedExpos(exposRes.data.data);
        if (exhibitorsRes.data.success) setFeaturedExhibitors(exhibitorsRes.data.data);
      } catch (err) {
        console.warn('Could not fetch home data');
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  return (
    <div className="space-y-20 pb-20 overflow-hidden">
      {/* HERO SECTION */}
      <section className="relative pt-12 pb-20 md:pt-20 md:pb-28 bg-gradient-to-b from-blue-50/70 via-slate-50 to-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold tracking-wide border border-blue-200">
              <Sparkles className="w-4 h-4 text-blue-600" />
              The Next-Generation Digital Expo & Trade Show Operating System
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-[1.15]">
              Seamlessly Orchestrate{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">
                World-Class Expos
              </span>{' '}
              & Trade Summits
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
              EventSphere eliminates manual spreadsheets and disconnected booth booking. Discover live interactive floor plans, instant exhibitor allocation, atomic double-booking protection, and real-time attendee engagement.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link
                to="/expos"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2"
              >
                Explore Upcoming Expos
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-white text-slate-800 border border-slate-200 font-semibold text-sm hover:bg-slate-50 transition flex items-center justify-center gap-2"
              >
                Apply as Exhibitor
              </Link>
            </div>

            {/* Quick Metrics Banner */}
            <div className="pt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                <p className="text-2xl sm:text-3xl font-extrabold text-blue-600">70+ </p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Live Booth Spaces</p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                <p className="text-2xl sm:text-3xl font-extrabold text-slate-900">100%</p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Concurrency Safety</p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600">&lt; 1s</p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Socket.IO Live Sync</p>
              </div>
              <div className="p-4 rounded-xl bg-white border border-slate-200/80 shadow-xs">
                <p className="text-2xl sm:text-3xl font-extrabold text-cyan-600">3 Roles</p>
                <p className="text-xs text-slate-500 font-medium mt-0.5">Admin, Exhibitor, Attendee</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED EXPOS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Upcoming Highlights</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Featured Expos & Summits</h2>
            <p className="text-sm text-slate-500 mt-1">
              Browse world-class trade shows, reserve booth spaces, and register for digital passes.
            </p>
          </div>
          <Link
            to="/expos"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1.5"
          >
            View all expos <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {featuredExpos.map((expo) => (
            <div
              key={expo._id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition flex flex-col group"
            >
              <div className="h-48 overflow-hidden relative">
                <img
                  src={expo.bannerImage || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80'}
                  alt={expo.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 text-slate-900 backdrop-blur">
                  {expo.category}
                </span>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition line-clamp-1">
                    {expo.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                    {expo.description}
                  </p>

                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-blue-500" />
                      <span>{new Date(expo.startDate).toLocaleDateString()} – {new Date(expo.endDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-rose-500" />
                      <span>{expo.venue}, {expo.city}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-600">
                    Registration Open
                  </span>
                  <Link
                    to={`/expos/${expo._id}`}
                    className="px-3.5 py-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white font-medium text-xs transition flex items-center gap-1"
                  >
                    View Details <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHY CHOOSE EVENTSPHERE (PROBLEM VS SOLUTION) */}
      <section className="bg-slate-900 text-white py-16 sm:py-20 border-y border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400">Transforming Operations</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">Why Modern Organizers Choose EventSphere</h2>
            <p className="text-sm text-slate-400 mt-2">
              Say goodbye to chaotic expo management and embrace an automated, synchronized digital command center.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold">
                <Grid className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Visual Floor Plans & Zero Double-Booking</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Color-coded grid layouts (Green = Available, Red = Reserved, Blue = Occupied) backed by atomic database operations that prevent race conditions.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Real-Time Socket.IO Synchronization</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Floor plan reservations, approval status changes, and announcements are broadcasted immediately to all active screens without refreshing.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold">
                <BarChart3 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white">Comprehensive Recharts Analytics & CSV</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Track ticket conversion velocity, booth occupancy percentages, and session attendance with 1-click exportable CSV reports for sponsors.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED EXHIBITORS DIRECTORY PREVIEW */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Enterprise Network</span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Featured Exhibitors</h2>
            <p className="text-sm text-slate-500 mt-1">
              Connect with frontier leaders in robotics, AI, clean tech, and healthcare.
            </p>
          </div>
          <Link
            to="/exhibitors"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1.5"
          >
            Browse directory <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredExhibitors.map((ex) => (
            <div
              key={ex._id}
              className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-blue-300 shadow-xs hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 overflow-hidden mb-4 p-1">
                  <img
                    src={ex.logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&q=80'}
                    alt={ex.companyName}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
                <h4 className="font-bold text-sm text-slate-900">{ex.companyName}</h4>
                <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-blue-50 text-blue-700 mt-1">
                  {ex.category}
                </span>
                <p className="text-xs text-slate-500 mt-2 line-clamp-2">
                  {ex.description || 'Pioneering breakthrough innovations and industry solutions.'}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100">
                <Link
                  to={`/exhibitors`}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center justify-between"
                >
                  <span>View Profile & Booths</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="bg-slate-100/80 py-16 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Client Feedback</span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">Trusted by Industry Organizers</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10 text-left">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1 text-amber-400 mb-3 text-sm">★★★★★</div>
              <p className="text-xs text-slate-600 leading-relaxed italic">
                "EventSphere transformed our 3,000-attendee AI summit. Exhibitors picked their own booth spaces in real time, reducing our administrative overhead by 90%."
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-900">Dr. Helena Vance</p>
                <p className="text-[10px] text-slate-400">Head of Operations, Global Tech Summits</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1 text-amber-400 mb-3 text-sm">★★★★★</div>
              <p className="text-xs text-slate-600 leading-relaxed italic">
                "Reserving an island booth took under 60 seconds once our application was approved. The real-time notification alerts kept our team in total sync."
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-900">Marcus Sterling</p>
                <p className="text-[10px] text-slate-400">Chief Marketing Officer, NovaTech Robotics</p>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="flex items-center gap-1 text-amber-400 mb-3 text-sm">★★★★★</div>
              <p className="text-xs text-slate-600 leading-relaxed italic">
                "As an attendee, finding sessions, bookmarking keynotes, and navigating to specific exhibitor booths on the visual floor plan was remarkably smooth."
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-900">Sarah Jenkins</p>
                <p className="text-[10px] text-slate-400">Senior Research Fellow, MIT</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 sm:p-12 text-white text-center shadow-xl relative overflow-hidden">
          <div className="max-w-2xl mx-auto space-y-4">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Ready to Upgrade Your Expo Management?
            </h2>
            <p className="text-sm sm:text-base text-blue-100">
              Join thousands of organizers, corporate exhibitors, and trade visitors on EventSphere today.
            </p>
            <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-3 rounded-xl bg-white text-blue-600 font-bold text-sm hover:bg-blue-50 transition shadow-md"
              >
                Create Account
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-8 py-3 rounded-xl bg-blue-800/80 text-white border border-blue-400/40 font-semibold text-sm hover:bg-blue-800 transition"
              >
                Sign In to Demo
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
