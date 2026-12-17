import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, ShieldCheck, Mail, Phone, MapPin, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-8 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                <Layers className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">
                Event<span className="text-blue-400">Sphere</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Enterprise digital expo and trade show orchestration platform connecting organizers, exhibitors, and attendees seamlessly worldwide.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 px-3 py-1.5 rounded-lg w-fit">
              <ShieldCheck className="w-4 h-4" />
              Enterprise-grade MERN Architecture
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Platform</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/expos" className="hover:text-blue-400 transition">Expos & Trade Shows</Link></li>
              <li><Link to="/exhibitors" className="hover:text-blue-400 transition">Exhibitor Directory</Link></li>
              <li><Link to="/login" className="hover:text-blue-400 transition">Portal Sign In</Link></li>
              <li><Link to="/register" className="hover:text-blue-400 transition">Exhibitor Onboarding</Link></li>
            </ul>
          </div>

          {/* Technology & Modules */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Core Modules</h4>
            <ul className="space-y-2.5 text-sm">
              <li className="text-slate-400">Interactive Booth Allocation & Floor Plans</li>
              <li className="text-slate-400">Atomic Concurrency & Overbooking Shields</li>
              <li className="text-slate-400">Socket.IO Live Notifications & Messaging</li>
              <li className="text-slate-400">Recharts Real-time Analytics & CSV Export</li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white mb-4">Support & Inquiries</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-400" />
                contact@eventsphere.io
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-blue-400" />
                +1 (800) 555-EXPO
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-400" />
                Silicon Valley Convention Tower, CA
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} EventSphere – Expo & Event Management System. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Built with modern MERN Stack for high-concurrency event operations
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
