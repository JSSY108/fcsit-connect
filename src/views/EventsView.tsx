import React, { useState } from 'react';
import {
  BellRing,
  Bookmark,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Flag,
  MapPin,
  Search,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EventCategory, EventItem, EventScope } from '../types';
import { ReportModal } from '../components/ReportModal';

export const EventsView: React.FC = () => {
  const {
    state,
    openEventDetail,
    toggleBookmarkEvent,
    toggleEventReminder,
    openGrabRakanFromEvent,
    trackEventRegClick,
  } = useApp();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | EventCategory>('All');
  const [scope, setScope] = useState<'All' | EventScope>('All');
  const [monthFilter, setMonthFilter] = useState<'All' | 'NOV' | 'DEC'>('All');
  const [savedOnly, setSavedOnly] = useState(false);
  const [reportTarget, setReportTarget] = useState<EventItem | null>(null);

  const approvedEvents = state.events.filter((e) => e.approval_status === 'Approved');

  const filtered = approvedEvents.filter((e) => {
    if (category !== 'All' && e.category !== category) return false;
    if (scope !== 'All' && e.event_scope !== scope) return false;
    if (monthFilter !== 'All' && e.display_month !== monthFilter) return false;
    if (savedOnly && !state.bookmarkedEventIds.includes(e.event_id)) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${e.title} ${e.organiser_name} ${e.description} ${e.skill_tags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const posterClass = (theme: EventItem['poster_theme']) => {
    if (theme === 'hackathon') return 'poster-hackathon';
    if (theme === 'workshop') return 'poster-workshop';
    if (theme === 'talk') return 'poster-talk';
    return 'poster-activity';
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Header matching Figma Event All */}
      <section className="hero-gradient rounded-3xl p-7 sm:p-10 text-white">
        <div className="max-w-2xl">
          <div className="font-mono text-xs text-[#a3e635] uppercase tracking-wider mb-2">
            EVENT DISCOVERY HUB · PROCESS 2.0
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
            What&apos;s <span className="text-[#a3e635]">happening</span>
          </h1>
          <p className="text-slate-300 text-sm mt-2">
            Discover approved intra-faculty, inter-faculty, and external hackathons, workshops, and
            tech talks curated for FCSIT students.
          </p>
        </div>

        {/* Search + Filters */}
        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search event, club, or skill..."
              className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#a3e635]"
            />
          </div>

          <select
            value={scope}
            onChange={(e) => setScope(e.target.value as 'All' | EventScope)}
            className="px-3 py-2.5 rounded-xl bg-[#1b1045] border border-white/15 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#a3e635]"
          >
            <option value="All">All Scopes</option>
            <option value="Intra-Faculty">Intra-Faculty</option>
            <option value="Inter-Faculty">Inter-Faculty</option>
            <option value="External">External</option>
          </select>

          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value as 'All' | 'NOV' | 'DEC')}
            className="px-3 py-2.5 rounded-xl bg-[#1b1045] border border-white/15 text-white text-sm focus:outline-none focus:ring-2 focus:ring-[#a3e635]"
          >
            <option value="All">Date: All Upcoming</option>
            <option value="NOV">November 2026</option>
            <option value="DEC">December 2026</option>
          </select>

          <button
            onClick={() => setSavedOnly((s) => !s)}
            className={`px-3.5 py-2.5 rounded-xl text-sm font-semibold transition inline-flex items-center justify-center gap-2 cursor-pointer border ${
              savedOnly
                ? 'bg-[#a3e635] text-[#07051a] border-[#a3e635]'
                : 'bg-white/10 text-white border-white/15 hover:bg-white/20'
            }`}
          >
            <Bookmark className="w-4 h-4" /> Saved ({state.bookmarkedEventIds.length})
          </button>
        </div>
      </section>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(['All', 'Competition', 'Workshop', 'Talk', 'Activity'] as const).map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition cursor-pointer ${
              category === cat
                ? 'bg-[#1b1045] text-[#a3e635] shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:border-[#6d28d9]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Event Cards Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <p className="font-display font-bold text-slate-700">No events match your filters.</p>
          <p className="text-xs text-slate-500 mt-1">
            Try clearing your search or switching event scope / category.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {filtered.map((evt) => {
            const isBookmarked = state.bookmarkedEventIds.includes(evt.event_id);
            const reminder = state.eventReminders[evt.event_id];
            return (
              <article
                key={evt.event_id}
                className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden hover:shadow-xl transition flex flex-col justify-between"
              >
                <div>
                  {/* Stylized Figma Poster Banner */}
                  <div
                    onClick={() => openEventDetail(evt.event_id)}
                    className={`${posterClass(evt.poster_theme)} p-6 text-white cursor-pointer relative`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="px-2.5 py-1 rounded-full bg-white/15 backdrop-blur font-mono text-[10px] font-bold uppercase tracking-wider text-[#d1f39a]">
                        {evt.category} / {evt.event_scope}
                      </span>
                      <div className="bg-white text-[#07051a] rounded-xl px-3 py-1.5 text-center shadow-md">
                        <div className="font-display font-extrabold text-lg leading-none">
                          {evt.display_day}
                        </div>
                        <div className="font-mono text-[10px] font-bold text-[#6d28d9]">
                          {evt.display_month}
                        </div>
                      </div>
                    </div>

                    <div className="mt-6">
                      <div className="font-mono text-xs font-bold tracking-widest text-[#a3e635]">
                        {evt.tagline}
                      </div>
                      <h2 className="font-display font-extrabold text-2xl mt-1 leading-tight">
                        {evt.title}
                      </h2>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-6 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approved event · {evt.organiser_name}
                      </span>
                      <button
                        onClick={() => setReportTarget(evt)}
                        className="text-slate-400 hover:text-rose-600 p-1 cursor-pointer"
                        title="Report event"
                      >
                        <Flag className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {evt.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#6d28d9] shrink-0" />
                        <span className="truncate">{evt.time}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#6d28d9] shrink-0" />
                        <span className="truncate">{evt.venue}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {evt.skill_tags.map((t) => (
                        <span
                          key={t}
                          className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-6 py-4 bg-slate-50/80 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => toggleBookmarkEvent(evt.event_id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition inline-flex items-center gap-1.5 cursor-pointer ${
                        isBookmarked
                          ? 'bg-[#6d28d9] text-white border-[#6d28d9]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-[#6d28d9]'
                      }`}
                    >
                      <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-white' : ''}`} />
                      {isBookmarked ? 'Saved' : 'Save'}
                    </button>

                    <select
                      value={reminder || ''}
                      onChange={(e) =>
                        toggleEventReminder(
                          evt.event_id,
                          (e.target.value as '24h' | '48h') || null
                        )
                      }
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                        reminder
                          ? 'bg-[#d1f39a]/60 text-[#537c11] border-[#a3e635]'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}
                      aria-label="Reminder timing"
                    >
                      <option value="">No reminder</option>
                      <option value="24h">🔔 24h alert</option>
                      <option value="48h">🔔 48h alert</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    {evt.category === 'Competition' && (
                      <button
                        onClick={() => openGrabRakanFromEvent(evt)}
                        className="px-3 py-1.5 rounded-xl bg-[#1b1045] hover:bg-[#6d28d9] text-[#a3e635] hover:text-white text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Users className="w-3.5 h-3.5" /> Find Teammates
                      </button>
                    )}
                    <button
                      onClick={() => openEventDetail(evt.event_id)}
                      className="px-3.5 py-1.5 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] text-white text-xs font-semibold transition cursor-pointer"
                    >
                      Details
                    </button>
                    <a
                      href={evt.registration_url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => trackEventRegClick(evt.event_id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-[#6d28d9]"
                      title="External registration link"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {reportTarget && (
        <ReportModal
          isOpen={true}
          onClose={() => setReportTarget(null)}
          targetType="event"
          targetId={reportTarget.event_id}
          targetTitle={reportTarget.title}
        />
      )}
    </main>
  );
};
