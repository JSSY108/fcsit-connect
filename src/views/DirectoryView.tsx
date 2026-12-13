import React, { useState } from 'react';
import { Flag, GraduationCap, Search, Send, UserCheck, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { UserProfile } from '../types';
import { ReportModal } from '../components/ReportModal';

export const DirectoryView: React.FC = () => {
  const { state, currentUser, sendDirectInvite } = useApp();

  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'All' | 'Student' | 'Lecturer'>('All');
  const [majorFilter, setMajorFilter] = useState('All');
  const [availFilter, setAvailFilter] = useState<'All' | 'Open' | 'Busy'>('All');
  const [skillFilter, setSkillFilter] = useState('');

  // Direct Invite modal
  const [inviteTarget, setInviteTarget] = useState<UserProfile | null>(null);
  const [selectedPostId, setSelectedPostId] = useState('');
  const [inviteNote, setInviteNote] = useState('');

  // Report modal
  const [reportTarget, setReportTarget] = useState<UserProfile | null>(null);

  const myOpenPosts = state.posts.filter(
    (p) => p.author_id === currentUser?.user_id && p.post_status === 'Open'
  );

  const directoryUsers = state.users.filter((u) => {
    if (u.role !== 'Student' && u.role !== 'Lecturer') return false;
    if (u.account_status === 'Suspended') return false;
    if (u.privacy_settings.profile_visibility === 'Private' && u.user_id !== currentUser?.user_id) {
      return false;
    }
    if (roleFilter !== 'All' && u.role !== roleFilter) return false;
    if (majorFilter !== 'All' && u.degree_major !== majorFilter) return false;
    if (availFilter !== 'All' && u.availability_status !== availFilter) return false;
    if (
      skillFilter.trim() &&
      !u.skill_tags.some((s) => s.toLowerCase().includes(skillFilter.trim().toLowerCase()))
    ) {
      return false;
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      const hay = `${u.full_name} ${u.degree_major} ${u.bio} ${u.skill_tags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const handleOpenInvite = (user: UserProfile) => {
    setInviteTarget(user);
    setSelectedPostId(myOpenPosts[0]?.post_id || '');
    setInviteNote(`Hi ${user.full_name.split(' ')[0]}, your skills match our project — want to join our squad?`);
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteTarget || !selectedPostId) return;
    sendDirectInvite(selectedPostId, inviteTarget, inviteNote);
    setInviteTarget(null);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl text-[#07051a]">
            FCSIT Talent Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Browse verified FCSIT Students &amp; Lecturers by skill tags, specialization major, and
            live availability.
          </p>
        </div>
        <div className="text-xs font-mono text-slate-500 bg-white px-3.5 py-2 rounded-xl border border-slate-200">
          Showing <strong className="text-[#6d28d9]">{directoryUsers.length}</strong> profiles
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, bio, or keyword..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
          />
        </div>

        <input
          value={skillFilter}
          onChange={(e) => setSkillFilter(e.target.value)}
          placeholder="Filter skill (e.g. Python, Figma)"
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
        />

        <select
          value={majorFilter}
          onChange={(e) => setMajorFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
        >
          <option value="All">All Majors</option>
          <option value="Software Engineering">Software Engineering</option>
          <option value="Artificial Intelligence">Artificial Intelligence</option>
          <option value="Data Science">Data Science</option>
          <option value="Computer Systems & Networking">Computer Systems &amp; Networking</option>
          <option value="Information Systems">Information Systems</option>
        </select>

        <div className="flex gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value as 'All' | 'Student' | 'Lecturer')}
            className="flex-1 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium"
          >
            <option value="All">All Roles</option>
            <option value="Student">Students</option>
            <option value="Lecturer">Lecturers</option>
          </select>
          <select
            value={availFilter}
            onChange={(e) => setAvailFilter(e.target.value as 'All' | 'Open' | 'Busy')}
            className="flex-1 px-2.5 py-2 rounded-xl border border-slate-200 text-xs font-medium"
          >
            <option value="All">Any Status</option>
            <option value="Open">Open</option>
            <option value="Busy">Busy</option>
          </select>
        </div>
      </div>

      {/* Profile Cards Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
        {directoryUsers.map((u) => (
          <div
            key={u.user_id}
            className="bg-white rounded-2xl border border-slate-200/80 p-5 hover:shadow-md transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-12 h-12 rounded-2xl font-display font-extrabold text-sm flex items-center justify-center ${
                      u.role === 'Lecturer'
                        ? 'bg-[#1b1045] text-[#a3e635]'
                        : 'bg-[#6d28d9]/10 text-[#6d28d9]'
                    }`}
                  >
                    {u.initials}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-display font-bold text-sm text-[#07051a]">
                        {u.full_name}
                      </h3>
                      {u.user_id === currentUser?.user_id && (
                        <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                          You
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <GraduationCap className="w-3.5 h-3.5" />
                      {u.degree_major} · {u.academic_year}
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                    u.availability_status === 'Open'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {u.availability_status === 'Open' ? '● Open' : '● Busy'}
                </span>
              </div>

              {u.role === 'Lecturer' && (
                <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#1b1045]/10 text-[#1b1045] font-mono text-[10px] font-semibold">
                  <UserCheck className="w-3 h-3" /> Faculty Lecturer / Advisor
                </div>
              )}

              <p className="text-xs text-slate-600 mt-3 line-clamp-3 leading-relaxed">{u.bio}</p>

              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {u.skill_tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              {u.user_id !== currentUser?.user_id && u.role === 'Student' ? (
                <button
                  onClick={() => handleOpenInvite(u)}
                  disabled={myOpenPosts.length === 0}
                  className="flex-1 py-2 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-semibold transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  {myOpenPosts.length > 0 ? 'Direct Invite' : 'Create Post to Invite'}
                </button>
              ) : (
                <span className="text-[11px] font-mono text-slate-400">
                  {u.privacy_settings.show_email ? u.siswa_email : 'Email hidden by privacy'}
                </span>
              )}

              {u.user_id !== currentUser?.user_id && (
                <button
                  onClick={() => setReportTarget(u)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                  title="Report user"
                >
                  <Flag className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Direct Invite Modal */}
      {inviteTarget && (
        <div className="fixed inset-0 z-50 bg-[#07051a]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg">
                Direct Invite · {inviteTarget.full_name}
              </h3>
              <button onClick={() => setInviteTarget(null)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSendInvite} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Select Your Open Grab Rakan Post
                </label>
                <select
                  value={selectedPostId}
                  onChange={(e) => setSelectedPostId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  {myOpenPosts.map((p) => (
                    <option key={p.post_id} value={p.post_id}>
                      {p.title} ({p.team_quota - p.filled_slots} spot left)
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Invitation Message</label>
                <textarea
                  rows={3}
                  value={inviteNote}
                  onChange={(e) => setInviteNote(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setInviteTarget(null)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6d28d9] text-white text-sm font-semibold cursor-pointer"
                >
                  Send Direct Invite
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {reportTarget && (
        <ReportModal
          isOpen={true}
          onClose={() => setReportTarget(null)}
          targetType="user"
          targetId={reportTarget.user_id}
          targetTitle={reportTarget.full_name}
        />
      )}
    </main>
  );
};
