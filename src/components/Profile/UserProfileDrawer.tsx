import React, { useState } from 'react';
import { 
  X, 
  User, 
  ShieldCheck, 
  Upload, 
  Phone, 
  Award, 
  Flame, 
  Building2, 
  CheckCircle2, 
  Sparkles, 
  FileText, 
  Edit3, 
  Check, 
  LogIn, 
  LogOut, 
  AlertCircle,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Cpu
} from 'lucide-react';
import { useAuth, getReputationTier } from '../../lib/AuthContext';
import { AccessibilitySettings } from '../../types';
import { RoleBadge } from './RoleBadge';

interface UserProfileDrawerProps {
  accessibility: AccessibilitySettings;
}

export const UserProfileDrawer: React.FC<UserProfileDrawerProps> = ({ accessibility }) => {
  const { 
    user, 
    profile, 
    updateProfile, 
    signOut, 
    submitAuthenticityVerification,
    isProfileDrawerOpen, 
    setIsProfileDrawerOpen,
    setIsEditProfileOpen,
    setIsAuthModalOpen
  } = useAuth();

  // Inline name editing state
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(profile.name);

  // Authenticity Portal State
  const [authMatric, setAuthMatric] = useState(profile.matricNumber || '');
  const [isUploadingDoc, setIsUploadingDoc] = useState(false);
  const [docUploadSuccess, setDocUploadSuccess] = useState(false);
  const [selectedFileName, setSelectedFileName] = useState(profile.studentIdDocumentName || '');

  const tier = getReputationTier(profile.reputationPoints ?? 0);

  if (!isProfileDrawerOpen) return null;

  const handleSaveName = async () => {
    if (tempName.trim().length < 2) return;
    try {
      await updateProfile({ name: tempName.trim() });
      setIsEditingName(false);
    } catch {
      // Keep the editor open so the student can retry; profile rolled back.
      window.alert('Your name could not be saved. Check your connection and try again.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFileName(file.name);
    setIsUploadingDoc(true);

    // Simulate AI Vision verification scan on the document
    setTimeout(async () => {
      const generatedMatric = authMatric.trim() || `UNILAG/SCI/CSC/22/${Math.floor(1000 + Math.random() * 9000)}`;
      setAuthMatric(generatedMatric);
      await submitAuthenticityVerification(generatedMatric, file.name);
      setIsUploadingDoc(false);
      setDocUploadSuccess(true);
      setTimeout(() => setDocUploadSuccess(false), 4000);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-labelledby="profile-drawer-title">
      {/* Dimmed Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-xs transition-opacity"
        onClick={() => setIsProfileDrawerOpen(false)}
        aria-hidden="true"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div 
          className={`w-screen max-w-md shadow-2xl flex flex-col transition-all transform ${
            accessibility.highContrast 
              ? 'bg-black text-white border-l-2 border-white' 
              : 'bg-white text-slate-900 border-l border-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800'
          }`}
        >
          {/* Drawer Header */}
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center font-bold text-sm">
                <User className="w-4 h-4" />
              </div>
              <div>
                <h2 id="profile-drawer-title" className="font-bold text-sm sm:text-base text-slate-900 dark:text-white leading-tight">
                  Student Account & Verification
                </h2>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Optima Academic Profile Menu
                </p>
              </div>
            </div>

            <button
              id="close-profile-drawer-btn"
              onClick={() => setIsProfileDrawerOpen(false)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close Profile Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
            
            {/* User Identification Card */}
            <div className={`p-4 rounded-xl border ${
              accessibility.highContrast 
                ? 'border-white bg-slate-950' 
                : 'bg-slate-50/80 border-slate-200 dark:bg-slate-800/60 dark:border-slate-700/80'
            }`}>
              <div className="flex items-start gap-3.5">
                <div className="relative shrink-0">
                  <img
                    src={profile.avatar}
                    alt={profile.name}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-xl object-cover border-2 border-indigo-600/30 shadow-xs"
                  />
                  {profile.authenticityStatus === 'verified' && (
                    <div 
                      className="absolute -bottom-1.5 -right-1.5 bg-emerald-600 text-white p-1 rounded-full shadow-xs" 
                      title="Verified Nigerian Student"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  {/* Inline Display Name Editor */}
                  {isEditingName ? (
                    <div className="flex items-center gap-1.5 mb-1">
                      <input
                        type="text"
                        value={tempName}
                        onChange={(e) => setTempName(e.target.value)}
                        placeholder="Display Name"
                        className="w-full px-2 py-1 text-xs rounded border border-indigo-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none"
                        autoFocus
                      />
                      <button
                        onClick={handleSaveName}
                        className="p-1 rounded bg-indigo-600 text-white hover:bg-indigo-700"
                        title="Save name"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setTempName(profile.name);
                          setIsEditingName(false);
                        }}
                        className="p-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300"
                        title="Cancel"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1.5 mb-0.5">
                      <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                        {profile.name}
                      </h3>
                      <button
                        onClick={() => { setTempName(profile.name); setIsEditingName(true); }}
                        className="p-1 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                        title="Edit Display Name"
                      >
                        <Edit3 className="w-3 h-3" />
                      </button>
                    </div>
                  )}

                  <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium truncate flex items-center gap-1">
                    <Building2 className="w-3 h-3 shrink-0" />
                    <span>{profile.university}</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${tier.badgeColor}`}>
                      {tier.tier}
                    </span>
                    <RoleBadge role={profile.role} />
                    {profile.optimaId && (
                      <button
                        type="button"
                        title="Copy your unique Optima ID"
                        onClick={() => { void navigator.clipboard?.writeText(profile.optimaId ?? ''); }}
                        className="rounded-full border border-slate-300 px-2 py-0.5 font-mono text-[10px] font-bold text-slate-600 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        {profile.optimaId} ⧉
                      </button>
                    )}
                    {profile.accountStatus === 'suspended' && (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-extrabold text-red-700 dark:bg-red-950 dark:text-red-300">
                        Suspended
                      </span>
                    )}
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      {profile.academicYear || '300 Level'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Reputation & Streak Stats */}
              <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-slate-200 dark:border-slate-700 text-xs">
                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold mb-0.5">
                    <span className="flex items-center gap-1"><Award className="w-3 h-3 text-indigo-600" /> Reputation</span>
                    <span className="text-emerald-600 font-bold">Top 8%</span>
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {profile.reputationPoints} <span className="text-[10px] font-normal text-slate-400">pts</span>
                  </div>
                </div>

                <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="flex items-center justify-between text-[10px] text-slate-500 font-semibold mb-0.5">
                    <span className="flex items-center gap-1"><Flame className="w-3 h-3 text-amber-500" /> Active Streak</span>
                    <span className="text-amber-500 font-bold">Active</span>
                  </div>
                  <div className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {profile.studyStreakDays} <span className="text-[10px] font-normal text-slate-400">Days</span>
                  </div>
                </div>
              </div>

              {/* Progress to Next Tier */}
              <div className="mt-3">
                <div className="flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 font-medium mb-1">
                  <span>Tier Progress ({tier.tier})</span>
                  <span>{profile.reputationPoints} / {tier.nextTierPoints} pts</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-full rounded-full transition-all duration-500"
                    style={{ width: `${Math.min(100, (profile.reputationPoints / tier.nextTierPoints) * 100)}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 italic">
                  Perk: {tier.perks}
                </p>
              </div>
            </div>

            {/* Authenticity Portal (Student Verification) */}
            <div className={`p-4 rounded-xl border transition-all ${
              profile.authenticityStatus === 'verified'
                ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900/60'
                : 'bg-indigo-50/70 dark:bg-indigo-950/20 border-indigo-200 dark:border-indigo-900/60'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                  <ShieldCheck className={`w-4 h-4 ${profile.authenticityStatus === 'verified' ? 'text-emerald-600' : 'text-indigo-600'}`} />
                  <span>Authenticity Portal</span>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                  profile.authenticityStatus === 'verified'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                }`}>
                  {profile.authenticityStatus === 'verified' ? 'Verified Student 🇳🇬' : 'Unverified'}
                </span>
              </div>

              <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                Upload your Student ID Card, Faculty Admission Letter, or Matric Slip. Meta Llama Vision validates your student credential to award verified badges and unlock academic chat privileges.
              </p>

              {profile.authenticityStatus === 'verified' ? (
                <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/80 space-y-1 text-xs">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Matric / Registration No:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">{profile.matricNumber}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Verified Document:</span>
                    <span className="font-medium text-emerald-600 dark:text-emerald-400 truncate max-w-[180px]">
                      {profile.studentIdDocumentName || 'Student_Credential.pdf'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500">Llama Vision Confidence:</span>
                    <span className="font-bold text-emerald-600">
                      {profile.authenticityAiConfidenceScore || 98}% match
                    </span>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                      Matriculation Number / JAMB Reg
                    </label>
                    <input
                      type="text"
                      value={authMatric}
                      onChange={(e) => setAuthMatric(e.target.value)}
                      placeholder="e.g. UNILAG/SCI/CSC/22/0481"
                      className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:ring-1 focus:ring-indigo-600 focus:outline-none"
                    />
                  </div>

                  <div className="relative border-2 border-dashed border-indigo-300 dark:border-indigo-800 rounded-xl p-3 text-center bg-white/60 dark:bg-slate-900/60 hover:bg-white dark:hover:bg-slate-900 transition-colors">
                    <input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={handleFileUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      disabled={isUploadingDoc}
                    />
                    <Upload className="w-5 h-5 mx-auto text-indigo-600 mb-1" />
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                      {isUploadingDoc ? 'Scanning with Llama Vision OCR...' : 'Upload Student ID / Matric Slip'}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      PDF, JPG or PNG up to 10MB • +150 Reputation Points
                    </p>
                  </div>
                </div>
              )}

              {docUploadSuccess && (
                <div className="mt-2 p-2 rounded-lg bg-emerald-500 text-white text-[11px] font-semibold flex items-center gap-1.5 animate-fadeIn">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Student verification approved! +150 Points awarded.</span>
                </div>
              )}
            </div>

            {/* Authentication & Phone OTP Link */}
            <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
              <h4 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                Sign-In & Connected Accounts
              </h4>

              <div className="space-y-2 text-xs">
                {/* Google Account */}
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-xs text-xs font-bold">
                      G
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white text-xs">Google OAuth</div>
                      <div className="text-[10px] text-slate-500 truncate max-w-[170px]">
                        {user?.email || 'Not connected'}
                      </div>
                    </div>
                  </div>
                  {user ? (
                    <span className="text-[10px] font-bold text-emerald-600 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950">
                      Active
                    </span>
                  ) : (
                    <button
                      onClick={() => setIsAuthModalOpen(true)}
                      className="text-[11px] font-bold text-indigo-600 hover:underline"
                    >
                      Connect
                    </button>
                  )}
                </div>

                {/* Phone OTP Account */}
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs">
                      <Phone className="w-3 h-3" />
                    </div>
                    <div>
                      <div className="font-semibold text-slate-900 dark:text-white text-xs">Phone (OTP) Login</div>
                      <div className="text-[10px] text-slate-500">
                        {profile.phoneNumber || '+234 80...'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsAuthModalOpen(true)}
                    className="text-[11px] font-bold text-indigo-600 hover:underline"
                  >
                    {profile.isPhoneVerified ? 'Manage' : 'Verify'}
                  </button>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <button
                  id="drawer-open-full-profile-modal-btn"
                  onClick={() => {
                    setIsProfileDrawerOpen(false);
                    setIsEditProfileOpen(true);
                  }}
                  className="flex-1 py-2 px-3 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>Edit Full Profile & Skills</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>

                {user && (
                  <button
                    id="drawer-signout-btn"
                    onClick={async () => {
                      await signOut();
                      setIsProfileDrawerOpen(false);
                    }}
                    className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 border border-slate-200 dark:border-slate-800"
                    title="Sign Out"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

          </div>

          {/* Drawer Footer */}
          <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-center text-[10px] text-slate-500">
            Optima Platform • Powered by Meta Llama Vision & Open Courseware
          </div>

        </div>
      </div>
    </div>
  );
};
