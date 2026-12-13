import React, { useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  Bookmark,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Flag,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ReportModal } from '../components/ReportModal';

export const EventDetailView: React.FC = () => {
  const {
    state,
    selectedEventId,
    setActiveView,
    toggleBookmarkEvent,
    toggleEventReminder,
    openGrabRakanFromEvent,
    trackEventRegClick,
  } = useApp();

  const [reportOpen, setReportOpen] = useState(false);

  const evt = state.events.find((e) => e.event_id === selectedEventId) || state.events[0];
  if (!evt) return null;

  const isBookmarked = state.bookmarkedEventIds.includes(evt.event_id);
  const reminder = state.eventReminders[evt.event_id];

  const posterClass =
    evt.poster_theme === 'hackathon'
      ? 'poster-hackathon'
      : evt.poster_theme === 'workshop'
      ? 'poster-workshop'
      : evt.poster_theme === 'talk'
      ? 'poster-talk'
      : 'poster-activity';

  return (
    <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <button
        onClick={() => setActiveView('events')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#6d28d9] cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Events
      </button>

      {/* Hero Poster Banner — matches Figma Event details · UMHackathon */}
      <section className={`${posterClass} rounded-3xl p-8 sm:p-10 text-white shadow-xl`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-white/15 font-mono text-xs font-bold uppercase text-[#d1f39a]">
              {evt.category} / {evt.event_scope}
            </span>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl mt-3">{evt.title}</h1>
            <p className="font-mono text-sm font-bold tracking-widest text-[#a3e635] mt-2">
              {evt.tagline}
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-[#a3e635]" /> Approved event ·{' '}
              {evt.organiser_name}
            </div>
          </div>

          <div className="bg-white text-[#07051a] rounded-2xl px-5 py-4 text-center shadow-lg">
            <div className="font-display font-extrabold text-3xl leading-none">
              {evt.display_day}
            </div>
            <div className="font-mono text-xs font-bold text-[#6d28d9] mt-1">
              {evt.display_month} 2026
            </div>
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Event Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg text-[#07051a]">About this event</h2>
              <button
                onClick={() => setReportOpen(true)}
                className="text-xs font-semibold text-slate-400 hover:text-rose-600 inline-flex items-center gap-1 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" /> Report
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{evt.description}</p>

            <div className="grid sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
              <div className="p-3.5 rounded-xl bg-slate-50">
                <div className="text-[11px] font-mono uppercase text-slate-400">Date &amp; Time</div>
                <div className="text-xs font-semibold text-[#07051a] mt-1 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#6d28d9]" />
                  {evt.display_day} {evt.display_month} · {evt.time}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50">
                <div className="text-[11px] font-mono uppercase text-slate-400">Venue</div>
                <div className="text-xs font-semibold text-[#07051a] mt-1 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#6d28d9]" />
                  {evt.venue}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50">
                <div className="text-[11px] font-mono uppercase text-slate-400">Eligibility</div>
                <div className="text-xs font-semibold text-[#07051a] mt-1 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#6d28d9]" />
                  {evt.eligibility}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {evt.skill_tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 rounded-full bg-[#6d28d9]/10 text-[#6d28d9] text-xs font-semibold"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Cross-Link to Grab Rakan */}
          <div className="bg-[#1b1045] text-white rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-mono text-[11px] text-[#a3e635] uppercase">
                Still looking for a team?
              </div>
              <h3 className="font-display font-bold text-lg mt-0.5">
                Find teammates for {evt.title} on Grab Rakan
              </h3>
              <p className="text-xs text-slate-300 mt-1">
                Pre-fills a new Grab Rakan recruitment post linked to this event and matching skill
                tags.
              </p>
            </div>
            <button
              onClick={() => openGrabRakanFromEvent(evt)}
              className="px-5 py-3 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-[#07051a] font-bold text-xs shrink-0 inline-flex items-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4" /> Find Teammates for This Event
            </button>
          </div>
        </div>

        {/* Right Action Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 h-fit space-y-4">
          <h3 className="font-display font-bold text-base text-[#07051a]">Registration</h3>
          <p className="text-xs text-slate-500">
            Register directly on the organiser&apos;s official registration portal.
          </p>

          <a
            href={evt.registration_url}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackEventRegClick(evt.event_id)}
            className="w-full py-3 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] text-white font-semibold text-sm flex items-center justify-center gap-2 transition"
          >
            Register for event <ExternalLink className="w-4 h-4" />
          </a>

          <button
            onClick={() => toggleBookmarkEvent(evt.event_id)}
            className={`w-full py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
              isBookmarked
                ? 'bg-[#6d28d9]/10 border-[#6d28d9] text-[#6d28d9]'
                : 'border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-[#6d28d9]' : ''}`} />
            {isBookmarked ? 'Event Bookmarked' : 'Save event'}
          </button>

          <div className="pt-2 border-t border-slate-100">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 mb-2">
              <BellRing className="w-4 h-4 text-[#6d28d9]" /> Deadline Reminder Alert
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {([null, '24h', '48h'] as const).map((opt) => (
                <button
                  key={String(opt)}
                  onClick={() => toggleEventReminder(evt.event_id, opt)}
                  className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer transition ${
                    (reminder || null) === opt
                      ? 'bg-[#1b1045] text-[#a3e635] border-[#1b1045]'
                      : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {opt === null ? 'Off' : `${opt} before`}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ReportModal
        isOpen={reportOpen}
        onClose={() => setReportOpen(false)}
        targetType="event"
        targetId={evt.event_id}
        targetTitle={evt.title}
      />
    </main>
  );
};
