import React, { useEffect, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Flag,
  Plus,
  Search,
  Send,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { computeMatchScore, useApp } from '../context/AppContext';
import { GrabRakanPost, PostCategory } from '../types';
import { ReportModal } from '../components/ReportModal';

export const GrabRakanView: React.FC = () => {
  const {
    state,
    currentUser,
    crossLinkDraft,
    clearCrossLinkDraft,
    createGrabRakanPost,
    applyToPost,
    sendDirectInvite,
    reviewApplication,
  } = useApp();

  const [category, setCategory] = useState<'All' | PostCategory>('All');
  const [search, setSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [skillFilter, setSkillFilter] = useState('');
  const [selectedPostId, setSelectedPostId] = useState<string>(state.posts[0]?.post_id || '');

  // Create Post Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCat, setNewCat] = useState<PostCategory>('Course Project');
  const [newCourse, setNewCourse] = useState('WIA2006');
  const [newRole, setNewRole] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newSkills, setNewSkills] = useState('React, Figma, Python');
  const [newQuota, setNewQuota] = useState(4);
  const [newDeadline, setNewDeadline] = useState('2026-12-20');
  const [linkedEventId, setLinkedEventId] = useState<string | undefined>(undefined);

  // Apply Modal
  const [applyTarget, setApplyTarget] = useState<GrabRakanPost | null>(null);
  const [introNote, setIntroNote] = useState('');

  // Report Modal
  const [reportTarget, setReportTarget] = useState<GrabRakanPost | null>(null);

  // Pre-fill Create Post modal when cross-linked from Event Details
  useEffect(() => {
    if (crossLinkDraft) {
      setNewTitle(crossLinkDraft.title);
      setNewCat('Competition');
      setNewCourse('');
      setNewRole('Frontend / AI / UI-UX Teammate');
      setNewDesc('Looking for motivated FCSIT teammates to compete together!');
      setNewSkills(crossLinkDraft.required_skills.join(', ') || 'React, Python, Figma');
      setNewQuota(5);
      setNewDeadline(crossLinkDraft.deadline || '2026-12-10');
      setLinkedEventId(crossLinkDraft.event_id);
      setCreateOpen(true);
      clearCrossLinkDraft();
    }
  }, [crossLinkDraft, clearCrossLinkDraft]);

  const filteredPosts = state.posts.filter((p) => {
    if (category !== 'All' && p.category !== category) return false;
    if (
      courseFilter.trim() &&
      !(p.course_code || '').toLowerCase().includes(courseFilter.trim().toLowerCase())
    ) {
      return false;
    }
    if (
      skillFilter.trim() &&
      !p.required_skills.some((s) => s.toLowerCase().includes(skillFilter.trim().toLowerCase()))
    ) {
      return false;
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      const hay = `${p.title} ${p.role_needed} ${p.description} ${p.author_name} ${p.course_code || ''} ${p.required_skills.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const activePost =
    filteredPosts.find((p) => p.post_id === selectedPostId) || filteredPosts[0] || null;

  const isAuthor = activePost && currentUser && activePost.author_id === currentUser.user_id;

  const postApplications = activePost
    ? state.applications.filter((a) => a.post_id === activePost.post_id)
    : [];

  const alreadyApplied =
    activePost &&
    currentUser &&
    state.applications.some(
      (a) => a.post_id === activePost.post_id && a.applicant_id === currentUser.user_id
    );

  // Smart Profile Recommendations for the active post
  const recommendedProfiles = activePost
    ? state.users
        .filter(
          (u) =>
            u.role === 'Student' &&
            u.user_id !== activePost.author_id &&
            u.account_status === 'Active'
        )
        .map((u) => ({
          user: u,
          ...computeMatchScore(u.skill_tags, activePost.required_skills),
        }))
        .sort((a, b) => b.percent - a.percent)
        .slice(0, 4)
    : [];

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    createGrabRakanPost({
      title: newTitle.trim(),
      category: newCat,
      course_code: newCat === 'Course Project' ? newCourse.trim().toUpperCase() : undefined,
      event_id: newCat === 'Competition' ? linkedEventId : undefined,
      role_needed: newRole.trim() || 'Teammate',
      description: newDesc.trim() || 'Looking for proactive FCSIT teammates.',
      required_skills: newSkills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      team_quota: Number(newQuota) || 4,
      deadline: newDeadline,
      schedule_info: newCat === 'Peer Learning' ? 'Weekly flexible study sync' : undefined,
    });
    setCreateOpen(false);
    setNewTitle('');
    setNewRole('');
    setNewDesc('');
    setLinkedEventId(undefined);
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyTarget) return;
    applyToPost(applyTarget.post_id, introNote);
    setApplyTarget(null);
    setIntroNote('');
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Hero Banner — matches Figma Grab Rakan */}
      <section className="hero-gradient rounded-3xl p-7 sm:p-10 text-white flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <div className="font-mono text-xs text-[#a3e635] uppercase tracking-wider mb-2">
            GRAB RAKAN TEAMMATE MATCHING · PROCESS 3.0
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
            Grab your <span className="text-[#a3e635]">Rakan</span>
          </h1>
          <p className="text-slate-300 text-sm mt-2">
            Teammates, study buddies, and hackathon squads — auto-matched by FCSIT skill tags with
            structured applications and auto-closing team quotas.
          </p>
        </div>

        <button
          onClick={() => {
            setLinkedEventId(undefined);
            setCreateOpen(true);
          }}
          className="px-5 py-3 rounded-xl bg-[#a3e635] hover:bg-[#bef264] text-[#07051a] font-bold text-sm inline-flex items-center gap-2 shadow-lg cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" /> Create Recruitment Post
        </button>
      </section>

      {/* Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Course Project', 'Competition', 'Peer Learning'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  category === cat
                    ? 'bg-[#1b1045] text-[#a3e635]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, role, or author..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
            />
          </div>
          <input
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            placeholder="Course code (e.g. WIA2006, WIA2001)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
          />
          <input
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            placeholder="Required skill (e.g. Figma, Python, SQL)"
            className="px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
          />
        </div>
      </div>

      {/* Master-Detail Split Layout */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Left: Recruitment Post Feed */}
        <div className="lg:col-span-5 space-y-3">
          {filteredPosts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
              No recruitment posts match your filters.
            </div>
          ) : (
            filteredPosts.map((post) => {
              const spotsLeft = Math.max(0, post.team_quota - post.filled_slots);
              const selected = activePost?.post_id === post.post_id;
              const mine = post.author_id === currentUser?.user_id;
              const pendingCount = state.applications.filter(
                (a) => a.post_id === post.post_id && a.application_status === 'Pending'
              ).length;

              return (
                <button
                  key={post.post_id}
                  onClick={() => setSelectedPostId(post.post_id)}
                  className={`w-full text-left bg-white rounded-2xl p-5 border transition cursor-pointer ${
                    selected
                      ? 'border-[#6d28d9] ring-2 ring-[#6d28d9]/15 shadow-md'
                      : 'border-slate-200/80 hover:border-[#6d28d9]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#6d28d9]/10 text-[#6d28d9] text-[11px] font-bold">
                        {post.category}
                      </span>
                      {post.course_code && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono text-[11px] font-semibold text-slate-700">
                          {post.course_code}
                        </span>
                      )}
                      {mine && (
                        <span className="px-2 py-0.5 rounded-md bg-[#1b1045] text-[#a3e635] font-mono text-[10px] font-bold">
                          MY POST
                        </span>
                      )}
                    </div>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${
                        post.post_status === 'Open'
                          ? 'bg-[#d1f39a] text-[#537c11]'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {post.post_status === 'Open'
                        ? `${spotsLeft} spot${spotsLeft === 1 ? '' : 's'} left`
                        : 'Filled / Closed'}
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-base text-[#07051a]">{post.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Role needed: <strong className="text-slate-700">{post.role_needed}</strong> · By{' '}
                    {post.author_name.split(' ').slice(0, 2).join(' ')}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {post.required_skills.map((s) => (
                      <span
                        key={s}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                      >
                        {s}
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                    <span>Deadline: {post.deadline}</span>
                    {mine && pendingCount > 0 ? (
                      <span className="font-bold text-[#6d28d9]">
                        {pendingCount} pending applicant{pendingCount > 1 ? 's' : ''} →
                      </span>
                    ) : (
                      <span>
                        {post.filled_slots}/{post.team_quota} members
                      </span>
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Right: Post Detail + Applicant Review + Smart Profile Recommendations */}
        <div className="lg:col-span-7 space-y-5">
          {activePost && (
            <>
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#6d28d9]/10 text-[#6d28d9] text-xs font-bold">
                        {activePost.category}
                      </span>
                      {activePost.course_code && (
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 font-mono text-xs font-bold text-slate-700">
                          {activePost.course_code}
                        </span>
                      )}
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                          activePost.post_status === 'Open'
                            ? 'bg-[#d1f39a] text-[#537c11]'
                            : 'bg-rose-100 text-rose-700'
                        }`}
                      >
                        {activePost.post_status === 'Open' ? 'Open for Applications' : 'Filled / Closed'}
                      </span>
                    </div>
                    <h2 className="font-display font-extrabold text-2xl text-[#07051a]">
                      {activePost.title}
                    </h2>
                    <p className="text-xs text-slate-500 mt-1">
                      Posted by <strong className="text-slate-700">{activePost.author_name}</strong>{' '}
                      · {activePost.created_at}
                    </p>
                  </div>

                  <button
                    onClick={() => setReportTarget(activePost)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Report post"
                  >
                    <Flag className="w-4 h-4" />
                  </button>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">{activePost.description}</p>

                {/* Slot Meter */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="text-[11px] font-mono uppercase text-slate-400">
                      Team Capacity
                    </div>
                    <div className="font-display font-extrabold text-lg text-[#07051a] flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#6d28d9]" />
                      {activePost.filled_slots} / {activePost.team_quota} Filled
                      <span className="text-xs font-medium text-slate-500">
                        ({Math.max(0, activePost.team_quota - activePost.filled_slots)} open)
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-mono uppercase text-slate-400">Deadline</div>
                    <div className="text-xs font-bold text-[#07051a] flex items-center gap-1 mt-0.5">
                      <Calendar className="w-3.5 h-3.5 text-[#6d28d9]" /> {activePost.deadline}
                    </div>
                  </div>
                </div>

                {/* Apply CTA (if not author) */}
                {!isAuthor && (
                  <div className="pt-1">
                    {activePost.post_status === 'Filled' ? (
                      <div className="p-3 rounded-xl bg-slate-100 text-slate-600 text-xs font-semibold text-center">
                        This team has reached full capacity and is now closed.
                      </div>
                    ) : alreadyApplied ? (
                      <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center justify-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Application already submitted!
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setApplyTarget(activePost);
                          setIntroNote('');
                        }}
                        className="w-full py-3 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] text-white font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4" /> Request to Join Team
                      </button>
                    )}
                  </div>
                )}

                {/* Author's Applicant Review Panel with Auto-Close Logic */}
                {isAuthor && (
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display font-bold text-base text-[#07051a]">
                        Manage Team Applications ({postApplications.length})
                      </h3>
                      <span className="text-[11px] font-mono text-[#6d28d9]">
                        Auto-closes at {activePost.team_quota}/{activePost.team_quota}
                      </span>
                    </div>

                    {postApplications.length === 0 ? (
                      <p className="text-xs text-slate-500 py-3">
                        No applications yet. Invite a recommended teammate below!
                      </p>
                    ) : (
                      <div className="space-y-2.5">
                        {postApplications.map((app) => (
                          <div
                            key={app.application_id}
                            className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-sm text-[#07051a]">
                                  {app.applicant_name}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 font-mono text-[10px] uppercase text-slate-500">
                                  {app.type}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                    app.application_status === 'Accepted'
                                      ? 'bg-emerald-100 text-emerald-700'
                                      : app.application_status === 'Rejected'
                                      ? 'bg-rose-100 text-rose-700'
                                      : 'bg-amber-100 text-amber-700'
                                  }`}
                                >
                                  {app.application_status}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 mt-1">{app.intro_note}</p>
                            </div>

                            {app.application_status === 'Pending' &&
                              activePost.post_status === 'Open' && (
                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    onClick={() =>
                                      reviewApplication(app.application_id, 'Accepted')
                                    }
                                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                                  >
                                    <Check className="w-3.5 h-3.5" /> Accept
                                  </button>
                                  <button
                                    onClick={() =>
                                      reviewApplication(app.application_id, 'Rejected')
                                    }
                                    className="px-3 py-1.5 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                                  >
                                    Reject
                                  </button>
                                </div>
                              )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Smart Profile Recommendations Panel */}
              <div className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-display font-bold text-base text-[#07051a] flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#6d28d9]" /> Recommended Teammates
                    </h3>
                    <p className="text-xs text-slate-500">
                      Auto-matched against required skills:{' '}
                      <span className="font-medium text-slate-700">
                        {activePost.required_skills.join(', ')}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  {recommendedProfiles.map(({ user, percent, matched }) => (
                    <div
                      key={user.user_id}
                      className="p-4 rounded-2xl border border-slate-200 hover:border-[#6d28d9]/40 transition flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="w-9 h-9 rounded-xl bg-[#1b1045] text-[#a3e635] font-display font-bold text-xs flex items-center justify-center">
                              {user.initials}
                            </div>
                            <div>
                              <div className="font-bold text-xs text-[#07051a]">
                                {user.full_name}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {user.degree_major} · {user.academic_year}
                              </div>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-[#d1f39a] text-[#537c11] font-mono text-[10px] font-bold">
                            {percent}%
                          </span>
                        </div>
                        <div className="mt-2.5 flex flex-wrap gap-1">
                          {user.skill_tags.slice(0, 4).map((s) => (
                            <span
                              key={s}
                              className={`px-2 py-0.5 rounded text-[10px] font-medium ${
                                matched.includes(s)
                                  ? 'bg-[#6d28d9]/10 text-[#6d28d9] font-bold'
                                  : 'bg-slate-100 text-slate-600'
                              }`}
                            >
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      {isAuthor && activePost.post_status === 'Open' && (
                        <button
                          onClick={() =>
                            sendDirectInvite(
                              activePost.post_id,
                              user,
                              `Invited via Smart Recommendations (${percent}% skill match) for ${activePost.title}.`
                            )
                          }
                          className="w-full py-1.5 rounded-xl bg-[#6d28d9]/10 hover:bg-[#6d28d9] text-[#6d28d9] hover:text-white text-xs font-bold transition inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Send className="w-3 h-3" /> Direct Invite
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Create Recruitment Post Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 bg-[#07051a]/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-extrabold text-xl text-[#07051a]">
                Create Grab Rakan Post
              </h3>
              <button onClick={() => setCreateOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleCreatePost} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold mb-1">Post Title</label>
                <input
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., WIA2006 SAD Frontend Teammate"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Category</label>
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as PostCategory)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option value="Course Project">Course Project</option>
                    <option value="Competition">Competition</option>
                    <option value="Peer Learning">Peer Learning</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {newCat === 'Course Project' ? 'Course Code' : 'Role Needed'}
                  </label>
                  {newCat === 'Course Project' ? (
                    <input
                      value={newCourse}
                      onChange={(e) => setNewCourse(e.target.value)}
                      placeholder="WIA2006"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
                    />
                  ) : (
                    <input
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value)}
                      placeholder="e.g., UI/UX Designer"
                      className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    />
                  )}
                </div>
              </div>

              {newCat === 'Course Project' && (
                <div>
                  <label className="block text-xs font-semibold mb-1">Role Needed</label>
                  <input
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value)}
                    placeholder="e.g., Backend Developer / Data Architect"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                    required
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Total Team Quota</label>
                  <input
                    type="number"
                    min={2}
                    max={8}
                    value={newQuota}
                    onChange={(e) => setNewQuota(Number(e.target.value))}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Application Deadline</label>
                  <input
                    type="date"
                    value={newDeadline}
                    onChange={(e) => setNewDeadline(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Required Skills (comma-separated — powers auto-recommendations)
                </label>
                <input
                  value={newSkills}
                  onChange={(e) => setNewSkills(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Description</label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Share project scope, meeting rhythm, and what you're looking for..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  required
                />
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
                  className="px-5 py-2 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] text-white text-sm font-semibold cursor-pointer"
                >
                  Publish Recruitment Post
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Apply with Introductory Note Modal */}
      {applyTarget && (
        <div className="fixed inset-0 z-50 bg-[#07051a]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg">Request to Join</h3>
              <button onClick={() => setApplyTarget(null)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Applying to <strong className="text-[#07051a]">{applyTarget.title}</strong> (by{' '}
              {applyTarget.author_name})
            </p>
            <form onSubmit={handleApply} className="space-y-4">
              <textarea
                rows={4}
                value={introNote}
                onChange={(e) => setIntroNote(e.target.value)}
                placeholder="Introduce your relevant skills, past projects, and availability..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
                required
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setApplyTarget(null)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#6d28d9] text-white text-sm font-semibold cursor-pointer"
                >
                  Submit Application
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
          targetType="post"
          targetId={reportTarget.post_id}
          targetTitle={reportTarget.title}
        />
      )}
    </main>
  );
};
