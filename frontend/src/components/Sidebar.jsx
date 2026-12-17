import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Layers,
  LayoutDashboard,
  Calendar,
  ClipboardCheck,
  Grid,
  Clock,
  Users,
  MessageSquare,
  Bell,
  Star,
  Building,
  Package,
  UserCheck,
  Ticket,
  MapPin,
  Bookmark,
  LogOut,
  ChevronRight,
  Send,
  ShieldCheck
} from 'lucide-react';

const Sidebar = ({ isMobileOpen, closeMobile }) => {
  const { user, logout, isAdmin, isExhibitor, isAttendee } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const adminNav = [
    { name: 'Analytics & Command', to: '/dashboard', icon: LayoutDashboard, end: true },
    { name: 'Live User Registrations', to: '/dashboard/users', icon: Users, liveBadge: true },
    { name: 'Expo Management', to: '/dashboard/expos', icon: Calendar },
    { name: 'Exhibitor Applications', to: '/dashboard/applications', icon: ClipboardCheck },
    { name: 'Booth Allocation', to: '/dashboard/booths', icon: Grid },
    { name: 'Schedule & Sessions', to: '/dashboard/sessions', icon: Clock },
    { name: 'Attendee Passes', to: '/dashboard/attendees', icon: Ticket },
    { name: 'Feedback & Inquiries', to: '/dashboard/feedback', icon: Star },
    { name: 'Broadcast Alerts', to: '/dashboard/broadcast', icon: Send },
    { name: 'Login Audit Trail', to: '/dashboard/logins', icon: ShieldCheck }
  ];

  const exhibitorNav = [
    { name: 'Exhibitor Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
    { name: 'Company Profile', to: '/dashboard/profile', icon: Building },
    { name: 'Browse Expos & Apply', to: '/dashboard/apply-expos', icon: Calendar },
    { name: 'Select & Reserve Booth', to: '/dashboard/reserve-booth', icon: Grid },
    { name: 'Product Catalog', to: '/dashboard/products', icon: Package },
    { name: 'Booth Staff Details', to: '/dashboard/staff', icon: UserCheck },
    { name: 'Messages & Support', to: '/dashboard/messages', icon: MessageSquare }
  ];

  const attendeeNav = [
    { name: 'Attendee Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
    { name: 'My Passes & Tickets', to: '/dashboard/tickets', icon: Ticket },
    { name: 'Floor Plan Explorer', to: '/dashboard/floor-plan', icon: MapPin },
    { name: 'My Schedule & Sessions', to: '/dashboard/my-schedule', icon: Bookmark },
    { name: 'Contact Exhibitors', to: '/dashboard/inquiries', icon: MessageSquare },
    { name: 'Submit Event Feedback', to: '/dashboard/submit-feedback', icon: Star }
  ];

  const navItems = isAdmin ? adminNav : isExhibitor ? exhibitorNav : attendeeNav;

  return (
    <>
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          onClick={closeMobile}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800 gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/30">
            <Layers className="w-5 h-5" />
          </div>
          <div>
            <span className="font-bold text-lg tracking-tight text-white">EventSphere</span>
            <span className="block text-[10px] text-blue-400 font-medium uppercase tracking-wider">
              {user?.role} Portal
            </span>
          </div>
        </div>

        {/* User Card */}
        <div className="p-4 mx-3 my-3 bg-slate-800/60 rounded-xl border border-slate-700/60 flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400 font-semibold overflow-hidden">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span>{user?.name?.charAt(0) || 'U'}</span>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
        </div>

        {/* Navigation list */}
        <div className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          <p className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Navigation Menu
          </p>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMobile}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">{item.name}</span>
              {item.liveBadge && (
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[9px] font-extrabold uppercase border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live
                </span>
              )}
              <ChevronRight className="w-3.5 h-3.5 opacity-40" />
            </NavLink>
          ))}
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            to="/"
            onClick={closeMobile}
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <span>← Back to Public Website</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
