/**
 * Optima onboarding.
 *
 * Three steps, deliberately short — the target student is on a metered phone
 * connection and will abandon a long form:
 *   1. Access   — Google OAuth or phone OTP (frictionless, no passwords).
 *   2. Campus   — university (searchable), faculty/department, academic level.
 *   3. Focus    — study interests, which seed the Study Sync matcher.
 *
 * Every step is skippable so a student can reach the feed immediately and
 * finish their profile later from the Authenticity Portal. Completion is
 * recorded in localStorage and awards the first reputation points.
 */

import React, { useState } from 'react';
import {
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  Check,
  Phone,
  Sparkles,
  X,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '../../lib/AuthContext';
import { AccessibilitySettings } from '../../types';
import { UniversityCombobox } from './UniversityCombobox';
import {
  NigerianUniversity,
  formatUniversityLabel,
} from '../../data/nigerianUniversities';

export const ONBOARDING_STORAGE_KEY = 'optima_onboarding_complete';

interface OnboardingFlowProps {
  isOpen: boolean;
  onComplete: () => void;
  accessibility: AccessibilitySettings;
}

const ACADEMIC_LEVELS = [
  '100 Level',
  '200 Level',
  '300 Level',
  '400 Level',
  '500 Level',
  '600 Level',
  'Postgraduate',
];

const INTEREST_OPTIONS = [
  'Algorithms',
  'Machine Learning',
  'Web Development',
  'Mobile Development',
  'Cybersecurity',
  'Data Science',
  'Cloud & DevOps',
  'Embedded Systems',
  'Circuit Theory',
  'Thermodynamics',
  'Organic Chemistry',
  'Human Anatomy',
  'Pharmacology',
  'Microeconomics',
  'Financial Accounting',
  'Constitutional Law',
  'Mass Communication',
  'Structural Engineering',
];

const STEPS = ['Access', 'Campus', 'Focus'] as const;

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({
  isOpen,
  onComplete,
  accessibility,
}) => {
  const {
    profile,
    user,
    updateProfile,
    addReputationPoints,
    signInWithGoogle,
    requestPhoneOtp,
    signInWithPhone,
  } = useAuth();

  const [step, setStep] = useState(0);

  // Step 1 — access
  const [phoneNumber, setPhoneNumber] = useState('+234 ');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  // Step 2 — campus
  const [university, setUniversity] = useState<NigerianUniversity | null>(null);
  const [department, setDepartment] = useState('');
  const [level, setLevel] = useState('');

  // Step 3 — focus
  const [interests, setInterests] = useState<string[]>([]);

  if (!isOpen) return null;

  const finish = async () => {
    setLoading(true);
    await updateProfile({
      ...(university ? { university: formatUniversityLabel(university) } : {}),
      ...(department ? { department, major: department } : {}),
      ...(level ? { academicYear: level } : {}),
      ...(interests.length ? { interestedTopics: interests } : {}),
    });

    // Welcome bonus: gives the gamification engine a non-zero starting signal.
    await addReputationPoints(25, 'Completed Optima onboarding');

    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      /* Non-fatal: onboarding will simply offer itself again next visit. */
    }
    setLoading(false);
    onComplete();
  };

  const skip = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      /* Non-fatal. */
    }
    onComplete();
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await requestPhoneOtp(phoneNumber);
    setLoading(false);
    if (res.success) {
      setOtpSent(true);
      setNotice(res.message);
    } else {
      setError(res.message);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await signInWithPhone(phoneNumber, otpCode);
    setLoading(false);
    if (res.success) {
      setNotice(res.message);
      setStep(1);
    } else {
      setError(res.message);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await signInWithGoogle();
      setStep(1);
    } catch (err: any) {
      setError(err?.message || 'Google sign-in failed. You can continue as a guest instead.');
    }
    setLoading(false);
  };

  const toggleInterest = (topic: string) => {
    setInterests((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const shellBase = accessibility.highContrast
    ? 'bg-black text-white border-white'
    : 'bg-white text-slate-900 border-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800';

  const fieldBase = accessibility.highContrast
    ? 'bg-black text-white border-white placeholder-slate-400'
    : 'bg-white text-slate-900 border-slate-300 placeholder-slate-400 dark:bg-slate-800 dark:text-white dark:border-slate-700';

  return (
    <div
      className="fixed inset-0 z-[60] overflow-y-auto flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-heading"
    >
      <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-sm" />

      <div className={`relative w-full max-w-lg rounded-2xl shadow-2xl border overflow-hidden ${shellBase}`}>

        {/* ===== Header + stepper ===== */}
        <div className="relative p-5 pb-4 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white">
          <button
            type="button"
            onClick={skip}
            className="absolute top-3 right-3 p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/15 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="Skip onboarding and go to the feed"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h2 id="onboarding-heading" className="font-extrabold text-base leading-tight">
                Welcome to Optima
              </h2>
              <p className="text-[11px] text-white/80">
                Set up in three quick steps — skip anything and finish later.
              </p>
            </div>
          </div>

          <ol className="flex items-center gap-1.5" aria-label="Onboarding progress">
            {STEPS.map((name, index) => {
              const done = index < step;
              const current = index === step;
              return (
                <li key={name} className="flex-1">
                  <div
                    className={`h-1 rounded-full transition-colors ${
                      done || current ? 'bg-white' : 'bg-white/30'
                    }`}
                  />
                  <span
                    className={`mt-1 block text-[9px] font-bold uppercase tracking-wider ${
                      current ? 'text-white' : 'text-white/60'
                    }`}
                    aria-current={current ? 'step' : undefined}
                  >
                    {done ? '✓ ' : ''}
                    {name}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        {/* ===== Body ===== */}
        <div className="p-5 space-y-3.5">
          {error && (
            <div className="p-2.5 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs flex items-start gap-2" role="alert">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div className="p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          {/* ---- Step 1: Access ---- */}
          {step === 0 && (
            <div className="space-y-3">
              {user ? (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    Signed in as <strong>{profile.name}</strong>. Continue to your campus details.
                  </span>
                </div>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleGoogle}
                    disabled={loading}
                    className={`w-full py-2.5 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60 ${
                      accessibility.highContrast
                        ? 'border-white hover:bg-slate-800'
                        : 'border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="font-extrabold text-sm text-indigo-600">G</span>
                    <span>{loading ? 'Opening Google...' : 'Continue with Google'}</span>
                  </button>

                  <div className="flex items-center gap-2 text-[10px] text-slate-400">
                    <span className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                    or use your phone
                    <span className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
                  </div>

                  {!otpSent ? (
                    <form onSubmit={handleSendOtp} className="space-y-2">
                      <label htmlFor="onboarding-phone" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                        Mobile number
                      </label>
                      <input
                        id="onboarding-phone"
                        type="tel"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="+234 801 234 5678"
                        required
                        className={`w-full px-3 py-2 text-xs font-mono rounded-lg border focus:ring-2 focus:ring-indigo-600 focus:outline-none ${fieldBase}`}
                      />
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-2"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {loading ? 'Sending code...' : 'Send OTP code'}
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleVerifyOtp} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <label htmlFor="onboarding-otp" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                          6-digit code
                        </label>
                        <button
                          type="button"
                          onClick={() => setOtpSent(false)}
                          className="text-[10px] text-indigo-600 hover:underline"
                        >
                          Change number
                        </button>
                      </div>
                      <input
                        id="onboarding-otp"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="123456"
                        required
                        autoFocus
                        className={`w-full px-3 py-2 text-center text-lg tracking-widest font-mono rounded-lg border focus:ring-2 focus:ring-indigo-600 focus:outline-none ${fieldBase}`}
                      />
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold text-xs"
                      >
                        {loading ? 'Verifying...' : 'Verify & continue'}
                      </button>
                    </form>
                  )}
                </>
              )}
            </div>
          )}

          {/* ---- Step 2: Campus ---- */}
          {step === 1 && (
            <div className="space-y-3">
              <UniversityCombobox
                value={university}
                onChange={setUniversity}
                highContrast={accessibility.highContrast}
                label="Which university do you attend?"
                required
              />

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label htmlFor="onboarding-department" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Department
                  </label>
                  <input
                    id="onboarding-department"
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. Computer Science"
                    className={`w-full px-3 py-2 text-xs rounded-lg border focus:ring-2 focus:ring-indigo-600 focus:outline-none ${fieldBase}`}
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="onboarding-level" className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Level
                  </label>
                  <select
                    id="onboarding-level"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className={`w-full px-3 py-2 text-xs rounded-lg border focus:ring-2 focus:ring-indigo-600 focus:outline-none ${fieldBase}`}
                  >
                    <option value="">Select level</option>
                    {ACADEMIC_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ---- Step 3: Focus ---- */}
          {step === 2 && (
            <div className="space-y-3">
              <div>
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
                  What are you studying right now?
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Powers your feed ranking and Study Sync peer matches. Pick as many as you like.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Study interests">
                {INTEREST_OPTIONS.map((topic) => {
                  const selected = interests.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => toggleInterest(topic)}
                      aria-pressed={selected}
                      className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold border transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                        selected
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-transparent shadow-sm'
                          : accessibility.highContrast
                            ? 'border-white text-white hover:bg-slate-800'
                            : 'border-slate-300 text-slate-600 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 inline mr-1 -mt-px" />}
                      {topic}
                    </button>
                  );
                })}
              </div>

              <div className="p-3 rounded-xl bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 dark:from-amber-950/40 dark:to-orange-950/40 dark:border-amber-900/60 text-[11px] flex items-start gap-2">
                <Sparkles className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400 mt-px" />
                <span className="text-slate-700 dark:text-slate-300">
                  Finishing setup earns your first{' '}
                  <strong className="text-amber-700 dark:text-amber-400">+25 reputation points</strong>.
                  Verify your student ID in the Authenticity Portal for +150 more.
                </span>
              </div>
            </div>
          )}
        </div>

        {/* ===== Footer nav ===== */}
        <div className={`px-5 py-3.5 border-t flex items-center justify-between gap-2 ${
          accessibility.highContrast
            ? 'border-white'
            : 'bg-slate-50 border-slate-200 dark:bg-slate-950 dark:border-slate-800'
        }`}>
          {step > 0 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-bold text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back
            </button>
          ) : (
            <button
              type="button"
              onClick={skip}
              className="px-3 py-2 rounded-lg text-[11px] font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Skip for now
            </button>
          )}

          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-[11px] font-bold shadow-lg shadow-indigo-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              Continue
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finish}
              disabled={loading}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-60 text-white text-[11px] font-bold shadow-lg shadow-emerald-500/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Check className="w-3.5 h-3.5" />
              {loading ? 'Saving...' : 'Enter Optima'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
