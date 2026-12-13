import React, { useState } from 'react';
import {
  Bell,
  CheckCheck,
  LogOut,
  RotateCcw,
  Shield,
  Sparkles,
  Users,
  Calendar,
  Building2,
  UserCircle2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { AppView } from '../types';

export const Navbar: React.FC = () => {
  const {
    state,
    currentUser,
    activeView,
    setActiveView,
    switchDemoRole,
    logout,
    resetDemoData,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState<'all' | 'application' | 'match' | 'event'>('all');

  if (!currentUser || activeView === 'auth') return null;

  const isClub = currentUser.role === 'Club Organiser';
  const isAdmin = currentUser.role === 'System Admin';

  const myNotifs = state.notifications.filter(
    (n) => n.user_id === currentUser.user_id || (isAdmin && n.user_id === 'usr-admin')
  );
  const unreadCount = myNotifs.filter((n) => !n.is_read).length;
  const filteredNotifs =
    notifFilter === 'all' ? myNotifs : myNotifs.filter((n) => n.category === notifFilter);

  const studentLinks: { view: AppView; label: string }[] = [
    { view: 'home', label: 'Home' },
    { view: 'events', label: 'Events' },
    { view: 'grab-rakan', label: 'Grab Rakan' },
    { view: 'directory', label: 'Directory' },
  ];

  const clubLinks: { view: AppView; label: string }[] = [
    { view: 'club-dashboard', label: 'Manage Events' },
    { view: 'events', label: 'Browse Events' },
    { view: 'club-profile', label: 'Club Profile' },
  ];

  const adminLinks: { view: AppView; label: string; badge?: number }[] = [
    {
      view: 'admin-approvals',
      label: 'Approvals',
      badge:
        state.events.filter((e) => e.approval_status === 'Pending').length +
        state.users.filter((u) => u.role === 'Club Organiser' && u.club_verified === 'Pending').length,
    },
    {
      view: 'admin-moderation',
      label: 'Moderation',
      badge: state.reports.filter((r) => r.report_status === 'Pending').length,
    },
    { view: 'admin-users', label: 'User Accounts' },
  ];

  const navLinks = isAdmin ? adminLinks : isClub ? clubLinks : studentLinks;

  return (
    <>
      {/* Discreet Demo Role Switcher Strip for 15-min Live Presentation */}
      <div className="bg-[#07051a] text-slate-300 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-9 flex items-center justify-between text-xs gap-2 overflow-x-auto">
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#a3e635]/15 text-[#a3e635] font-mono text-[11px] font-semibold">
              <Sparkles className="w-3 h-3" /> DEMO SWITCHER
            </span>
            <span className="hidden md:inline text-slate-400">One-click perspective switch:</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={() => switchDemoRole('Student')}
              className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer flex items-center gap-1 ${
                !isClub && !isAdmin
                  ? 'bg-[#6d28d9] text-white'
                  : 'hover:bg-white/10 text-slate-300'
              }`}
            >
              <UserCircle2 className="w-3.5 h-3.5" /> Student
            </button>
            <button
              onClick={() => switchDemoRole('Club Organiser')}
              className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer flex items-center gap-1 ${
                isClub ? 'bg-[#6d28d9] text-white' : 'hover:bg-white/10 text-slate-300'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" /> Club Organiser
            </button>
            <button
              onClick={() => switchDemoRole('System Admin')}
              className={`px-2.5 py-1 rounded-md font-medium transition cursor-pointer flex items-center gap-1 ${
                isAdmin ? 'bg-[#6d28d9] text-white' : 'hover:bg-white/10 text-slate-300'
              }`}
            >
              <Shield className="w-3.5 h-3.5" /> System Admin
            </button>
            <span className="text-slate-600 mx-1">|</span>
            <button
              onClick={() => setActiveView('auth')}
              className="px-2 py-1 rounded-md hover:bg-white/10 text-slate-300 transition cursor-pointer"
              title="Open Sign In / OTP Gate"
            >
              Login Gate
            </button>
            <button
              onClick={resetDemoData}
              className="px-2 py-1 rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition cursor-pointer inline-flex items-center gap-1"
              title="Reset localStorage mock data"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
        </div>
      </div>

      {/* Main FCSIT Connect Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            onClick={() =>
              setActiveView(isAdmin ? 'admin-approvals' : isClub ? 'club-dashboard' : 'home')
            }
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-[#1b1045] flex items-center justify-center shadow-sm group-hover:bg-[#6d28d9] transition">
              <span className="font-display font-extrabold text-sm text-[#a3e635]">FC</span>
            </div>
            <div className="text-left leading-tight">
              <div className="font-display font-extrabold text-[17px] tracking-tight text-[#07051a]">
                FCSIT <span className="text-[#6d28d9]">Connect</span>
              </div>
              {isAdmin && (
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#6d28d9]">
                  System Admin
                </span>
              )}
              {isClub && (
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#537c11]">
                  Club Portal
                </span>
              )}
            </div>
          </button>

          {/* Center Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const active =
                activeView === item.view ||
                (item.view === 'events' && activeView === 'event-detail');
              return (
                <button
                  key={item.view}
                  onClick={() => setActiveView(item.view)}
                  className={`px-3.5 py-2 rounded-lg text-sm font-semibold transition cursor-pointer inline-flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#6d28d9]/10 text-[#6d28d9]'
                      : 'text-slate-600 hover:text-[#07051a] hover:bg-slate-100'
                  }`}
                >
                  {item.label}
                  {'badge' in item && typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="px-1.5 py-0.5 text-[11px] font-mono rounded-full bg-[#6d28d9] text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2.5">
            {/* Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl text-slate-600 hover:text-[#07051a] hover:bg-slate-100 transition cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#6d28d9] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Interactive Notification Drawer */}
              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50">
                  <div className="px-4 py-3 bg-[#07051a] text-white flex items-center justify-between">
                    <div>
                      <h3 className="font-display font-bold text-sm">Recent Alerts</h3>
                      <p className="text-[11px] text-slate-400">
                        Frequency: {currentUser.privacy_settings.notification_frequency}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllNotificationsRead}
                          className="text-[11px] text-[#a3e635] hover:underline flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCheck className="w-3.5 h-3.5" /> Mark all read
                        </button>
                      )}
                      <button
                        onClick={() => setNotifOpen(false)}
                        className="p-1 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Filter pills */}
                  <div className="px-3 py-2 border-b border-slate-100 flex gap-1.5 bg-slate-50">
                    {(['all', 'application', 'match', 'event'] as const).map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setNotifFilter(cat)}
                        className={`px-2.5 py-1 rounded-full text-xs font-medium capitalize cursor-pointer transition ${
                          notifFilter === cat
                            ? 'bg-[#6d28d9] text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {filteredNotifs.length === 0 ? (
                      <div className="p-6 text-center text-sm text-slate-500">
                        No alerts in this category yet.
                      </div>
                    ) : (
                      filteredNotifs.map((n) => (
                        <button
                          key={n.notification_id}
                          onClick={() => {
                            markNotificationRead(n.notification_id);
                            if (n.target_view) setActiveView(n.target_view);
                            setNotifOpen(false);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition flex gap-3 cursor-pointer ${
                            !n.is_read ? 'bg-[#edf4fc]/70' : ''
                          }`}
                        >
                          <div className="mt-0.5 shrink-0 w-8 h-8 rounded-lg bg-[#6d28d9]/10 text-[#6d28d9] flex items-center justify-center">
                            {n.category === 'event' ? (
                              <Calendar className="w-4 h-4" />
                            ) : n.category === 'match' ? (
                              <Sparkles className="w-4 h-4" />
                            ) : (
                              <Users className="w-4 h-4" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold text-xs text-[#07051a] truncate">
                                {n.title}
                              </span>
                              <span className="text-[10px] text-slate-400 shrink-0">
                                {n.created_at}
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                              {n.message}
                            </p>
                          </div>
                          {!n.is_read && (
                            <span className="w-2 h-2 rounded-full bg-[#6d28d9] mt-1.5 shrink-0" />
                          )}
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Pill */}
            <button
              onClick={() =>
                setActiveView(isClub ? 'club-profile' : isAdmin ? 'admin-users' : 'profile')
              }
              className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full border border-slate-200 hover:border-[#6d28d9]/40 hover:bg-slate-50 transition cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#1b1045] text-[#a3e635] font-display font-bold text-xs flex items-center justify-center">
                {currentUser.initials}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-xs font-semibold text-[#07051a] max-w-[130px] truncate">
                  {currentUser.full_name.split(' ').slice(0, 2).join(' ')}
                </div>
                <div className="text-[10px] text-slate-500 flex items-center gap-1">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      currentUser.availability_status === 'Open' ? 'bg-emerald-500' : 'bg-amber-500'
                    }`}
                  />
                  {isClub
                    ? currentUser.club_verified === 'Approved'
                      ? 'Verified Club'
                      : 'Pending'
                    : isAdmin
                    ? 'Administrator'
                    : currentUser.availability_status}
                </div>
              </div>
            </button>

            <button
              onClick={logout}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              title="Log out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mobile Nav Bar */}
        <div className="md:hidden border-t border-slate-100 px-3 py-2 flex items-center gap-1 overflow-x-auto bg-white">
          {navLinks.map((item) => {
            const active = activeView === item.view;
            return (
              <button
                key={item.view}
                onClick={() => setActiveView(item.view)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 cursor-pointer ${
                  active ? 'bg-[#6d28d9] text-white' : 'text-slate-600 bg-slate-100'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>
    </>
  );
};
