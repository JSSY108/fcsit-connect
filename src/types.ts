// Aligned with Soo Kang Shi's ERD Entities (D1 - D6)

export type UserRole = 'Student' | 'Lecturer' | 'Club Organiser' | 'System Admin';
export type AvailabilityStatus = 'Open' | 'Busy';
export type EventScope = 'Intra-Faculty' | 'Inter-Faculty' | 'External';
export type EventCategory = 'Competition' | 'Workshop' | 'Talk' | 'Activity';
export type ApprovalStatus = 'Approved' | 'Pending' | 'Rejected';
export type PostCategory = 'Course Project' | 'Competition' | 'Peer Learning';
export type PostStatus = 'Open' | 'Filled';
export type ApplicationStatus = 'Pending' | 'Accepted' | 'Rejected';
export type NotificationFrequency = 'Instant' | 'Daily Digest' | 'Muted';
export type ProfileVisibility = 'Public to FCSIT' | 'Students Only' | 'Private';

export interface SkillRating {
  name: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  percent: number;
}

export interface PortfolioProject {
  id: string;
  title: string;
  role: string;
  description: string;
  link: string;
  tags: string[];
}

export interface PrivacySettings {
  profile_visibility: ProfileVisibility;
  show_email: boolean;
  show_availability: boolean;
  notification_frequency: NotificationFrequency;
  match_alerts: boolean;
  event_reminders: boolean;
}

// D1: Student_Profiles / Users
export interface UserProfile {
  user_id: string;
  matric_no: string;
  siswa_email: string;
  full_name: string;
  initials: string;
  role: UserRole;
  degree_major: string;
  academic_year: string;
  bio: string;
  skill_tags: string[];
  skill_ratings: SkillRating[];
  availability_status: AvailabilityStatus;
  github_url: string;
  figma_url: string;
  interests: string[];
  projects: PortfolioProject[];
  achievements: { title: string; year: string; detail: string }[];
  privacy_settings: PrivacySettings;
  account_status: 'Active' | 'Suspended';
  // Club Organiser specific fields
  club_name?: string;
  club_tagline?: string;
  club_description?: string;
  club_verified?: ApprovalStatus;
}

// D2: Events_Store
export interface EventItem {
  event_id: string;
  organiser_id: string;
  organiser_name: string;
  title: string;
  tagline: string;
  description: string;
  event_scope: EventScope;
  category: EventCategory;
  date: string; // YYYY-MM-DD
  display_day: string;
  display_month: string;
  time: string;
  venue: string;
  eligibility: string;
  registration_url: string;
  poster_theme: 'hackathon' | 'workshop' | 'talk' | 'activity';
  skill_tags: string[];
  approval_status: ApprovalStatus;
  views_count: number;
  bookmarks_count: number;
  reminders_count: number;
  reg_clicks_count: number;
}

// D3: GrabRakan_Posts
export interface GrabRakanPost {
  post_id: string;
  author_id: string;
  author_name: string;
  title: string;
  category: PostCategory;
  course_code?: string;
  event_id?: string;
  role_needed: string;
  description: string;
  required_skills: string[];
  team_quota: number;
  filled_slots: number;
  deadline: string;
  post_status: PostStatus;
  schedule_info?: string;
  created_at: string;
}

// D4: Applications_Store
export interface ApplicationItem {
  application_id: string;
  post_id: string;
  applicant_id: string;
  applicant_name: string;
  type: 'application' | 'invite';
  intro_note: string;
  application_status: ApplicationStatus;
  created_at: string;
}

// D5: Notifications_Store
export interface NotificationItem {
  notification_id: string;
  user_id: string;
  category: 'application' | 'match' | 'event' | 'system';
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
  target_view?: AppView;
}

// D6: Reports_Store
export interface AbuseReport {
  report_id: string;
  reporter_id: string;
  reporter_name: string;
  target_type: 'event' | 'post' | 'user';
  target_id: string;
  target_title: string;
  reason: string;
  details: string;
  report_status: 'Pending' | 'Dismissed' | 'Removed' | 'Suspended';
  created_at: string;
}

export type AppView =
  | 'auth'
  | 'home'
  | 'events'
  | 'event-detail'
  | 'grab-rakan'
  | 'directory'
  | 'profile'
  | 'club-dashboard'
  | 'club-profile'
  | 'admin-approvals'
  | 'admin-moderation'
  | 'admin-users';

export interface AppState {
  currentUserId: string | null;
  users: UserProfile[];
  events: EventItem[];
  posts: GrabRakanPost[];
  applications: ApplicationItem[];
  notifications: NotificationItem[];
  reports: AbuseReport[];
  bookmarkedEventIds: string[];
  eventReminders: Record<string, '24h' | '48h'>;
}
