import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import LoadingSpinner from '../../components/LoadingSpinner';
import toast from 'react-hot-toast';
import {
  Star,
  Send,
  Calendar,
  CheckCircle,
  MessageSquare
} from 'lucide-react';

const SubmitFeedback = () => {
  const [expos, setExpos] = useState([]);
  const [selectedExpoId, setSelectedExpoId] = useState('');
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('General Experience');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      toast.error('Please enter your review comments');
      return;
    }

    try {
      setSubmitting(true);
      const res = await API.post('/feedback', {
        expoId: selectedExpoId,
        rating,
        category,
        message
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setMessage('');
      }
    } catch (err) {
      toast.error('Failed to submit feedback');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading feedback portal..." />;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Visitor Voice</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Submit Exhibition Review & Feedback</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Share your experience regarding exhibition facilities, session speakers, or file operational complaints.
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Target Exhibition</label>
            <select
              value={selectedExpoId}
              onChange={(e) => setSelectedExpoId(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            >
              {expos.map((expo) => (
                <option key={expo._id} value={expo._id}>
                  {expo.title} ({expo.city})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Star Rating</label>
              <select
                value={rating}
                onChange={(e) => setRating(parseInt(e.target.value))}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value={5}>★★★★★ (5 Stars - Outstanding)</option>
                <option value={4}>★★★★☆ (4 Stars - Very Good)</option>
                <option value={3}>★★★☆☆ (3 Stars - Average)</option>
                <option value={2}>★★☆☆☆ (2 Stars - Below Expectation)</option>
                <option value={1}>★☆☆☆☆ (1 Star - Poor / Complaint)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Review Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 bg-white text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="General Experience">General Experience</option>
                <option value="Venue & Facilities">Venue & Facilities</option>
                <option value="Exhibitor Quality">Exhibitor Quality</option>
                <option value="Sessions & Speakers">Sessions & Speakers</option>
                <option value="Complaint">Complaint / Operational Issue</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Your Feedback Comments</label>
            <textarea
              rows={5}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe your experience, recommendations, or operational issues you encountered..."
              className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Submitting Review...' : 'Submit Feedback to Organizers'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitFeedback;
