import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  MessageSquare,
  X,
  Send,
  Sparkles,
  Bot,
  User,
  ExternalLink,
  RotateCcw,
  ChevronDown,
  Calendar,
  Grid,
  Ticket,
  Shield,
  HelpCircle
} from 'lucide-react';

const KNOWLEDGE_BASE = [
  {
    triggers: ['expo', 'event', 'exhibition', 'upcoming', 'shows', 'mela', 'kab hai', 'konsi expo'],
    response: `🎪 **Upcoming Exhibitions on EventSphere:**

1. **TechExpo Global 2026**
   • *Dates:* Nov 25 - Nov 28, 2026
   • *Venue:* Silicon Hall A, Metro Expo Center
   • *Category:* Technology & AI (Keynotes, Robotics & Quantum Computing)

2. **Green Energy & Sustainability Summit 2026**
   • *Dates:* Dec 05 - Dec 08, 2026
   • *Venue:* EcoPavilion Center
   • *Category:* Clean Power, Solar & Electric Mobility

3. **BioHealth & Pharma Innovation Expo 2026**
   • *Dates:* Dec 18 - Dec 21, 2026
   • *Venue:* MedTech Grand Arena
   • *Category:* Biotech, Therapeutics & Digital Health`,
    links: [
      { text: 'Browse All Expos', url: '/expos' }
    ]
  },
  {
    triggers: ['booth', 'book', 'reserve', 'space', 'stall', 'pricing', 'tiers', 'exhibitor booth', 'stall book', 'booth kaise'],
    response: `🏢 **Exhibitor Booth Booking & Reservation:**

• **Interactive Floor Plan:** You can visually pick your exact stall coordinate on a dynamic 2D floor plan.
• **Pricing Tiers:**
  - *Standard Booth (3x3m):* $1,500
  - *Premium Corner (4x4m):* $2,500
  - *Island Pavilion (6x6m):* $4,500
• **Atomic Double-Booking Shield:** EventSphere utilizes atomic database queries to prevent two companies from reserving the same stall simultaneously!

To book: Sign up as an **Exhibitor**, submit your company profile, and reserve your booth in your dashboard!`,
    links: [
      { text: 'Register as Exhibitor', url: '/register' },
      { text: 'Floor Plan Explorer', url: '/dashboard/floor-plan' }
    ]
  },
  {
    triggers: ['ticket', 'pass', 'attendee', 'free ticket', 'entry', 'register as attendee', 'ticket kaise', 'pass kaise'],
    response: `🎟️ **Attendee Digital Passes & Ticketing:**

• **100% Free Digital Entry:** All visitor passes are free and include a unique verifiable ticket number and digital badge.
• **Keynote Reservations:** Once registered, you can reserve guaranteed keynote and workshop seats.
• **Floor Navigation:** Attendees have real-time access to the interactive floor plan to locate booths and exhibitors.`,
    links: [
      { text: 'Register as Attendee', url: '/register' },
      { text: 'Sign In to View Passes', url: '/login' }
    ]
  },
  {
    triggers: ['admin', 'zaid', 'hassan', 'credential', 'admin login', 'admin pannel', 'admin panel', 'kaun hai admin'],
    response: `👑 **Admin Command Center Access:**

Administrative authority is strictly governed and limited to two designated system creators:
1. **Zaid:** \`zaid@gmail.com\` (Password: \`zaid123\`)
2. **Hassan:** \`hassan@gmail.com\` (Password: \`hassan123\`)

Admins have full oversight: live user registration feeds, exhibitor compliance approvals, booth assignments, schedule orchestrations, and real-time broadcast dispatches.`,
    links: [
      { text: 'Admin Sign In', url: '/login' }
    ]
  },
  {
    triggers: ['schedule', 'session', 'workshop', 'keynote', 'timing', 'speaker', 'session time'],
    response: `📅 **Event Schedules & Keynote Sessions:**

• Multi-track workshop agendas are organized by date, venue room, and speaker.
• Each keynote has a strict seating capacity limit with instant atomic RSVP confirmation.
• Registered attendees can bookmark favorite sessions into their personal digital calendar.`,
    links: [
      { text: 'View Expos & Details', url: '/expos' }
    ]
  },
  {
    triggers: ['contact', 'message', 'chat', 'support', 'help', 'rabta', 'madad'],
    response: `💬 **Direct Communication & Support:**

• **Exhibitor-to-Organizer Chat:** Exhibitors can directly message event organizers regarding booth logistics, electricity, and badge credentials.
• **Attendee Inquiries:** Visitors can send product inquiries directly to exhibitor booths via the company directory.
• **Live Real-time Delivery:** Powered by Socket.IO with instant notifications!`,
    links: [
      { text: 'Browse Exhibitors', url: '/exhibitors' }
    ]
  }
];

const QUICK_PROMPTS = [
  { label: '🎪 Upcoming Expos', query: 'What expos are coming up?' },
  { label: '🏢 Booth Booking & Pricing', query: 'How to book a booth and what is pricing?' },
  { label: '🎟️ Free Attendee Passes', query: 'How can I get free attendee tickets?' },
  { label: '👑 Admin Credentials', query: 'Who has admin access to the panel?' },
  { label: '📅 Workshop Schedules', query: 'How to view keynote and workshop schedules?' }
];

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: `👋 **Welcome to EventSphere AI Assistant!**\n\nI can help you navigate upcoming expos, explain booth booking and pricing, guide you through free ticketing, or answer questions about platform features.\n\nHow can I help you today?`,
      links: [
        { text: 'Browse Expos', url: '/expos' },
        { text: 'Sign In', url: '/login' }
      ],
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const messagesEndRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen, messages]);

  const findBestResponse = (query) => {
    const q = query.toLowerCase().trim();

    for (const item of KNOWLEDGE_BASE) {
      if (item.triggers.some((t) => q.includes(t))) {
        return { text: item.response, links: item.links };
      }
    }

    // Default intelligent response
    return {
      text: `🤖 I'm here to assist you with EventSphere! You can ask me about:
• **Expos:** Browse upcoming digital expos and dates
• **Booths:** Exhibitor booth tiers, pricing, and reservation
• **Tickets:** Free digital passes and keynote seats
• **Admin Panel:** Credentials and access rules (Hassan & Zaid)

Feel free to pick one of the quick questions or type a keyword!`,
      links: [
        { text: 'Explore Expos', url: '/expos' },
        { text: 'Register Account', url: '/register' }
      ]
    };
  };

  const handleSendMessage = (textToSend = null) => {
    const query = (textToSend || input).trim();
    if (!query) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: query,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const { text, links } = findBestResponse(query);
      const botMessage = {
        id: Date.now() + 1,
        sender: 'bot',
        text,
        links,
        timestamp: new Date()
      };
      setMessages((prev) => [...prev, botMessage]);
      setIsTyping(false);
      if (!isOpen) {
        setUnreadCount((c) => c + 1);
      }
    }, 600);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now(),
        sender: 'bot',
        text: `Chat reset. 👋 How else can I assist you with EventSphere?`,
        links: [
          { text: 'Browse Expos', url: '/expos' },
          { text: 'Floor Plan', url: '/dashboard/floor-plan' }
        ],
        timestamp: new Date()
      }
    ]);
  };

  const handleLinkClick = (url) => {
    navigate(url);
    if (window.innerWidth < 640) {
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-50 flex items-center">
        {!isOpen && (
          <div className="hidden sm:flex items-center gap-2 mr-3 px-3 py-1.5 rounded-full bg-slate-900/90 text-white text-[11px] font-medium border border-slate-700 shadow-xl backdrop-blur-md animate-fade-in pointer-events-none">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>SphereBot Online</span>
          </div>
        )}

        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-2xl transition-all duration-300 relative group ${
            isOpen
              ? 'bg-rose-600 hover:bg-rose-700 rotate-90 shadow-rose-600/30'
              : 'bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-500 hover:scale-105 shadow-blue-600/40'
          }`}
          aria-label="Toggle AI Assistant"
        >
          {isOpen ? (
            <X className="w-6 h-6" />
          ) : (
            <>
              <Bot className="w-7 h-7" />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full flex items-center justify-center">
                <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
              </span>
              {unreadCount > 0 && (
                <span className="absolute -top-2 -left-2 px-1.5 py-0.5 bg-rose-500 text-white text-[10px] font-bold rounded-full border border-white">
                  {unreadCount}
                </span>
              )}
            </>
          )}
        </button>
      </div>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-50 w-[92vw] sm:w-[410px] h-[560px] max-h-[82vh] bg-slate-900/95 backdrop-blur-2xl border border-slate-700/80 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-5 duration-200">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950/80 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/30">
                <Sparkles className="w-5 h-5 text-cyan-300" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white tracking-tight">SphereBot AI</h3>
                  <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase rounded-md bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Live
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">EventSphere Smart Concierge</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                title="Reset conversation"
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Close chatbot"
                className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3.5 scrollbar-thin scrollbar-thumb-slate-700">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-2.5 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'bot' && (
                  <div className="w-7 h-7 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0 mt-0.5 shadow-sm">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-tr-none shadow-md shadow-blue-600/20'
                      : 'bg-slate-800/90 text-slate-200 border border-slate-700/60 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-line font-normal">{msg.text}</p>

                  {/* Quick Action Navigation Links */}
                  {msg.links && msg.links.length > 0 && (
                    <div className="mt-2.5 pt-2 border-t border-slate-700/60 flex flex-wrap gap-1.5">
                      {msg.links.map((link, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleLinkClick(link.url)}
                          className="px-2.5 py-1 rounded-lg bg-blue-500/20 hover:bg-blue-500/40 text-blue-300 font-semibold text-[10px] flex items-center gap-1 transition"
                        >
                          <span>{link.text}</span>
                          <ExternalLink className="w-3 h-3 opacity-70" />
                        </button>
                      ))}
                    </div>
                  )}

                  <span className="block text-[9px] text-right mt-1 opacity-50">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0 mt-0.5 shadow-sm">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-2.5 items-center">
                <div className="w-7 h-7 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-slate-800 px-3.5 py-2 rounded-2xl rounded-tl-none border border-slate-700/60 flex items-center gap-1 text-slate-400 text-xs">
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-bounce" />
                  <span className="ml-1 text-[11px] text-slate-400">SphereBot is typing...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Carousel */}
          <div className="px-3 py-2 bg-slate-900/90 border-t border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_PROMPTS.map((prompt, i) => (
              <button
                key={i}
                onClick={() => handleSendMessage(prompt.query)}
                className="shrink-0 px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-[10px] font-medium border border-slate-700/60 transition"
              >
                {prompt.label}
              </button>
            ))}
          </div>

          {/* Input Area */}
          <div className="p-3 bg-slate-950 border-t border-slate-800/90">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about expos, booths, tickets, or admin..."
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700/70 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 transition"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="w-9 h-9 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:hover:bg-blue-600 text-white flex items-center justify-center transition shadow-md shadow-blue-600/30"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
            <p className="text-[10px] text-center text-slate-400 mt-2">
              Powered by EventSphere AI • Instant expo guidance
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default Chatbot;
