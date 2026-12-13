import React, { useState } from 'react';
import {
  BarChart3,
  BellRing,
  Bookmark,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  MousePointerClick,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EventCategory, EventScope } from '../types';

export const ClubDashboardView: React.FC<{ mode: 'dashboard' | 'profile' }> = ({ mode }) => {
  const { state, currentUser, submitClubEvent, deleteClubEvent, updateClubProfile } = useApp();

  const [tab, setTab] = useState<'All' | 'Approved' | 'Pending'>('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);

  // New event form state
  const [title, setTitle] = useState('');
  const [tagline, setTagline] = useState('INNOVATE TOGETHER.');
  const [category, setCategory] = useState<EventCategory>('Workshop');
  const [eventScope, setEventScope] = useState<EventScope>('Intra-Faculty');
  const [date, setDate] = useState('2026-12-22');
  const [time, setTime] = useState('2:00 PM – 5:00 PM');
  const [venue, setVenue] = useState('Dewan Kuliah 2, FCSIT');
  const [eligibility, setEligibility] = useState('FCSIT students · All years');
  const [regUrl, setRegUrl] = useState('https://forms.gle/pekom-event');
  const [description, setDescription] = useState('');
  const [skillsText, setSkillsText] = useState('React, Figma, Python');

  // Edit club profile state (matches Figma node 190:3935!)
  const [clubTagline, setClubTagline] = useState(currentUser?.club_tagline || '');
  const [clubDesc, setClubDesc] = useState(currentUser?.club_description || '');

  if (!currentUser) return null;

  const myEvents = state.events.filter((e) => e.organiser_id === currentUser.user_id);
  const visibleEvents =
    tab === 'All' ? myEvents : myEvents.filter((e) => e.approval_status === tab);

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const d = new Date(date + 'T00:00:00');
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const themeMap: Record<EventCategory, 'hackathon' | 'workshop' | 'talk' | 'activity'> = {
      Competition: 'hackathon',
      Workshop: 'workshop',
      Talk: 'talk',
      Activity: 'activity',
    };
    submitClubEvent({
      title: title.trim(),
      tagline: tagline.trim() || 'FCSIT OFFICIAL EVENT',
      description: description.trim() || 'Submitted via PEKOM Club Organiser Portal.',
      event_scope: eventScope,
      category,
      date,
      display_day: String(d.getDate()).padStart(2, '0'),
      display_month: months[d.getMonth()] || 'DEC',
      time,
      venue,
      eligibility,
      registration_url: regUrl,
      poster_theme: themeMap[category],
      skill_tags: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setTitle('');
    setDescription('');
    setCreateOpen(false);
    setTab('Pending');
  };

  const handleSaveClubProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateClubProfile(clubTagline, clubDesc);
    setEditProfileOpen(false);
  };

  if (mode === 'profile') {
    return (
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <section className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-xs">
          <div className="h-32 hero-gradient" />
          <div className="px-8 pb-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-5">
              <div className="flex items-end gap-4">
                <div className="w-24 h-24 rounded-3xl bg-[#1b1045] text-[#a3e635] font-display font-extrabold text-3xl flex items-center justify-center ring-4 ring-white shadow-lg">
                  {currentUser.initials}
                </div>
                <div className="pb-1">
                  <div className="flex items-center gap-2">
                    <h1 className="font-display font-extrabold text-2xl text-[#07051a]">
                      {currentUser.club_name || currentUser.full_name}
                    </h1>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified Society
                    </span>
                  </div>
                  <p className="text-sm text-[#6d28d9] font-medium mt-0.5">
                    {currentUser.club_tagline}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setClubTagline(currentUser.club_tagline || '');
                  setClubDesc(currentUser.club_description || '');
                  setEditProfileOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] text-white text-xs font-semibold cursor-pointer"
              >
                Edit Club Profile
              </button>
            </div>

            <div className="space-y-3">
              <h2 className="font-display font-bold text-base text-[#07051a]">About Club</h2>
              <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
                {currentUser.club_description || currentUser.bio}
              </p>
            </div>
          </div>
        </section>

        {/* Edit Club Profile Modal — exact Figma node 190:3935 */}
        {editProfileOpen && (
          <div className="fixed inset-0 z-50 bg-[#07051a]/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display font-extrabold text-xl text-[#07051a]">
                  Edit Club Profile
                </h3>
                <button onClick={() => setEditProfileOpen(false)} className="cursor-pointer">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>
              <form onSubmit={handleSaveClubProfile} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Tagline
                  </label>
                  <input
                    value={clubTagline}
                    onChange={(e) => setClubTagline(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    About Club Description
                  </label>
                  <textarea
                    rows={4}
                    value={clubDesc}
                    onChange={(e) => setClubDesc(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
                    required
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditProfileOpen(false)}
                    className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] text-white text-sm font-semibold cursor-pointer"
                  >
                    Save Profile Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header matching Figma Manage Events */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-[#6d28d9] uppercase">
            <Building2 className="w-3.5 h-3.5" /> {currentUser.club_name || currentUser.full_name}
          </div>
          <h1 className="font-display font-extrabold text-3xl text-[#07051a] mt-0.5">
            My Event Posts &amp; Engagement Analytics
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Monitor post reach, student saves, and System Admin verification status.
          </p>
        </div>

        <button
          onClick={() => setCreateOpen(true)}
          className="px-5 py-3 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] text-white font-semibold text-sm inline-flex items-center gap-2 shadow-sm cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Create event post
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2">
        {(['All', 'Approved', 'Pending'] as const).map((t) => {
          const cnt =
            t === 'All'
              ? myEvents.length
              : myEvents.filter((e) => e.approval_status === t).length;
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                tab === t
                  ? 'bg-[#1b1045] text-[#a3e635]'
                  : 'bg-white text-slate-600 border border-slate-200 hover:border-[#6d28d9]'
              }`}
            >
              {t} ({cnt})
            </button>
          );
        })}
      </div>

      {/* Event Analytics List */}
      <div className="space-y-4">
        {visibleEvents.map((evt) => (
          <div
            key={evt.event_id}
            className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 ${
                    evt.approval_status === 'Approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : evt.approval_status === 'Pending'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {evt.approval_status === 'Approved' ? (
                    <CheckCircle2 className="w-3 h-3" />
                  ) : (
                    <Clock className="w-3 h-3" />
                  )}
                  {evt.approval_status}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold">
                  {evt.category}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#6d28d9]/10 text-[#6d28d9] text-[11px] font-semibold">
                  {evt.event_scope}
                </span>
              </div>

              <h3 className="font-display font-bold text-lg text-[#07051a]">{evt.title}</h3>
              <p className="text-xs text-slate-500">
                {evt.display_day} {evt.display_month} 2026 · {evt.time} · {evt.venue}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="grid grid-cols-4 gap-2 sm:gap-3">
                <div className="px-3 py-2 rounded-xl bg-slate-50 text-center min-w-[74px]">
                  <div className="font-display font-extrabold text-base text-[#07051a]">
                    {evt.views_count.toLocaleString()}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                    <Eye className="w-3 h-3" /> views
                  </div>
                </div>
                <div className="px-3 py-2 rounded-xl bg-slate-50 text-center min-w-[74px]">
                  <div className="font-display font-extrabold text-base text-[#6d28d9]">
                    {evt.bookmarks_count}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                    <Bookmark className="w-3 h-3" /> saves
                  </div>
                </div>
                <div className="px-3 py-2 rounded-xl bg-slate-50 text-center min-w-[74px]">
                  <div className="font-display font-extrabold text-base text-[#537c11]">
                    {evt.reminders_count}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                    <BellRing className="w-3 h-3" /> alerts
                  </div>
                </div>
                <div className="px-3 py-2 rounded-xl bg-slate-50 text-center min-w-[74px]">
                  <div className="font-display font-extrabold text-base text-[#07051a]">
                    {evt.reg_clicks_count}
                  </div>
                  <div className="text-[10px] text-slate-500 flex items-center justify-center gap-1">
                    <MousePointerClick className="w-3 h-3" /> clicks
                  </div>
                </div>
              </div>

              <button
                onClick={() => deleteClubEvent(evt.event_id)}
                className="p-2.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                title="Delete event"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Submit New Event Draft Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-[#07051a]/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display font-extrabold text-xl text-[#07051a]">
                  Submit New Event Draft
                </h3>
                <p className="text-xs text-slate-500">
                  New submissions start in <strong>Pending</strong> status until approved by System
                  Admin.
                </p>
              </div>
              <button onClick={() => setCreateOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Event Title</label>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., PEKOM Cloud & DevOps Bootcamp"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as EventCategory)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Competition">Competition</option>
                    <option value="Workshop">Workshop</option>
                    <option value="Talk">Talk</option>
                    <option value="Activity">Activity</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Event Scope</label>
                  <select
                    value={eventScope}
                    onChange={(e) => setEventScope(e.target.value as EventScope)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Intra-Faculty">Intra-Faculty</option>
                    <option value="Inter-Faculty">Inter-Faculty</option>
                    <option value="External">External</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Time</label>
                  <input
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Venue</label>
                  <input
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Poster Tagline</label>
                  <input
                    value={tagline}
                    onChange={(e) => setTagline(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the schedule, prizes, or learning outcomes..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    Skill Tags (comma-separated)
                  </label>
                  <input
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Registration URL</label>
                  <input
                    value={regUrl}
                    onChange={(e) => setRegUrl(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] text-white text-sm font-semibold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <BarChart3 className="w-4 h-4" /> Submit for Admin Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
