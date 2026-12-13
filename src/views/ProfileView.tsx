import React, { useState } from 'react';
import {
  Award,
  Bookmark,
  ExternalLink,
  Figma,
  Github,
  Lock,
  Plus,
  Settings2,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NotificationFrequency, PrivacySettings, ProfileVisibility } from '../types';

export const ProfileView: React.FC = () => {
  const {
    state,
    currentUser,
    toggleAvailability,
    updateProfile,
    addSkillRating,
    removeSkillRating,
    addProject,
    updatePrivacy,
    setActiveView,
    openEventDetail,
  } = useApp();

  const [editOpen, setEditOpen] = useState(false);
  const [skillOpen, setSkillOpen] = useState(false);
  const [projOpen, setProjOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [boardTab, setBoardTab] = useState<'apps' | 'posts' | 'saved'>('apps');

  // Edit profile form state
  const [major, setMajor] = useState(currentUser?.degree_major || '');
  const [year, setYear] = useState(currentUser?.academic_year || '');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [github, setGithub] = useState(currentUser?.github_url || '');
  const [figma, setFigma] = useState(currentUser?.figma_url || '');

  // Add skill state
  const [newSkill, setNewSkill] = useState('');
  const [newPercent, setNewPercent] = useState(80);

  // Add project state
  const [projTitle, setProjTitle] = useState('');
  const [projRole, setProjRole] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projLink, setProjLink] = useState('');

  // Privacy form state
  const [priv, setPriv] = useState<PrivacySettings>(
    currentUser?.privacy_settings || {
      profile_visibility: 'Public to FCSIT',
      show_email: true,
      show_availability: true,
      notification_frequency: 'Instant',
      match_alerts: true,
      event_reminders: true,
    }
  );

  if (!currentUser) return null;

  const myApps = state.applications.filter((a) => a.applicant_id === currentUser.user_id);
  const myPosts = state.posts.filter((p) => p.author_id === currentUser.user_id);
  const savedEvents = state.events.filter((e) => state.bookmarkedEventIds.includes(e.event_id));

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfile({
      degree_major: major,
      academic_year: year,
      bio,
      github_url: github,
      figma_url: figma,
    });
    setEditOpen(false);
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.trim()) return;
    const level = newPercent >= 80 ? 'Advanced' : newPercent >= 55 ? 'Intermediate' : 'Beginner';
    addSkillRating({ name: newSkill.trim(), level, percent: newPercent });
    setNewSkill('');
    setNewPercent(80);
    setSkillOpen(false);
  };

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) return;
    addProject({
      title: projTitle.trim(),
      role: projRole.trim() || 'Developer',
      description: projDesc.trim(),
      link: projLink.trim() || 'https://github.com',
      tags: currentUser.skill_tags.slice(0, 3),
    });
    setProjTitle('');
    setProjRole('');
    setProjDesc('');
    setProjLink('');
    setProjOpen(false);
  };

  const handleSavePrivacy = (e: React.FormEvent) => {
    e.preventDefault();
    updatePrivacy(priv);
    setPrivacyOpen(false);
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Profile Header Card — matches Figma Profile */}
      <section className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="h-28 hero-gradient" />
        <div className="px-6 sm:px-8 pb-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-12 mb-4">
            <div className="flex items-end gap-4">
              <div className="w-24 h-24 rounded-3xl bg-[#1b1045] text-[#a3e635] font-display font-extrabold text-3xl flex items-center justify-center ring-4 ring-white shadow-lg">
                {currentUser.initials}
              </div>
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display font-extrabold text-2xl text-[#07051a]">
                    {currentUser.full_name}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-100 font-mono text-xs font-semibold text-slate-600">
                    {currentUser.matric_no}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-0.5">
                  Bachelor of Computer Science ({currentUser.degree_major}) ·{' '}
                  {currentUser.academic_year}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Real-Time Availability Toggle */}
              <button
                onClick={toggleAvailability}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition flex items-center gap-2 cursor-pointer ${
                  currentUser.availability_status === 'Open'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100'
                    : 'bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100'
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full ${
                    currentUser.availability_status === 'Open' ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                {currentUser.availability_status === 'Open' ? 'Open to Collaborate' : 'Busy Mode'}
              </button>

              <button
                onClick={() => {
                  setMajor(currentUser.degree_major);
                  setYear(currentUser.academic_year);
                  setBio(currentUser.bio);
                  setGithub(currentUser.github_url);
                  setFigma(currentUser.figma_url);
                  setEditOpen(true);
                }}
                className="px-4 py-2 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] text-white text-xs font-semibold transition cursor-pointer"
              >
                Edit profile
              </button>

              <button
                onClick={() => {
                  setPriv(currentUser.privacy_settings);
                  setPrivacyOpen(true);
                }}
                className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" /> Privacy Control
              </button>
            </div>
          </div>

          <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">{currentUser.bio}</p>

          <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500">
            <span className="font-mono text-slate-700">{currentUser.siswa_email}</span>
            {currentUser.github_url && (
              <a
                href={currentUser.github_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#6d28d9] font-semibold hover:underline"
              >
                <Github className="w-3.5 h-3.5" /> GitHub <ExternalLink className="w-3 h-3" />
              </a>
            )}
            {currentUser.figma_url && (
              <a
                href={currentUser.figma_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-[#6d28d9] font-semibold hover:underline"
              >
                <Figma className="w-3.5 h-3.5" /> Figma <ExternalLink className="w-3 h-3" />
              </a>
            )}
          </div>
        </div>
      </section>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Skills + Projects + Achievements */}
        <div className="lg:col-span-2 space-y-6">
          {/* Skills & Proficiency */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-[#07051a]">
                Skills &amp; Proficiency
              </h2>
              <button
                onClick={() => setSkillOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-[#6d28d9]/10 text-[#6d28d9] hover:bg-[#6d28d9]/20 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Skill
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {currentUser.skill_ratings.map((sr) => (
                <div
                  key={sr.name}
                  className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70"
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-semibold text-sm text-[#07051a]">{sr.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-[#6d28d9] font-semibold">
                        {sr.level} · {sr.percent}%
                      </span>
                      <button
                        onClick={() => removeSkillRating(sr.name)}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Remove skill"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#6d28d9] to-[#a855f7]"
                      style={{ width: `${sr.percent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Talent Showcase Projects */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display font-bold text-lg text-[#07051a]">Portfolio Projects</h2>
              <button
                onClick={() => setProjOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-[#6d28d9]/10 text-[#6d28d9] hover:bg-[#6d28d9]/20 text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Project
              </button>
            </div>
            {currentUser.projects.length === 0 ? (
              <p className="text-sm text-slate-500">No projects showcased yet.</p>
            ) : (
              <div className="space-y-3">
                {currentUser.projects.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl border border-slate-200 hover:border-[#6d28d9]/40 transition"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display font-bold text-sm text-[#07051a]">{p.title}</h3>
                        <p className="text-xs font-medium text-[#6d28d9]">{p.role}</p>
                      </div>
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-slate-600 hover:text-[#6d28d9] inline-flex items-center gap-1"
                      >
                        View <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">{p.description}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Achievements */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6">
            <h2 className="font-display font-bold text-lg text-[#07051a] mb-4 flex items-center gap-2">
              <Award className="w-5 h-5 text-[#6d28d9]" /> Achievements &amp; Certifications
            </h2>
            <div className="grid sm:grid-cols-3 gap-3">
              {currentUser.achievements.map((a, i) => (
                <div key={i} className="p-3.5 rounded-xl bg-[#edf4fc]/70 border border-slate-200">
                  <div className="font-mono text-[11px] font-bold text-[#6d28d9]">{a.year}</div>
                  <div className="font-display font-bold text-sm text-[#07051a] mt-0.5">
                    {a.title}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">{a.detail}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: My Board (Applications / My Posts / Saved Events) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 h-fit">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-[#07051a]">My Board</h2>
            <button
              onClick={() => setActiveView('grab-rakan')}
              className="text-xs font-semibold text-[#6d28d9] hover:underline cursor-pointer"
            >
              Discover Teams ↗
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl text-xs font-semibold mb-4">
            <button
              onClick={() => setBoardTab('apps')}
              className={`py-1.5 rounded-lg cursor-pointer ${
                boardTab === 'apps' ? 'bg-white text-[#07051a] shadow-xs' : 'text-slate-500'
              }`}
            >
              Apps ({myApps.length})
            </button>
            <button
              onClick={() => setBoardTab('posts')}
              className={`py-1.5 rounded-lg cursor-pointer ${
                boardTab === 'posts' ? 'bg-white text-[#07051a] shadow-xs' : 'text-slate-500'
              }`}
            >
              Posts ({myPosts.length})
            </button>
            <button
              onClick={() => setBoardTab('saved')}
              className={`py-1.5 rounded-lg cursor-pointer ${
                boardTab === 'saved' ? 'bg-white text-[#07051a] shadow-xs' : 'text-slate-500'
              }`}
            >
              Saved ({savedEvents.length})
            </button>
          </div>

          {boardTab === 'apps' && (
            <div className="space-y-3">
              {myApps.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">
                  No applications sent yet. Browse Grab Rakan!
                </p>
              ) : (
                myApps.map((app) => {
                  const post = state.posts.find((p) => p.post_id === app.post_id);
                  return (
                    <div key={app.application_id} className="p-3 rounded-xl border border-slate-200">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-xs text-[#07051a] truncate">
                          {post?.title || 'Grab Rakan Post'}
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
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{app.intro_note}</p>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {boardTab === 'posts' && (
            <div className="space-y-3">
              {myPosts.map((p) => (
                <button
                  key={p.post_id}
                  onClick={() => setActiveView('grab-rakan')}
                  className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-[#6d28d9] transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-xs text-[#07051a]">{p.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.post_status === 'Open'
                          ? 'bg-[#d1f39a] text-[#537c11]'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {p.post_status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {p.filled_slots}/{p.team_quota} filled · Manage applicants →
                  </div>
                </button>
              ))}
            </div>
          )}

          {boardTab === 'saved' && (
            <div className="space-y-3">
              {savedEvents.length === 0 ? (
                <p className="text-xs text-slate-500 text-center py-6">No saved events yet.</p>
              ) : (
                savedEvents.map((evt) => (
                  <button
                    key={evt.event_id}
                    onClick={() => openEventDetail(evt.event_id)}
                    className="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-[#6d28d9] transition flex items-center gap-3 cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4 text-[#6d28d9] shrink-0 fill-[#6d28d9]" />
                    <div className="min-w-0">
                      <div className="font-semibold text-xs text-[#07051a] truncate">
                        {evt.title}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {evt.display_day} {evt.display_month} · {evt.organiser_name}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editOpen && (
        <div className="fixed inset-0 z-50 bg-[#07051a]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg">Edit Student Profile</h3>
              <button onClick={() => setEditOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Degree Major</label>
                  <select
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option>Software Engineering</option>
                    <option>Artificial Intelligence</option>
                    <option>Data Science</option>
                    <option>Computer Systems &amp; Networking</option>
                    <option>Information Systems</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Academic Year</label>
                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  >
                    <option>Year 1</option>
                    <option>Year 2</option>
                    <option>Year 3</option>
                    <option>Year 4</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Short Bio</label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">GitHub URL</label>
                <input
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Figma URL</label>
                <input
                  value={figma}
                  onChange={(e) => setFigma(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6d28d9] text-white text-sm font-semibold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Skill Modal */}
      {skillOpen && (
        <div className="fixed inset-0 z-50 bg-[#07051a]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg">Add Self-Rated Skill</h3>
              <button onClick={() => setSkillOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleAddSkill} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Skill Name</label>
                <input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="e.g., Next.js, Docker, Flutter"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span>Self-Rated Proficiency</span>
                  <span className="font-mono text-[#6d28d9]">{newPercent}%</span>
                </div>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={newPercent}
                  onChange={(e) => setNewPercent(Number(e.target.value))}
                  className="w-full accent-[#6d28d9]"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSkillOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6d28d9] text-white text-sm font-semibold cursor-pointer"
                >
                  Add Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Project Modal */}
      {projOpen && (
        <div className="fixed inset-0 z-50 bg-[#07051a]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-bold text-lg">Add Portfolio Project</h3>
              <button onClick={() => setProjOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleAddProject} className="space-y-3">
              <input
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                placeholder="Project title"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                required
              />
              <input
                value={projRole}
                onChange={(e) => setProjRole(e.target.value)}
                placeholder="Your role (e.g., Frontend Lead)"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <textarea
                rows={3}
                value={projDesc}
                onChange={(e) => setProjDesc(e.target.value)}
                placeholder="Short description of what you built..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                value={projLink}
                onChange={(e) => setProjLink(e.target.value)}
                placeholder="GitHub / Figma URL"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProjOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6d28d9] text-white text-sm font-semibold cursor-pointer"
                >
                  Publish Project
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Privacy & Notification Preferences Modal */}
      {privacyOpen && (
        <div className="fixed inset-0 z-50 bg-[#07051a]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Settings2 className="w-5 h-5 text-[#6d28d9]" />
                <h3 className="font-display font-bold text-lg">Privacy &amp; Notifications</h3>
              </div>
              <button onClick={() => setPrivacyOpen(false)} className="cursor-pointer">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            <form onSubmit={handleSavePrivacy} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Profile Visibility
                </label>
                <select
                  value={priv.profile_visibility}
                  onChange={(e) =>
                    setPriv({ ...priv, profile_visibility: e.target.value as ProfileVisibility })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Public to FCSIT">Public to FCSIT (Students &amp; Lecturers)</option>
                  <option value="Students Only">FCSIT Students Only</option>
                  <option value="Private">Private (Hidden from Directory)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Notification Frequency
                </label>
                <select
                  value={priv.notification_frequency}
                  onChange={(e) =>
                    setPriv({
                      ...priv,
                      notification_frequency: e.target.value as NotificationFrequency,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                >
                  <option value="Instant">Instant Alerts</option>
                  <option value="Daily Digest">Daily Digest</option>
                  <option value="Muted">Muted</option>
                </select>
              </div>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 cursor-pointer">
                <span className="text-xs font-medium text-slate-700">
                  Show @siswa.um.edu.my email on public profile
                </span>
                <input
                  type="checkbox"
                  checked={priv.show_email}
                  onChange={(e) => setPriv({ ...priv, show_email: e.target.checked })}
                  className="accent-[#6d28d9] w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50 cursor-pointer">
                <span className="text-xs font-medium text-slate-700">
                  Receive Grab Rakan skill-match alerts
                </span>
                <input
                  type="checkbox"
                  checked={priv.match_alerts}
                  onChange={(e) => setPriv({ ...priv, match_alerts: e.target.checked })}
                  className="accent-[#6d28d9] w-4 h-4"
                />
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPrivacyOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#6d28d9] text-white text-sm font-semibold cursor-pointer"
                >
                  Save Preferences
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
};
