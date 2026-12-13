import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  AbuseReport,
  AppState,
  AppView,
  ApprovalStatus,
  AvailabilityStatus,
  EventItem,
  GrabRakanPost,
  NotificationItem,
  PortfolioProject,
  PrivacySettings,
  SkillRating,
  UserProfile,
} from '../types';
import { INITIAL_STATE } from '../data/mockData';

const STORAGE_KEY = 'fcsit_connect_state_v1';

export interface CrossLinkDraft {
  event_id: string;
  title: string;
  deadline: string;
  required_skills: string[];
}

interface AppContextValue {
  state: AppState;
  currentUser: UserProfile | null;
  activeView: AppView;
  setActiveView: (v: AppView) => void;
  selectedEventId: string | null;
  openEventDetail: (eventId: string) => void;
  crossLinkDraft: CrossLinkDraft | null;
  openGrabRakanFromEvent: (event: EventItem) => void;
  clearCrossLinkDraft: () => void;
  toast: string | null;
  showToast: (msg: string) => void;

  // Auth & Demo Switcher
  switchDemoRole: (role: 'Student' | 'Club Organiser' | 'System Admin') => void;
  loginAsUser: (userId: string) => void;
  registerStudent: (email: string, fullName: string, major: string, year: string) => void;
  logout: () => void;
  resetDemoData: () => void;

  // Profile & Privacy
  toggleAvailability: () => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  addSkillRating: (skill: SkillRating) => void;
  removeSkillRating: (name: string) => void;
  addProject: (proj: Omit<PortfolioProject, 'id'>) => void;
  updatePrivacy: (privacy: PrivacySettings) => void;
  updateClubProfile: (tagline: string, description: string) => void;

  // Events
  toggleBookmarkEvent: (eventId: string) => void;
  toggleEventReminder: (eventId: string, timing: '24h' | '48h' | null) => void;
  trackEventRegClick: (eventId: string) => void;
  submitClubEvent: (draft: Omit<EventItem, 'event_id' | 'organiser_id' | 'organiser_name' | 'approval_status' | 'views_count' | 'bookmarks_count' | 'reminders_count' | 'reg_clicks_count'>) => void;
  deleteClubEvent: (eventId: string) => void;

  // Grab Rakan
  createGrabRakanPost: (draft: Omit<GrabRakanPost, 'post_id' | 'author_id' | 'author_name' | 'filled_slots' | 'post_status' | 'created_at'>) => void;
  applyToPost: (postId: string, introNote: string) => void;
  sendDirectInvite: (postId: string, targetUser: UserProfile, note: string) => void;
  reviewApplication: (applicationId: string, decision: 'Accepted' | 'Rejected') => void;

  // Notifications & Reports
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  submitReport: (target_type: 'event' | 'post' | 'user', target_id: string, target_title: string, reason: string, details: string) => void;

  // System Admin
  reviewClubVerification: (userId: string, decision: ApprovalStatus) => void;
  reviewEventApproval: (eventId: string, decision: ApprovalStatus) => void;
  moderateReport: (reportId: string, action: 'Dismissed' | 'Removed' | 'Suspended') => void;
  toggleSuspendUser: (userId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function computeMatchScore(userSkills: string[], requiredSkills: string[]): { percent: number; matched: string[] } {
  if (!requiredSkills.length) return { percent: 80, matched: [] };
  const lowerUser = userSkills.map((s) => s.toLowerCase());
  const matched = requiredSkills.filter((req) =>
    lowerUser.some((u) => u.includes(req.toLowerCase()) || req.toLowerCase().includes(u))
  );
  const ratio = matched.length / requiredSkills.length;
  const percent = Math.min(99, Math.round(52 + ratio * 45));
  return { percent, matched };
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as AppState;
    } catch {
      // ignore storage errors
    }
    return INITIAL_STATE;
  });

  const [activeView, setActiveView] = useState<AppView>('home');
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [crossLinkDraft, setCrossLinkDraft] = useState<CrossLinkDraft | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }, [state]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const currentUser = state.users.find((u) => u.user_id === state.currentUserId) ?? null;

  const pushNotification = (
    prev: AppState,
    notif: Omit<NotificationItem, 'notification_id' | 'is_read' | 'created_at'>
  ): NotificationItem[] => {
    const item: NotificationItem = {
      ...notif,
      notification_id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      is_read: false,
      created_at: 'Just now',
    };
    return [item, ...prev.notifications];
  };

  const switchDemoRole = (role: 'Student' | 'Club Organiser' | 'System Admin') => {
    if (role === 'Student') {
      setState((prev) => ({ ...prev, currentUserId: 'usr-aiman' }));
      setActiveView('home');
      showToast('Switched demo view to Student (Aiman Hakim)');
    } else if (role === 'Club Organiser') {
      setState((prev) => ({ ...prev, currentUserId: 'usr-pekom' }));
      setActiveView('club-dashboard');
      showToast('Switched demo view to Club Organiser (PEKOM UM)');
    } else {
      setState((prev) => ({ ...prev, currentUserId: 'usr-admin' }));
      setActiveView('admin-approvals');
      showToast('Switched demo view to System Admin (FCSIT Admin)');
    }
  };

  const loginAsUser = (userId: string) => {
    const user = state.users.find((u) => u.user_id === userId);
    if (!user) return;
    if (user.account_status === 'Suspended') {
      showToast('This account is currently suspended by System Admin.');
      return;
    }
    setState((prev) => ({ ...prev, currentUserId: userId }));
    if (user.role === 'Club Organiser') setActiveView('club-dashboard');
    else if (user.role === 'System Admin') setActiveView('admin-approvals');
    else setActiveView('home');
    showToast(`Signed in as ${user.full_name}`);
  };

  const registerStudent = (email: string, fullName: string, major: string, year: string) => {
    const existing = state.users.find((u) => u.siswa_email.toLowerCase() === email.toLowerCase());
    if (existing) {
      loginAsUser(existing.user_id);
      return;
    }
    const matric = email.split('@')[0].toUpperCase();
    const parts = fullName.trim().split(/\s+/);
    const initials = parts.map((p) => p[0]).join('').slice(0, 2).toUpperCase() || 'UM';
    const newUser: UserProfile = {
      user_id: `usr-${Date.now()}`,
      matric_no: matric,
      siswa_email: email,
      full_name: fullName.trim() || 'FCSIT Student',
      initials,
      role: 'Student',
      degree_major: major,
      academic_year: year,
      bio: `FCSIT ${major} student (${year}) exploring hackathons, projects, and peer study groups on FCSIT Connect.`,
      skill_tags: ['Python', 'React', 'UI/UX'],
      skill_ratings: [
        { name: 'Python', level: 'Intermediate', percent: 75 },
        { name: 'React', level: 'Intermediate', percent: 70 },
      ],
      availability_status: 'Open',
      github_url: '',
      figma_url: '',
      interests: ['Hackathons', 'Course Projects'],
      projects: [],
      achievements: [],
      privacy_settings: {
        profile_visibility: 'Public to FCSIT',
        show_email: true,
        show_availability: true,
        notification_frequency: 'Instant',
        match_alerts: true,
        event_reminders: true,
      },
      account_status: 'Active',
    };
    setState((prev) => ({
      ...prev,
      currentUserId: newUser.user_id,
      users: [newUser, ...prev.users],
      notifications: pushNotification(prev, {
        user_id: newUser.user_id,
        category: 'system',
        title: 'Welcome to FCSIT Connect!',
        message: 'Your @siswa.um.edu.my account is verified via 6-digit OTP. Complete your skills to unlock Grab Rakan matching.',
        target_view: 'profile',
      }),
    }));
    setActiveView('home');
    showToast(`Welcome, ${newUser.full_name}! Account verified.`);
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    setActiveView('auth');
    showToast('Signed out of FCSIT Connect');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
    setActiveView('home');
    showToast('Demo data reset to initial state');
  };

  const openEventDetail = (eventId: string) => {
    setSelectedEventId(eventId);
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.event_id === eventId ? { ...e, views_count: e.views_count + 1 } : e
      ),
    }));
    setActiveView('event-detail');
  };

  const openGrabRakanFromEvent = (event: EventItem) => {
    setCrossLinkDraft({
      event_id: event.event_id,
      title: `${event.title} — Looking for Teammates`,
      deadline: event.date,
      required_skills: event.skill_tags.slice(0, 4),
    });
    setActiveView('grab-rakan');
    showToast(`Pre-filled Grab Rakan form for ${event.title}`);
  };

  const clearCrossLinkDraft = () => setCrossLinkDraft(null);

  const toggleAvailability = () => {
    if (!currentUser) return;
    const next: AvailabilityStatus = currentUser.availability_status === 'Open' ? 'Busy' : 'Open';
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === currentUser.user_id ? { ...u, availability_status: next } : u
      ),
    }));
    showToast(`Availability updated to ${next === 'Open' ? 'Open to Collaborate' : 'Busy'}`);
  };

  const updateProfile = (updates: Partial<UserProfile>) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === currentUser.user_id ? { ...u, ...updates } : u
      ),
    }));
    showToast('Profile saved');
  };

  const addSkillRating = (skill: SkillRating) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.user_id !== currentUser.user_id) return u;
        const exists = u.skill_ratings.some((s) => s.name.toLowerCase() === skill.name.toLowerCase());
        const nextRatings = exists
          ? u.skill_ratings.map((s) => (s.name.toLowerCase() === skill.name.toLowerCase() ? skill : s))
          : [...u.skill_ratings, skill];
        const nextTags = Array.from(new Set([...u.skill_tags, skill.name]));
        return { ...u, skill_ratings: nextRatings, skill_tags: nextTags };
      }),
    }));
    showToast(`Added skill: ${skill.name}`);
  };

  const removeSkillRating = (name: string) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === currentUser.user_id
          ? {
              ...u,
              skill_ratings: u.skill_ratings.filter((s) => s.name !== name),
              skill_tags: u.skill_tags.filter((t) => t !== name),
            }
          : u
      ),
    }));
  };

  const addProject = (proj: Omit<PortfolioProject, 'id'>) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === currentUser.user_id
          ? { ...u, projects: [{ ...proj, id: `proj-${Date.now()}` }, ...u.projects] }
          : u
      ),
    }));
    showToast(`Added project "${proj.title}" to portfolio`);
  };

  const updatePrivacy = (privacy: PrivacySettings) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === currentUser.user_id ? { ...u, privacy_settings: privacy } : u
      ),
    }));
    showToast('Privacy & notification preferences updated');
  };

  const updateClubProfile = (tagline: string, description: string) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === currentUser.user_id
          ? { ...u, club_tagline: tagline, club_description: description, bio: description }
          : u
      ),
    }));
    showToast('Club profile updated');
  };

  const toggleBookmarkEvent = (eventId: string) => {
    const evt = state.events.find((e) => e.event_id === eventId);
    if (!evt) return;
    const isSaved = state.bookmarkedEventIds.includes(eventId);
    setState((prev) => ({
      ...prev,
      bookmarkedEventIds: isSaved
        ? prev.bookmarkedEventIds.filter((id) => id !== eventId)
        : [...prev.bookmarkedEventIds, eventId],
      events: prev.events.map((e) =>
        e.event_id === eventId
          ? { ...e, bookmarks_count: Math.max(0, e.bookmarks_count + (isSaved ? -1 : 1)) }
          : e
      ),
      notifications:
        !isSaved && currentUser
          ? pushNotification(prev, {
              user_id: currentUser.user_id,
              category: 'event',
              title: 'Event Bookmarked',
              message: `"${evt.title}" was saved to your event bookmarks.`,
              target_view: 'events',
            })
          : prev.notifications,
    }));
    showToast(isSaved ? `Removed "${evt.title}" from bookmarks` : `Bookmarked "${evt.title}"`);
  };

  const toggleEventReminder = (eventId: string, timing: '24h' | '48h' | null) => {
    const evt = state.events.find((e) => e.event_id === eventId);
    if (!evt) return;
    const hadReminder = Boolean(state.eventReminders[eventId]);
    setState((prev) => {
      const nextReminders = { ...prev.eventReminders };
      if (timing === null) {
        delete nextReminders[eventId];
      } else {
        nextReminders[eventId] = timing;
      }
      const delta = timing && !hadReminder ? 1 : !timing && hadReminder ? -1 : 0;
      return {
        ...prev,
        eventReminders: nextReminders,
        events: prev.events.map((e) =>
          e.event_id === eventId
            ? { ...e, reminders_count: Math.max(0, e.reminders_count + delta) }
            : e
        ),
        notifications:
          timing && currentUser
            ? pushNotification(prev, {
                user_id: currentUser.user_id,
                category: 'event',
                title: `Deadline Reminder Set (${timing})`,
                message: `We'll alert you ${timing} before "${evt.title}" (${evt.display_day} ${evt.display_month}).`,
                target_view: 'events',
              })
            : prev.notifications,
      };
    });
    showToast(timing ? `Reminder set (${timing} before event)` : 'Reminder removed');
  };

  const trackEventRegClick = (eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.event_id === eventId ? { ...e, reg_clicks_count: e.reg_clicks_count + 1 } : e
      ),
    }));
  };

  const submitClubEvent: AppContextValue['submitClubEvent'] = (draft) => {
    if (!currentUser) return;
    const newEvent: EventItem = {
      ...draft,
      event_id: `evt-${Date.now()}`,
      organiser_id: currentUser.user_id,
      organiser_name: currentUser.club_name || currentUser.full_name,
      approval_status: 'Pending',
      views_count: 0,
      bookmarks_count: 0,
      reminders_count: 0,
      reg_clicks_count: 0,
    };
    setState((prev) => ({
      ...prev,
      events: [newEvent, ...prev.events],
      notifications: pushNotification(prev, {
        user_id: 'usr-admin',
        category: 'system',
        title: 'New Event Pending Approval',
        message: `${newEvent.organiser_name} submitted "${newEvent.title}" for System Admin review.`,
        target_view: 'admin-approvals',
      }),
    }));
    showToast(`Submitted "${newEvent.title}" — Pending Admin Approval`);
  };

  const deleteClubEvent = (eventId: string) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.filter((e) => e.event_id !== eventId),
    }));
    showToast('Event draft deleted');
  };

  const createGrabRakanPost: AppContextValue['createGrabRakanPost'] = (draft) => {
    if (!currentUser) return;
    const newPost: GrabRakanPost = {
      ...draft,
      post_id: `post-${Date.now()}`,
      author_id: currentUser.user_id,
      author_name: currentUser.full_name,
      filled_slots: 1,
      post_status: draft.team_quota <= 1 ? 'Filled' : 'Open',
      created_at: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      posts: [newPost, ...prev.posts],
      notifications: pushNotification(prev, {
        user_id: currentUser.user_id,
        category: 'match',
        title: 'Grab Rakan Post Published',
        message: `"${newPost.title}" is now live! Matching FCSIT students have been notified.`,
        target_view: 'grab-rakan',
      }),
    }));
    showToast(`Published "${newPost.title}" to Grab Rakan!`);
  };

  const applyToPost = (postId: string, introNote: string) => {
    if (!currentUser) return;
    const post = state.posts.find((p) => p.post_id === postId);
    if (!post) return;
    const already = state.applications.some(
      (a) => a.post_id === postId && a.applicant_id === currentUser.user_id
    );
    if (already) {
      showToast('You have already applied to this post.');
      return;
    }
    const newApp = {
      application_id: `app-${Date.now()}`,
      post_id: postId,
      applicant_id: currentUser.user_id,
      applicant_name: currentUser.full_name,
      type: 'application' as const,
      intro_note: introNote.trim() || 'Hi! I would love to join your team.',
      application_status: 'Pending' as const,
      created_at: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      applications: [newApp, ...prev.applications],
      notifications: pushNotification(prev, {
        user_id: currentUser.user_id,
        category: 'application',
        title: 'Application Sent',
        message: `Your request to join "${post.title}" has been sent to ${post.author_name}.`,
        target_view: 'grab-rakan',
      }),
    }));
    showToast(`Applied to "${post.title}"!`);
  };

  const sendDirectInvite = (postId: string, targetUser: UserProfile, note: string) => {
    if (!currentUser) return;
    const post = state.posts.find((p) => p.post_id === postId);
    if (!post) return;
    const newInvite = {
      application_id: `inv-${Date.now()}`,
      post_id: postId,
      applicant_id: targetUser.user_id,
      applicant_name: targetUser.full_name,
      type: 'invite' as const,
      intro_note: note.trim() || `Direct invite from ${currentUser.full_name} to join ${post.title}.`,
      application_status: 'Pending' as const,
      created_at: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      applications: [newInvite, ...prev.applications],
      notifications: pushNotification(prev, {
        user_id: currentUser.user_id,
        category: 'match',
        title: 'Direct Invite Sent',
        message: `Invited ${targetUser.full_name} to join "${post.title}".`,
        target_view: 'grab-rakan',
      }),
    }));
    showToast(`Direct invitation sent to ${targetUser.full_name}!`);
  };

  const reviewApplication = (applicationId: string, decision: 'Accepted' | 'Rejected') => {
    const app = state.applications.find((a) => a.application_id === applicationId);
    if (!app || app.application_status !== 'Pending') return;
    const post = state.posts.find((p) => p.post_id === app.post_id);
    if (!post) return;

    const nextFilled = decision === 'Accepted' ? Math.min(post.team_quota, post.filled_slots + 1) : post.filled_slots;
    const becameFilled = decision === 'Accepted' && nextFilled >= post.team_quota;

    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.application_id === applicationId ? { ...a, application_status: decision } : a
      ),
      posts: prev.posts.map((p) =>
        p.post_id === post.post_id
          ? {
              ...p,
              filled_slots: nextFilled,
              post_status: nextFilled >= p.team_quota ? 'Filled' : 'Open',
            }
          : p
      ),
      notifications: pushNotification(prev, {
        user_id: currentUser?.user_id || post.author_id,
        category: 'application',
        title:
          decision === 'Accepted'
            ? becameFilled
              ? 'Applicant Accepted — Post Auto-Closed!'
              : 'Applicant Accepted'
            : 'Applicant Rejected',
        message:
          decision === 'Accepted'
            ? `${app.applicant_name} joined "${post.title}".${
                becameFilled ? ' Team capacity reached — status automatically changed to Filled / Closed.' : ''
              }`
            : `Declined ${app.applicant_name}'s request for "${post.title}".`,
        target_view: 'grab-rakan',
      }),
    }));
    showToast(
      becameFilled
        ? `Accepted ${app.applicant_name}! Quota full — post auto-closed to Filled.`
        : `${decision} ${app.applicant_name}'s application.`
    );
  };

  const markNotificationRead = (notifId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.notification_id === notifId ? { ...n, is_read: true } : n
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, is_read: true })),
    }));
  };

  const submitReport: AppContextValue['submitReport'] = (
    target_type,
    target_id,
    target_title,
    reason,
    details
  ) => {
    if (!currentUser) return;
    const report: AbuseReport = {
      report_id: `rep-${Date.now()}`,
      reporter_id: currentUser.user_id,
      reporter_name: currentUser.full_name,
      target_type,
      target_id,
      target_title,
      reason,
      details,
      report_status: 'Pending',
      created_at: 'Just now',
    };
    setState((prev) => ({
      ...prev,
      reports: [report, ...prev.reports],
      notifications: pushNotification(prev, {
        user_id: currentUser.user_id,
        category: 'system',
        title: 'Report Submitted',
        message: `Your report on "${target_title}" has been queued for FCSIT System Admin moderation.`,
      }),
    }));
    showToast('Report submitted to System Admin queue');
  };

  const reviewClubVerification = (userId: string, decision: ApprovalStatus) => {
    const club = state.users.find((u) => u.user_id === userId);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === userId
          ? {
              ...u,
              club_verified: decision,
              academic_year: decision === 'Approved' ? 'Verified Club' : 'Verification Rejected',
            }
          : u
      ),
    }));
    showToast(`${club?.full_name || 'Organiser'} verification ${decision.toLowerCase()}`);
  };

  const reviewEventApproval = (eventId: string, decision: ApprovalStatus) => {
    const evt = state.events.find((e) => e.event_id === eventId);
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) =>
        e.event_id === eventId ? { ...e, approval_status: decision } : e
      ),
      notifications:
        decision === 'Approved' && evt
          ? pushNotification(prev, {
              user_id: 'usr-aiman',
              category: 'event',
              title: 'New Approved Event Live',
              message: `"${evt.title}" by ${evt.organiser_name} is now live on the Event Discovery Hub!`,
              target_view: 'events',
            })
          : prev.notifications,
    }));
    showToast(
      decision === 'Approved'
        ? `Approved "${evt?.title}" — now visible on Student Event Hub!`
        : `Rejected "${evt?.title}"`
    );
  };

  const moderateReport = (reportId: string, action: 'Dismissed' | 'Removed' | 'Suspended') => {
    const rep = state.reports.find((r) => r.report_id === reportId);
    if (!rep) return;
    setState((prev) => {
      let nextEvents = prev.events;
      let nextPosts = prev.posts;
      let nextUsers = prev.users;

      if (action === 'Removed') {
        if (rep.target_type === 'event') {
          nextEvents = prev.events.filter((e) => e.event_id !== rep.target_id);
        } else if (rep.target_type === 'post') {
          nextPosts = prev.posts.filter((p) => p.post_id !== rep.target_id);
        }
      } else if (action === 'Suspended') {
        let targetUserId = rep.target_id;
        if (rep.target_type === 'post') {
          const p = prev.posts.find((x) => x.post_id === rep.target_id);
          if (p) targetUserId = p.author_id;
        } else if (rep.target_type === 'event') {
          const e = prev.events.find((x) => x.event_id === rep.target_id);
          if (e) targetUserId = e.organiser_id;
        }
        nextUsers = prev.users.map((u) =>
          u.user_id === targetUserId ? { ...u, account_status: 'Suspended' } : u
        );
      }

      return {
        ...prev,
        events: nextEvents,
        posts: nextPosts,
        users: nextUsers,
        reports: prev.reports.map((r) =>
          r.report_id === reportId ? { ...r, report_status: action } : r
        ),
      };
    });
    showToast(`Report resolved: ${action}`);
  };

  const toggleSuspendUser = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.user_id === userId
          ? { ...u, account_status: u.account_status === 'Active' ? 'Suspended' : 'Active' }
          : u
      ),
    }));
    showToast('Updated account status');
  };

  return (
    <AppContext.Provider
      value={{
        state,
        currentUser,
        activeView,
        setActiveView,
        selectedEventId,
        openEventDetail,
        crossLinkDraft,
        openGrabRakanFromEvent,
        clearCrossLinkDraft,
        toast,
        showToast,
        switchDemoRole,
        loginAsUser,
        registerStudent,
        logout,
        resetDemoData,
        toggleAvailability,
        updateProfile,
        addSkillRating,
        removeSkillRating,
        addProject,
        updatePrivacy,
        updateClubProfile,
        toggleBookmarkEvent,
        toggleEventReminder,
        trackEventRegClick,
        submitClubEvent,
        deleteClubEvent,
        createGrabRakanPost,
        applyToPost,
        sendDirectInvite,
        reviewApplication,
        markNotificationRead,
        markAllNotificationsRead,
        submitReport,
        reviewClubVerification,
        reviewEventApproval,
        moderateReport,
        toggleSuspendUser,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
