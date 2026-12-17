import React, { useState } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import {
  Send,
  Bell,
  Users,
  Building,
  CheckCircle,
  Radio,
  Sparkles
} from 'lucide-react';

const BroadcastNotification = () => {
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [targetRole, setTargetRole] = useState('all');
  const [link, setLink] = useState('');
  const [sending, setSending] = useState(false);

  const handleBroadcast = async (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      toast.error('Title and message are required');
      return;
    }

    try {
      setSending(true);
      const res = await API.post('/notifications/broadcast', {
        title,
        message,
        targetRole,
        link
      });
      if (res.data.success) {
        toast.success(res.data.message);
        setTitle('');
        setMessage('');
        setLink('');
      }
    } catch (err) {
      toast.error('Failed to send broadcast');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Real-Time Dispatch</span>
        <h1 className="text-2xl font-extrabold text-slate-900 mt-1">Broadcast Notification Center</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Push instant real-time announcements to attendees, exhibitors, or the entire EventSphere community via Socket.IO.
        </p>
      </div>

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-xs">
        <form onSubmit={handleBroadcast} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Target Audience</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setTargetRole('all')}
                className={`py-2 px-3 rounded-xl font-bold border transition flex items-center justify-center gap-1.5 ${
                  targetRole === 'all'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                All Users
              </button>
              <button
                type="button"
                onClick={() => setTargetRole('exhibitor')}
                className={`py-2 px-3 rounded-xl font-bold border transition flex items-center justify-center gap-1.5 ${
                  targetRole === 'exhibitor'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Building className="w-3.5 h-3.5" />
                Exhibitors
              </button>
              <button
                type="button"
                onClick={() => setTargetRole('attendee')}
                className={`py-2 px-3 rounded-xl font-bold border transition flex items-center justify-center gap-1.5 ${
                  targetRole === 'attendee'
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                Attendees
              </button>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Alert / Announcement Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Schedule Update: Keynote Hall Changed to Grand Plenary"
              className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Message Body</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Detailed notification announcement..."
              className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Navigation Link (Optional)</label>
            <input
              type="text"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="/dashboard/sessions or /expos"
              className="w-full p-3 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={sending}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition shadow-md shadow-blue-500/20 flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" />
              {sending ? 'Transmitting Over Socket.IO...' : 'Broadcast Notification Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BroadcastNotification;
