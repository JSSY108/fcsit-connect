import React, { useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  Shield,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const AdminView: React.FC<{ tab: 'approvals' | 'moderation' | 'users' }> = ({ tab }) => {
  const {
    state,
    reviewClubVerification,
    reviewEventApproval,
    moderateReport,
    toggleSuspendUser,
  } = useApp();

  const pendingEvents = state.events.filter((e) => e.approval_status === 'Pending');
  const pendingClubs = state.users.filter(
    (u) => u.role === 'Club Organiser' && u.club_verified === 'Pending'
  );
  const [selectedEventId, setSelectedEventId] = useState<string>(
    pendingEvents[0]?.event_id || ''
  );

  const selectedEvent =
    pendingEvents.find((e) => e.event_id === selectedEventId) || pendingEvents[0] || null;

  if (tab === 'approvals') {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        <div>
          <div className="font-mono text-xs font-bold text-[#6d28d9] uppercase tracking-wider">
            SYSTEM ADMIN · MODULE 5
          </div>
          <h1 className="font-display font-extrabold text-3xl text-[#07051a] mt-1">
            Pending Approvals
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Verify student society accounts and review event posts before they appear in the Student
            Event Discovery Hub.
          </p>
        </div>

        {/* Pending Club Organiser Verification Queue */}
        <section className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-lg text-[#07051a] flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#6d28d9]" /> Pending Club Organiser Verifications (
              {pendingClubs.length})
            </h2>
          </div>

          {pendingClubs.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-50 text-center text-sm text-slate-500">
              All club organiser verification requests have been processed.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {pendingClubs.map((club) => (
                <div
                  key={club.user_id}
                  className="p-5 rounded-2xl border border-amber-200 bg-amber-50/40 flex flex-col justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-base text-[#07051a]">
                        {club.club_name || club.full_name}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                        Verification Requested
                      </span>
                    </div>
                    <p className="text-xs font-mono text-slate-500 mt-0.5">{club.siswa_email}</p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                      {club.club_description || club.bio}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => reviewClubVerification(club.user_id, 'Approved')}
                      className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" /> Approve Organiser
                    </button>
                    <button
                      onClick={() => reviewClubVerification(club.user_id, 'Rejected')}
                      className="px-4 py-2 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold cursor-pointer"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Pending Event Approval Queue — matches Figma Module 5 · Pending Approvals */}
        <section className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-6 space-y-3">
            <h2 className="font-display font-bold text-lg text-[#07051a] flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#6d28d9]" /> Event Posts Queue (
              {pendingEvents.length})
            </h2>

            {pendingEvents.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 text-center text-sm text-slate-500">
                No pending event submissions. Submit a new event from the Club Organiser portal to
                test!
              </div>
            ) : (
              pendingEvents.map((evt) => (
                <button
                  key={evt.event_id}
                  onClick={() => setSelectedEventId(evt.event_id)}
                  className={`w-full text-left p-4 rounded-2xl border transition cursor-pointer ${
                    selectedEvent?.event_id === evt.event_id
                      ? 'border-[#6d28d9] bg-[#6d28d9]/5'
                      : 'border-slate-200 hover:border-[#6d28d9]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-sm text-[#07051a]">{evt.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                      Pending
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {evt.organiser_name} · {evt.category} · {evt.event_scope}
                  </p>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/80 p-6">
            {selectedEvent ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono uppercase text-[#6d28d9] font-bold">
                      Event Post Review
                    </div>
                    <h3 className="font-display font-extrabold text-2xl text-[#07051a] mt-1">
                      {selectedEvent.title}
                    </h3>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                    Pending Approval
                  </span>
                </div>

                <div className="grid sm:grid-cols-3 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50">
                    <div className="text-slate-400 font-mono uppercase text-[10px]">Organiser</div>
                    <div className="font-bold text-[#07051a] mt-0.5">
                      {selectedEvent.organiser_name}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <div className="text-slate-400 font-mono uppercase text-[10px]">Schedule</div>
                    <div className="font-bold text-[#07051a] mt-0.5">
                      {selectedEvent.display_day} {selectedEvent.display_month} ·{' '}
                      {selectedEvent.time}
                    </div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50">
                    <div className="text-slate-400 font-mono uppercase text-[10px]">Venue</div>
                    <div className="font-bold text-[#07051a] mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#6d28d9]" /> {selectedEvent.venue}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-xs font-semibold text-slate-700 mb-1">Event Summary</div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {selectedEvent.description}
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#edf4fc] text-xs text-slate-700">
                  Approval immediately publishes this event to the{' '}
                  <strong>Student Event Discovery Hub</strong> and notifies students.
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => reviewEventApproval(selectedEvent.event_id, 'Approved')}
                    className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve Event
                  </button>
                  <button
                    onClick={() => reviewEventApproval(selectedEvent.event_id, 'Rejected')}
                    className="px-6 py-3 rounded-xl bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" /> Reject Event
                  </button>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400 py-12">
                Select a pending event post to review.
              </div>
            )}
          </div>
        </section>
      </main>
    );
  }

  if (tab === 'moderation') {
    return (
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div>
          <div className="font-mono text-xs font-bold text-[#6d28d9] uppercase tracking-wider">
            SYSTEM ADMIN · PROCESS 5.0
          </div>
          <h1 className="font-display font-extrabold text-3xl text-[#07051a] mt-1">
            Flagged Content &amp; Abuse Moderation
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Review reports submitted by students on events, Grab Rakan posts, or user profiles.
          </p>
        </div>

        <div className="space-y-4">
          {state.reports.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              No abuse reports in the queue.
            </div>
          ) : (
            state.reports.map((rep) => (
              <div
                key={rep.report_id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 text-[11px] font-bold inline-flex items-center gap-1 uppercase">
                      <AlertTriangle className="w-3 h-3" /> {rep.target_type}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        rep.report_status === 'Pending'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {rep.report_status}
                    </span>
                    <span className="text-xs text-slate-400">{rep.created_at}</span>
                  </div>

                  <h3 className="font-display font-bold text-base text-[#07051a]">
                    {rep.target_title}
                  </h3>
                  <p className="text-xs text-slate-600">
                    <strong>Reason:</strong> {rep.reason} — {rep.details}
                  </p>
                  <p className="text-[11px] text-slate-400">Reported by {rep.reporter_name}</p>
                </div>

                {rep.report_status === 'Pending' && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => moderateReport(rep.report_id, 'Dismissed')}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      Dismiss Report
                    </button>
                    {rep.target_type !== 'user' && (
                      <button
                        onClick={() => moderateReport(rep.report_id, 'Removed')}
                        className="px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove {rep.target_type}
                      </button>
                    )}
                    <button
                      onClick={() => moderateReport(rep.report_id, 'Suspended')}
                      className="px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Ban className="w-3.5 h-3.5" /> Suspend Account
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div>
        <div className="font-mono text-xs font-bold text-[#6d28d9] uppercase tracking-wider">
          SYSTEM ADMIN · D1_USERS
        </div>
        <h1 className="font-display font-extrabold text-3xl text-[#07051a] mt-1">
          User Accounts Management
        </h1>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-mono uppercase text-[11px]">
              <tr>
                <th className="px-5 py-3.5">User / Society</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Matric / ID</th>
                <th className="px-5 py-3.5">Siswa Email</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.users.map((u) => (
                <tr key={u.user_id} className="hover:bg-slate-50/60">
                  <td className="px-5 py-3.5 font-semibold text-[#07051a]">{u.full_name}</td>
                  <td className="px-5 py-3.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#6d28d9]/10 text-[#6d28d9] font-semibold">
                      {u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-slate-600">{u.matric_no}</td>
                  <td className="px-5 py-3.5 font-mono text-slate-600">{u.siswa_email}</td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full font-bold ${
                        u.account_status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {u.account_status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {u.role !== 'System Admin' && (
                      <button
                        onClick={() => toggleSuspendUser(u.user_id)}
                        className={`px-3 py-1.5 rounded-lg font-bold cursor-pointer inline-flex items-center gap-1 ${
                          u.account_status === 'Active'
                            ? 'text-rose-600 hover:bg-rose-50'
                            : 'text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        {u.account_status === 'Active' ? (
                          <>
                            <Shield className="w-3.5 h-3.5" /> Suspend
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5" /> Reinstate
                          </>
                        )}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
};
