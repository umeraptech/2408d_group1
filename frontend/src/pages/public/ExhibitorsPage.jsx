import React, { useState, useEffect } from 'react';
import API from '../../api/axios';
import {
  Building,
  Search,
  ExternalLink,
  Mail,
  Phone,
  MapPin,
  Package,
  Users,
  ChevronRight,
  MessageSquare
} from 'lucide-react';
import Modal from '../../components/Modal';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const ExhibitorsPage = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [exhibitors, setExhibitors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedExhibitor, setSelectedExhibitor] = useState(null);
  const [exhibitorDetails, setExhibitorDetails] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);

  // Quick message inquiry modal state
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [sendingInquiry, setSendingInquiry] = useState(false);

  const categories = [
    'all',
    'Technology & AI',
    'Green Energy & Environment',
    'Healthcare & Medical',
    'Automobile & Mobility',
    'Cybersecurity'
  ];

  const fetchExhibitors = async () => {
    try {
      setLoading(true);
      const params = {};
      if (category !== 'all') params.category = category;
      if (search) params.search = search;

      const res = await API.get('/exhibitors', { params });
      if (res.data.success) {
        setExhibitors(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch exhibitors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExhibitors();
  }, [category]);

  const handleOpenDetails = async (exhibitor) => {
    setSelectedExhibitor(exhibitor);
    setModalLoading(true);
    try {
      const res = await API.get(`/exhibitors/${exhibitor._id}`);
      if (res.data.success) {
        setExhibitorDetails(res.data.data);
      }
    } catch (e) {
      console.warn('Could not load detailed exhibitor profile');
    } finally {
      setModalLoading(false);
    }
  };

  const handleSendInquiry = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!inquiryMessage.trim()) return;

    try {
      setSendingInquiry(true);
      const res = await API.post('/messages', {
        recipientId: selectedExhibitor.user?._id || selectedExhibitor.user,
        content: inquiryMessage,
        subject: `Inquiry regarding ${selectedExhibitor.companyName}`
      });
      if (res.data.success) {
        toast.success('Inquiry dispatched successfully! View replies in your dashboard messages.');
        setInquiryMessage('');
        setInquiryOpen(false);
      }
    } catch (error) {
      toast.error('Failed to send message');
    } finally {
      setSendingInquiry(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Company Catalog</span>
        <h1 className="text-3xl font-extrabold text-slate-900 mt-1">Exhibitor Directory</h1>
        <p className="text-sm text-slate-500 mt-1">
          Explore registered enterprise exhibitors, preview product innovations, and connect directly with booth representatives.
        </p>
      </div>

      {/* Search & Categories */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search company name or industry keywords..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && fetchExhibitors()}
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                category === cat
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat === 'all' ? 'All Industries' : cat}
            </button>
          ))}
        </div>
      </div>

      {/* Directory Grid */}
      {loading ? (
        <LoadingSpinner text="Loading exhibitor directory..." />
      ) : exhibitors.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <p className="text-slate-500 text-sm">No exhibitors found matching your query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {exhibitors.map((ex) => (
            <div
              key={ex._id}
              className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-blue-400 shadow-xs hover:shadow-md transition flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-14 h-14 rounded-xl bg-slate-50 border border-slate-100 p-1 overflow-hidden shrink-0">
                    <img
                      src={
                        ex.logo ||
                        'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&q=80'
                      }
                      alt={ex.companyName}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 group-hover:text-blue-600 transition">
                      {ex.companyName}
                    </h3>
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase bg-blue-50 text-blue-700 mt-0.5">
                      {ex.category}
                    </span>
                  </div>
                </div>

                <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed mb-4">
                  {ex.description || 'Pioneering next-generation enterprise innovations and specialized solutions.'}
                </p>

                <div className="space-y-1.5 text-xs text-slate-500 pt-3 border-t border-slate-100">
                  {ex.website && (
                    <div className="flex items-center gap-2 truncate">
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <a href={ex.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline truncate">
                        {ex.website.replace('https://', '').replace('http://', '')}
                      </a>
                    </div>
                  )}
                  {ex.address && (
                    <div className="flex items-center gap-2 truncate">
                      <MapPin className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                      <span className="truncate">{ex.address}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => handleOpenDetails(ex)}
                  className="px-3.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-600 font-semibold text-xs transition flex items-center gap-1"
                >
                  View Profile & Products <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Exhibitor Profile Modal */}
      <Modal
        isOpen={!!selectedExhibitor}
        onClose={() => {
          setSelectedExhibitor(null);
          setExhibitorDetails(null);
        }}
        title={selectedExhibitor?.companyName || 'Exhibitor Profile'}
        maxWidth="max-w-3xl"
      >
        {modalLoading || !exhibitorDetails ? (
          <LoadingSpinner text="Loading profile & catalog..." />
        ) : (
          <div className="space-y-6 text-xs">
            {/* Header section */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 p-1 overflow-hidden shrink-0">
                  <img
                    src={exhibitorDetails.logo || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=150&q=80'}
                    alt={exhibitorDetails.companyName}
                    className="w-full h-full object-cover rounded-lg"
                  />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">{exhibitorDetails.companyName}</h4>
                  <span className="text-blue-600 font-semibold">{exhibitorDetails.category}</span>
                  <p className="text-slate-500 text-[11px] mt-0.5">{exhibitorDetails.address}</p>
                </div>
              </div>

              <button
                onClick={() => setInquiryOpen(true)}
                className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition flex items-center gap-1.5 shadow-sm"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Send Inquiry
              </button>
            </div>

            {/* Description */}
            <div>
              <h5 className="font-bold text-slate-800 text-sm mb-1">About Company</h5>
              <p className="text-slate-600 leading-relaxed text-xs">
                {exhibitorDetails.description || 'No detailed description provided.'}
              </p>
            </div>

            {/* Products & Services Showcase */}
            <div>
              <h5 className="font-bold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                <Package className="w-4 h-4 text-blue-600" />
                Featured Products & Solutions ({exhibitorDetails.products?.length || 0})
              </h5>

              {exhibitorDetails.products?.length === 0 ? (
                <p className="text-slate-400 italic">No products listed in catalog yet.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {exhibitorDetails.products.map((p) => (
                    <div key={p._id} className="p-3 rounded-xl border border-slate-200 bg-white flex gap-3">
                      <div className="w-16 h-16 rounded-lg bg-slate-100 overflow-hidden shrink-0">
                        <img
                          src={p.images?.[0] || 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=200&q=80'}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-slate-800 truncate">{p.name}</p>
                        <p className="text-slate-500 text-[11px] line-clamp-1">{p.description}</p>
                        <p className="font-bold text-blue-600 mt-1">
                          ${p.price?.toLocaleString()} {p.currency}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Assigned Booths */}
            <div>
              <h5 className="font-bold text-slate-800 text-sm mb-2 flex items-center gap-1.5">
                <Building className="w-4 h-4 text-emerald-600" />
                Confirmed Exhibition Booth Spaces
              </h5>

              {exhibitorDetails.booths?.length === 0 ? (
                <p className="text-slate-400 italic">Currently not allocated to a public booth.</p>
              ) : (
                <div className="space-y-2">
                  {exhibitorDetails.booths.map((b) => (
                    <div key={b._id} className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-emerald-900">Booth {b.boothNumber}</span>
                        <span className="text-emerald-700 ml-2">({b.category} • {b.size})</span>
                      </div>
                      <span className="text-emerald-800 text-[11px] font-medium">{b.expo?.title}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Inquiry Form Modal */}
      <Modal
        isOpen={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        title={`Inquire with ${selectedExhibitor?.companyName}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSendInquiry} className="space-y-4">
          <p className="text-xs text-slate-500">
            Send an instant direct message to the booth management team of {selectedExhibitor?.companyName}.
          </p>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Your Message</label>
            <textarea
              rows={4}
              placeholder="e.g., We are interested in scheduling an in-person product demo at your booth..."
              value={inquiryMessage}
              onChange={(e) => setInquiryMessage(e.target.value)}
              required
              className="w-full p-3 rounded-lg border border-slate-200 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setInquiryOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sendingInquiry}
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition"
            >
              {sendingInquiry ? 'Sending...' : 'Send Message'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ExhibitorsPage;
