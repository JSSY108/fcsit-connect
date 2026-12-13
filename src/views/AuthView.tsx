import React, { useState } from 'react';
import { AlertCircle, ArrowRight, CheckCircle2, KeyRound, Shield, Sparkles, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

const SISWA_REGEX = /^[a-zA-Z0-9._%+-]+@siswa\.um\.edu\.my$/i;

export const AuthView: React.FC = () => {
  const { switchDemoRole, registerStudent, loginAsUser, state } = useApp();

  const [portalTab, setPortalTab] = useState<'student' | 'club' | 'admin'>('student');
  const [mode, setMode] = useState<'signin' | 'activate'>('signin');
  const [email, setEmail] = useState('2304812@siswa.um.edu.my');
  const [password, setPassword] = useState('••••••••••');
  const [fullName, setFullName] = useState('');
  const [major, setMajor] = useState('Software Engineering');
  const [year, setYear] = useState('Year 2');
  const [error, setError] = useState<string | null>(null);

  // Simulated 6-Digit OTP Modal
  const [otpOpen, setOtpOpen] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpError, setOtpError] = useState<string | null>(null);

  const handlePortalSwitch = (tab: 'student' | 'club' | 'admin') => {
    setPortalTab(tab);
    setError(null);
    if (tab === 'student') setEmail('2304812@siswa.um.edu.my');
    else if (tab === 'club') setEmail('pekom@siswa.um.edu.my');
    else setEmail('admin@fcsit.um.edu.my');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (portalTab === 'student') {
      if (!SISWA_REGEX.test(email.trim())) {
        setError(
          'Invalid email domain. Only official Universiti Malaya @siswa.um.edu.my addresses are permitted for student verification (e.g., 2304812@siswa.um.edu.my).'
        );
        return;
      }
      if (mode === 'activate' && !fullName.trim()) {
        setError('Please enter your full name to activate your student profile.');
        return;
      }
      // Trigger simulated 6-digit OTP verification modal
      setOtpCode('');
      setOtpError(null);
      setOtpOpen(true);
      return;
    }

    if (portalTab === 'club') {
      loginAsUser('usr-pekom');
      return;
    }

    loginAsUser('usr-admin');
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setOtpError('Please enter any 6-digit verification code (e.g., 123456).');
      return;
    }
    setOtpOpen(false);
    const existing = state.users.find(
      (u) => u.siswa_email.toLowerCase() === email.trim().toLowerCase()
    );
    if (existing) {
      loginAsUser(existing.user_id);
    } else {
      registerStudent(
        email.trim(),
        fullName.trim() || email.split('@')[0],
        major,
        year
      );
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#f1f4f7]">
      {/* Left Hero Panel — matches Figma Sign in · Student */}
      <div className="lg:w-[48%] hero-gradient text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between relative overflow-hidden">
        <div>
          <div className="inline-flex items-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
              <span className="font-display font-extrabold text-base text-[#a3e635]">FC</span>
            </div>
            <div>
              <div className="font-display font-extrabold text-xl tracking-tight">
                FCSIT <span className="text-[#a3e635]">Connect</span>
              </div>
              <div className="text-[11px] text-slate-300">
                UM Faculty of Computer Science &amp; IT
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 font-mono text-[11px] text-[#d1f39a] mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            STUDENT PORTAL • PROFILES, EVENTS &amp; GRAB RAKAN
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl leading-[1.1] tracking-tight mb-5">
            Step Into
            <br />
            Your <span className="text-[#a3e635]">FCSIT</span>
            <br />
            Builder Hub.
          </h1>

          <p className="text-slate-300 text-sm sm:text-base max-w-md leading-relaxed">
            Sign in with your verified Siswa account to showcase your tech portfolio, join club
            hackathons, and auto-match with course teammates.
          </p>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-mono text-xs text-[#d1f39a]">
            <span>SE</span> • <span>AI</span> • <span>Data Science</span> • <span>CSN</span>
          </div>
          <div className="text-xs text-slate-400">
            WIA2006 OCC 2 · Team A Good Company
          </div>
        </div>
      </div>

      {/* Right Sign-In Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200/80 p-7 sm:p-8">
          {/* Role Selector Tabs */}
          <div className="grid grid-cols-3 p-1 bg-slate-100 rounded-xl mb-6 text-xs font-semibold">
            <button
              type="button"
              onClick={() => handlePortalSwitch('student')}
              className={`py-2 rounded-lg transition cursor-pointer ${
                portalTab === 'student'
                  ? 'bg-white text-[#07051a] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              FCSIT Student
            </button>
            <button
              type="button"
              onClick={() => handlePortalSwitch('club')}
              className={`py-2 rounded-lg transition cursor-pointer ${
                portalTab === 'club'
                  ? 'bg-white text-[#07051a] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Club Organiser
            </button>
            <button
              type="button"
              onClick={() => handlePortalSwitch('admin')}
              className={`py-2 rounded-lg transition cursor-pointer ${
                portalTab === 'admin'
                  ? 'bg-white text-[#07051a] shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              System Admin
            </button>
          </div>

          <h2 className="font-display font-extrabold text-2xl text-[#07051a]">
            {portalTab === 'student'
              ? mode === 'signin'
                ? 'Sign in to your account'
                : 'Activate Student Profile'
              : portalTab === 'club'
              ? 'Club Organiser Portal'
              : 'System Admin Sign-in'}
          </h2>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            {portalTab === 'student'
              ? 'Use your official Universiti Malaya Siswa credentials to continue.'
              : portalTab === 'club'
              ? 'Manage verified society events and track student engagement.'
              : 'Review pending organiser verifications, events, and abuse reports.'}
          </p>

          {error && (
            <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {portalTab === 'student' && mode === 'activate' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Jonathan Sia Shao Yang"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Degree Major
                    </label>
                    <select
                      value={major}
                      onChange={(e) => setMajor(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
                    >
                      <option>Software Engineering</option>
                      <option>Artificial Intelligence</option>
                      <option>Data Science</option>
                      <option>Computer Systems &amp; Networking</option>
                      <option>Information Systems</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Academic Year
                    </label>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
                    >
                      <option>Year 1</option>
                      <option>Year 2</option>
                      <option>Year 3</option>
                      <option>Year 4</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                {portalTab === 'student' ? 'Siswa Email Address' : 'Portal Email'}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError(null);
                }}
                placeholder="2304812@siswa.um.edu.my"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
                required
              />
              {portalTab === 'student' && (
                <p className="text-[11px] text-slate-500 mt-1">
                  Must end with <span className="font-mono text-[#6d28d9]">@siswa.um.edu.my</span>{' '}
                  (try entering <span className="font-mono">@gmail.com</span> to test validation).
                </p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-slate-700">Password</label>
                <span className="text-[11px] text-[#6d28d9] font-medium">Simulated Auth</span>
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#6d28d9]"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#6d28d9] hover:bg-[#5b21b6] text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-sm cursor-pointer"
            >
              {portalTab === 'student'
                ? mode === 'signin'
                  ? 'Continue to 6-Digit OTP Verification'
                  : 'Send OTP & Activate Profile'
                : portalTab === 'club'
                ? 'Sign In to Club Portal (PEKOM)'
                : 'Sign In to Admin Console'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {portalTab === 'student' && (
            <div className="mt-4 text-center text-xs text-slate-500">
              {mode === 'signin' ? (
                <>
                  First time on FCSIT Connect?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('activate');
                      setEmail('');
                      setError(null);
                    }}
                    className="font-semibold text-[#6d28d9] hover:underline cursor-pointer"
                  >
                    Activate Student Profile
                  </button>
                </>
              ) : (
                <>
                  Already activated?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      setMode('signin');
                      setEmail('2304812@siswa.um.edu.my');
                      setError(null);
                    }}
                    className="font-semibold text-[#6d28d9] hover:underline cursor-pointer"
                  >
                    Sign in instead
                  </button>
                </>
              )}
            </div>
          )}

          {/* Quick-Login Demo Buttons */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2.5 text-center">
              Quick Demo Login (Live Presentation)
            </p>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => switchDemoRole('Student')}
                className="px-2.5 py-2 rounded-xl border border-slate-200 hover:border-[#6d28d9] hover:bg-[#6d28d9]/5 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                Student
              </button>
              <button
                type="button"
                onClick={() => switchDemoRole('Club Organiser')}
                className="px-2.5 py-2 rounded-xl border border-slate-200 hover:border-[#6d28d9] hover:bg-[#6d28d9]/5 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                PEKOM Club
              </button>
              <button
                type="button"
                onClick={() => switchDemoRole('System Admin')}
                className="px-2.5 py-2 rounded-xl border border-slate-200 hover:border-[#6d28d9] hover:bg-[#6d28d9]/5 text-xs font-semibold text-slate-700 transition cursor-pointer flex items-center justify-center gap-1"
              >
                <Shield className="w-3 h-3 text-[#6d28d9]" /> Admin
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Simulated 6-Digit OTP Verification Modal */}
      {otpOpen && (
        <div className="fixed inset-0 z-50 bg-[#07051a]/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-sm w-full p-6 border border-slate-200 relative">
            <button
              onClick={() => setOtpOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="w-12 h-12 rounded-2xl bg-[#6d28d9]/10 text-[#6d28d9] flex items-center justify-center mb-4">
              <KeyRound className="w-6 h-6" />
            </div>

            <h3 className="font-display font-extrabold text-xl text-[#07051a]">
              Verify Siswa Email
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              A simulated 6-digit OTP has been sent to{' '}
              <span className="font-mono font-semibold text-[#07051a]">{email}</span>. Enter any 6
              digits (e.g., <span className="font-mono font-bold text-[#6d28d9]">123456</span>) to
              verify.
            </p>

            {otpError && (
              <div className="mb-3 p-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {otpError}
              </div>
            )}

            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={otpCode}
                onChange={(e) => {
                  setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6));
                  setOtpError(null);
                }}
                placeholder="123456"
                className="w-full text-center tracking-[0.5em] font-mono text-2xl font-bold rounded-2xl border-2 border-slate-200 py-3 focus:outline-none focus:border-[#6d28d9]"
                autoFocus
              />

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#1b1045] hover:bg-[#6d28d9] text-[#a3e635] hover:text-white font-semibold text-sm transition flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" /> Verify &amp; Enter FCSIT Connect
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
