import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import FloorPlan from '../../components/FloorPlan';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  Calendar,
  MapPin,
  Clock,
  Users,
  Grid,
  Bookmark,
  CheckCircle,
  Share2,
  Ticket,
  Star,
  MessageSquare,
  Building,
  UserCheck,
  Sparkles,
  ExternalLink
} from 'lucide-react';

const ExpoDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, isAttendee, isExhibitor } = useAuth();

  const [expo, setExpo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('floorplan'); // 'floorplan', 'sessions', 'exhibitors', 'feedback'
  const [sessions, setSessions] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [isRegistered, setIsRegistered] = useState(false);
  const [ticketData, setTicketData] = useState(null);
  const [registering, setRegistering] = useState(false);

  // Feedback form state
  const [rating, setRating] = useState(5);
  const [feedbackCategory, setFeedbackCategory] = useState('General Experience');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  const fetchExpoDetails = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/expos/${id}`);
      if (res.data.success) {
        setExpo(res.data.data);
      }
    } catch (err) {
      toast.error('Could not load expo details');
    } finally {
      setLoading(false);
    }
  };

  const fetchSessions = async () => {
    try {
      const res = await API.get(`/sessions?expoId=${id}`);
      if (res.data.success) {
        setSessions(res.data.data);
      }
    } catch (e) {
      console.warn('Could not load sessions');
    }
  };

  const fetchFeedback = async () => {
    try {
      const res = await API.get(`/feedback/expo/${id}`);
      if (res.data.success) {
        setFeedbackList(res.data.data);
      }
    } catch (e) {
      console.warn('Could not load feedback');
    }
  };

  const checkUserRegistration = async () => {
    if (!isAuthenticated) return;
    try {
      const res = await API.get('/registrations/my');
      if (res.data.success) {
        const found = res.data.data.find((r) => (r.expo?._id || r.expo) === id && r.status === 'confirmed');
        if (found) {
          setIsRegistered(true);
          setTicketData(found);
        }
      }
    } catch (e) {
      console.warn('Could not check user registration');
    }
  };

  useEffect(() => {
    fetchExpoDetails();
    fetchSessions();
    fetchFeedback();
    checkUserRegistration();
  }, [id, isAuthenticated]);

  // Attendee register for expo
  const handleRegisterExpo = async () => {
    if (!isAuthenticated) {
      navigate('/login?redirect=' + encodeURIComponent(`/expos/${id}`));
      return;
    }
    try {
      setRegistering(true);
      const res = await API.post('/registrations', { expoId: id });
      if (res.data.success) {
        toast.success(`Success! ${res.data.message}`);
        setIsRegistered(true);
        setTicketData(res.data.data);
        fetchExpoDetails();
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      toast.error(msg);
    } finally {
      setRegistering(false);
    }
  };

  // Attendee register for session
  const handleRegisterSession = async (sessionId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await API.post(`/sessions/${sessionId}/register`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchSessions();
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Session registration failed';
      toast.error(msg);
    }
  };

  // Bookmark session
  const handleBookmarkSession = async (sessionId) => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      const res = await API.post(`/sessions/${sessionId}/bookmark`);
      if (res.data.success) {
        toast.success(res.data.message);
        fetchSessions();
      }
    } catch (err) {
      toast.error('Failed to bookmark session');
    }
  };

  // Submit Feedback
  const handleSubmitFeedback = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      setSubmittingFeedback(true);
      const res = await API.post('/feedback', {
        expoId: id,
        rating,
        category: feedbackCategory,
        message: feedbackMessage
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setFeedbackMessage('');
        fetchFeedback();
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to submit feedback';
      toast.error(msg);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading expo details..." />;
  if (!expo) {
    return (
      <div className="max-w-4xl mx-auto py-20 text-center">
        <h2 className="text-xl font-bold text-slate-800">Expo Not Found</h2>
        <Link to="/expos" className="text-blue-600 hover:underline text-sm mt-2 inline-block">
          Return to Expos Directory
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Banner & Hero Header */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="h-64 sm:h-80 md:h-96 relative">
          <img
            src={
              expo.bannerImage ||
              'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80'
            }
            alt={expo.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />
          
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase bg-blue-600 text-white shadow-sm">
                {expo.category}
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur">
                Theme: {expo.theme || 'Industry Excellence'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">{expo.title}</h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-3xl line-clamp-2">
              {expo.description}
            </p>
          </div>
        </div>

        {/* Action Bar */}
        <div className="p-6 bg-slate-50 border-t border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span>
                {new Date(expo.startDate).toLocaleDateString()} – {new Date(expo.endDate).toLocaleDateString()}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-600" />
              <span>{expo.startTime} – {expo.endTime}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-rose-600" />
              <span>{expo.venue}, {expo.city}, {expo.country}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            {isRegistered ? (
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-100 text-emerald-800 font-semibold text-xs border border-emerald-300">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Ticket Confirmed: {ticketData?.ticketNumber}</span>
              </div>
            ) : (
              <button
                onClick={handleRegisterExpo}
                disabled={registering}
                className="w-full md:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
              >
                <Ticket className="w-4 h-4" />
                {registering ? 'Processing Pass...' : 'Get Free Attendee Pass'}
              </button>
            )}

            {isExhibitor && (
              <Link
                to={`/dashboard/apply-expos?expoId=${expo._id}`}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition shadow-sm"
              >
                Apply as Exhibitor
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 overflow-x-auto pb-1">
        <button
          onClick={() => setActiveTab('floorplan')}
          className={`px-4 py-2.5 font-bold text-xs rounded-xl transition flex items-center gap-2 shrink-0 ${
            activeTab === 'floorplan'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Grid className="w-4 h-4" />
          Interactive Floor Plan & Booths
        </button>

        <button
          onClick={() => setActiveTab('sessions')}
          className={`px-4 py-2.5 font-bold text-xs rounded-xl transition flex items-center gap-2 shrink-0 ${
            activeTab === 'sessions'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Schedule & Sessions ({sessions.length})
        </button>

        <button
          onClick={() => setActiveTab('feedback')}
          className={`px-4 py-2.5 font-bold text-xs rounded-xl transition flex items-center gap-2 shrink-0 ${
            activeTab === 'feedback'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Star className="w-4 h-4" />
          Attendee Reviews ({feedbackList.length})
        </button>
      </div>

      {/* TAB 1: INTERACTIVE FLOOR PLAN */}
      {activeTab === 'floorplan' && (
        <FloorPlan expoId={id} />
      )}

      {/* TAB 2: SCHEDULE & SESSIONS */}
      {activeTab === 'sessions' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Event Schedule & Keynotes</h3>
            <span className="text-xs text-slate-500">Live seat capacity enforcement</span>
          </div>

          {sessions.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-400 text-xs">
              No sessions published for this expo yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sessions.map((session) => (
                <div
                  key={session._id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase bg-blue-50 text-blue-700">
                        {session.category}
                      </span>
                      <button
                        onClick={() => handleBookmarkSession(session._id)}
                        className={`p-1.5 rounded-lg border transition ${
                          session.isBookmarked
                            ? 'bg-amber-50 text-amber-600 border-amber-200'
                            : 'text-slate-400 hover:text-slate-600 border-slate-200'
                        }`}
                        title="Bookmark session"
                      >
                        <Bookmark className="w-4 h-4 fill-current" />
                      </button>
                    </div>

                    <h4 className="font-bold text-sm text-slate-900">{session.title}</h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{session.description}</p>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-slate-100 overflow-hidden shrink-0">
                        <img
                          src={session.speakerPhoto || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                          alt={session.speakerName}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800">{session.speakerName}</p>
                        <p className="text-[10px] text-slate-400">{session.speakerBio || 'Industry Specialist'}</p>
                      </div>
                    </div>

                    <div className="mt-3 text-[11px] text-slate-500 flex items-center justify-between">
                      <span>{session.venue}</span>
                      <span>{session.startTime} – {session.endTime}</span>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-500">
                      Seats: {session.currentParticipantsCount || 0} / {session.maxParticipants}
                    </span>
                    {session.isRegistered ? (
                      <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" /> Registered
                      </span>
                    ) : (
                      <button
                        onClick={() => handleRegisterSession(session._id)}
                        disabled={session.isFull}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                          session.isFull
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {session.isFull ? 'Fully Booked' : 'Reserve Seat'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: REVIEWS & FEEDBACK */}
      {activeTab === 'feedback' && (
        <div className="space-y-6">
          {/* Submit Feedback Box */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <h3 className="text-base font-bold text-slate-900 mb-1">Submit Your Rating & Review</h3>
            <p className="text-xs text-slate-500 mb-4">
              Share your thoughts, suggestions, or reports regarding this expo.
            </p>

            <form onSubmit={handleSubmitFeedback} className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Rating</label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(parseInt(e.target.value))}
                    className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value={5}>★★★★★ (5 Stars - Excellent)</option>
                    <option value={4}>★★★★☆ (4 Stars - Good)</option>
                    <option value={3}>★★★☆☆ (3 Stars - Average)</option>
                    <option value={2}>★★☆☆☆ (2 Stars - Poor)</option>
                    <option value={1}>★☆☆☆☆ (1 Star - Terrible)</option>
                  </select>
                </div>

                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category</label>
                  <select
                    value={feedbackCategory}
                    onChange={(e) => setFeedbackCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  >
                    <option value="General Experience">General Experience</option>
                    <option value="Venue & Facilities">Venue & Facilities</option>
                    <option value="Exhibitor Quality">Exhibitor Quality</option>
                    <option value="Sessions & Speakers">Sessions & Speakers</option>
                    <option value="Complaint">Complaint / Issue</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Feedback Comments</label>
                <textarea
                  rows={3}
                  placeholder="Tell us what you liked or how we can improve..."
                  value={feedbackMessage}
                  onChange={(e) => setFeedbackMessage(e.target.value)}
                  required
                  className="w-full p-3 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submittingFeedback}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition"
              >
                {submittingFeedback ? 'Submitting...' : 'Post Feedback'}
              </button>
            </form>
          </div>

          {/* Feedback List */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-800">
              Community Reviews ({feedbackList.length})
            </h4>

            {feedbackList.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No reviews submitted yet for this expo.</p>
            ) : (
              feedbackList.map((fb) => (
                <div key={fb._id} className="p-4 rounded-xl bg-white border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center text-xs">
                        {fb.user?.name?.charAt(0) || 'U'}
                      </div>
                      <span className="text-xs font-semibold text-slate-900">{fb.user?.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                        {fb.category}
                      </span>
                    </div>
                    <span className="text-amber-500 font-bold text-xs">
                      {'★'.repeat(fb.rating)}{'☆'.repeat(5 - fb.rating)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 pl-9">{fb.message}</p>
                  {fb.adminResponse && (
                    <div className="ml-9 p-2.5 rounded-lg bg-blue-50 border border-blue-100 text-[11px] text-blue-900">
                      <span className="font-semibold block">Organizer Response:</span>
                      {fb.adminResponse}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpoDetailsPage;
