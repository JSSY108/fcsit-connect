import React from 'react';
import { ArrowRight, Calendar, MapPin, Sparkles, Users } from 'lucide-react';
import { computeMatchScore, useApp } from '../context/AppContext';

export const HomeView: React.FC = () => {
  const { state, currentUser, setActiveView, openEventDetail } = useApp();

  const approvedEvents = state.events.filter((e) => e.approval_status === 'Approved').slice(0, 3);

  const recommendedStudents = state.users
    .filter(
      (u) =>
        u.role === 'Student' &&
        u.user_id !== currentUser?.user_id &&
        u.account_status === 'Active'
    )
    .map((u) => {
      const match = computeMatchScore(currentUser?.skill_tags || [], u.skill_tags);
      return { user: u, ...match };
    })
    .sort((a, b) => b.percent - a.percent)
    .slice(0, 3);

  const openPostsCount = state.posts.filter((p) => p.post_status === 'Open').length;

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      {/* Hero Banner — matches Figma Home frame */}
      <section className="hero-gradient rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden shadow-xl">
        <div className="max-w-2xl relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 font-mono text-xs text-[#d1f39a] mb-5">
            <Sparkles className="w-3.5 h-3.5" />
            {openPostsCount} active Grab Rakan squads · {approvedEvents.length} upcoming events
          </div>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-[1.08] tracking-tight">
            Find your <span className="text-[#a3e635]">rakan</span>.
            <br />
            Build something great.
          </h1>
          <p className="text-slate-300 mt-4 text-sm sm:text-base max-w-xl leading-relaxed">
            Your talent deserves a spotlight. Discover approved FCSIT hackathons, workshops, and
            teammates who match your skills this week.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <button
              onClick={() => setActiveView('grab-rakan')}
              className="px-6 py-3 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-[#07051a] font-bold text-sm transition inline-flex items-center gap-2 shadow-lg shadow-[#a3e635]/20 cursor-pointer"
            >
              <Users className="w-4 h-4" /> Grab a Rakan
            </button>
            <button
              onClick={() => setActiveView('events')}
              className="px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold text-sm transition inline-flex items-center gap-2 cursor-pointer"
            >
              <Calendar className="w-4 h-4" /> Browse events
            </button>
          </div>
        </div>
      </section>

      {/* Coming Up Events Strip */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display font-extrabold text-xl text-[#07051a]">Coming up</h2>
            <p className="text-xs text-slate-500">Approved opportunities for the FCSIT community</p>
          </div>
          <button
            onClick={() => setActiveView('events')}
            className="text-sm font-semibold text-[#6d28d9] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            View All <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {approvedEvents.map((evt) => (
            <button
              key={evt.event_id}
              onClick={() => openEventDetail(evt.event_id)}
              className="text-left bg-white rounded-2xl border border-slate-200/80 p-5 hover:border-[#6d28d9]/40 hover:shadow-lg transition group cursor-pointer flex gap-4 items-start"
            >
              <div className="w-14 h-16 rounded-2xl bg-[#1b1045] text-white flex flex-col items-center justify-center shrink-0 group-hover:bg-[#6d28d9] transition">
                <span className="font-display font-extrabold text-xl leading-none text-[#a3e635]">
                  {evt.display_day}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-wider mt-1">
                  {evt.display_month}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-[#6d28d9]">
                  <span>{evt.organiser_name}</span>
                  <span>·</span>
                  <span>{evt.category}</span>
                </div>
                <h3 className="font-display font-bold text-base text-[#07051a] mt-0.5 truncate group-hover:text-[#6d28d9] transition">
                  {evt.title}
                </h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{evt.venue}</span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Recommended Teammates Section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-display font-extrabold text-xl text-[#07051a]">
              FCSIT students you might click with
            </h2>
            <p className="text-xs text-slate-500">
              Auto-ranked by matching skill tags from your student profile
            </p>
          </div>
          <button
            onClick={() => setActiveView('directory')}
            className="text-sm font-semibold text-[#6d28d9] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            Open Directory <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid md:grid-cols-3 gap-5">
          {recommendedStudents.map(({ user, percent, matched }) => (
            <div
              key={user.user_id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-[#6d28d9]/10 text-[#6d28d9] font-display font-extrabold text-sm flex items-center justify-center">
                      {user.initials}
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-sm text-[#07051a]">
                        {user.full_name}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {user.degree_major} · {user.academic_year}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#d1f39a] text-[#537c11] font-mono text-[11px] font-bold shrink-0">
                    {percent}% Match
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {user.skill_tags.slice(0, 4).map((skill) => (
                    <span
                      key={skill}
                      className={`px-2.5 py-1 rounded-lg text-xs font-medium ${
                        matched.includes(skill)
                          ? 'bg-[#6d28d9]/10 text-[#6d28d9] font-semibold'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">
                  {matched.length > 0 ? `Matched skill: ${matched[0]}` : 'Complementary skills'}
                </span>
                <button
                  onClick={() => setActiveView('directory')}
                  className="font-semibold text-[#6d28d9] hover:underline cursor-pointer"
                >
                  Connect →
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
};
