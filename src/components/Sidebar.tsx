import React from 'react';
import {
  FileText,
  HelpCircle,
  Layers,
  Code2,
  TrendingUp,
  Video,
  GraduationCap,
  ShieldCheck,
  Flame,
  Award,
  CheckCircle2
} from 'lucide-react';
import { AVAILABLE_COURSES } from '../data/initialData';
import { AccessibilitySettings, ResourceType, NavigationTab } from '../types';
import { useAuth, getReputationTier } from '../lib/AuthContext';

interface SidebarProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  selectedCourse: string | null;
  setSelectedCourse: (course: string | null) => void;
  selectedType: ResourceType | 'all';
  setSelectedType: (type: ResourceType | 'all') => void;
  onOpenUploadModal: () => void;
  accessibility: AccessibilitySettings;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  selectedCourse,
  setSelectedCourse,
  selectedType,
  setSelectedType,
  accessibility,
}) => {
  const { profile, setIsProfileDrawerOpen } = useAuth();
  const tier = getReputationTier(profile.reputationPoints || 450);

  // Progress toward the next scholar tier, for the gamification meter.
  const tierProgress = Math.min(
    100,
    Math.round(((profile.reputationPoints || 0) / (tier.nextTierPoints || 300)) * 100)
  );

  const resourceTypes: { id: ResourceType | 'all'; label: string; icon: any }[] = [
    { id: 'all', label: 'All Materials', icon: Layers },
    { id: 'video_lecture', label: 'Video Lectures', icon: Video },
    { id: 'open_courseware', label: 'Open Courseware (MIT/Harvard)', icon: GraduationCap },
    { id: 'notes', label: 'Lecture Notes', icon: FileText },
    { id: 'exam_question', label: 'Past Exam Solvers', icon: HelpCircle },
    { id: 'cheatsheet', label: 'Reference & Formula Sheets', icon: TrendingUp },
    { id: 'lab_solution', label: 'Lab & Code Solutions', icon: Code2 },
  ];

  const cardBase = accessibility.highContrast
    ? 'border-2 border-white bg-black'
    : 'bg-white border border-slate-200/80 shadow-sm shadow-slate-900/5 dark:bg-slate-900 dark:border-slate-800';

  return (
    <aside
      id="main-sidebar-navigation"
      className={`w-full shrink-0 space-y-3.5 lg:sticky lg:top-20 ${
        accessibility.highContrast ? 'text-white' : 'text-slate-800 dark:text-slate-200'
      }`}
      aria-label="Optima Profile & Curriculum Filters"
    >
      {/* ===== Student Identity & Gamified Reputation Card ===== */}
      <button
        onClick={() => setIsProfileDrawerOpen(true)}
        className={`w-full p-4 rounded-2xl text-left transition-all hover:scale-[1.01] group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${cardBase}`}
        aria-label="Open profile, account settings and Student Authenticity Portal"
      >
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <img
              src={profile.avatar}
              alt={profile.name}
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-500/30"
            />
            {profile.authenticityStatus === 'verified' && (
              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-2.5 h-2.5 text-white" strokeWidth={3.5} />
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-sm text-slate-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
              {profile.name}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {profile.academicYear} • {profile.department}
            </p>
          </div>
        </div>

        {/* Reputation tier + progress meter */}
        <div className="mt-3.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${tier.badgeColor}`}>
              <Award className="w-3 h-3" />
              {tier.tier}
            </span>
            <span className="text-[11px] font-mono font-bold text-indigo-600 dark:text-indigo-400">
              {profile.reputationPoints} pts
            </span>
          </div>

          <div
            className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
            role="progressbar"
            aria-valuenow={tierProgress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Progress to next scholar tier: ${tierProgress}%`}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 transition-all duration-500"
              style={{ width: `${tierProgress}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-400">
            <span className="flex items-center gap-1">
              <Flame className="w-3 h-3 text-orange-500" />
              {profile.studyStreakDays}-day streak
            </span>
            <span>{tier.nextTierPoints - (profile.reputationPoints || 0) > 0
              ? `${tier.nextTierPoints - (profile.reputationPoints || 0)} pts to next tier`
              : 'Top tier reached'}</span>
          </div>
        </div>
      </button>

      {/* ===== Curriculum & OER Filter ===== */}
      <div className={`p-3 rounded-2xl space-y-2 ${cardBase}`}>
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            Curriculum & OER
          </h3>
          {selectedCourse && (
            <button
              onClick={() => setSelectedCourse(null)}
              className="text-[10px] font-bold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Reset
            </button>
          )}
        </div>

        <div className="space-y-0.5 max-h-[340px] overflow-y-auto pr-0.5">
          {AVAILABLE_COURSES.map((course) => {
            const isSelected = selectedCourse === course.code;
            return (
              <button
                key={course.code}
                id={`filter-course-${course.code}`}
                onClick={() => {
                  setSelectedCourse(isSelected ? null : course.code);
                  if (activeTab !== 'academic_hub') setActiveTab('academic_hub');
                }}
                className={`w-full flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-lg text-xs transition-colors ${
                  isSelected
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-bold shadow-sm shadow-indigo-500/20'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className={`px-1.5 py-px rounded text-[9px] font-mono font-bold shrink-0 ${
                    isSelected
                      ? 'bg-white/25 text-white'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                  }`}>
                    {course.code}
                  </span>
                  <span className="truncate text-left text-[11px]">{course.title}</span>
                </div>
                <span className="text-[10px] opacity-60 shrink-0">{course.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===== Format Filter (Home / Repository view only) ===== */}
      {activeTab === 'academic_hub' && (
        <div className={`p-3 rounded-2xl space-y-0.5 ${cardBase}`}>
          <h3 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 px-1 pb-1.5 uppercase tracking-widest">
            Material Format
          </h3>
          {resourceTypes.map((type) => {
            const Icon = type.icon;
            const isSelected = selectedType === type.id;
            return (
              <button
                key={type.id}
                id={`filter-type-${type.id}`}
                onClick={() => setSelectedType(type.id)}
                className={`w-full flex items-center gap-2.5 px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-bold'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/70'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate text-left">{type.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* ===== Student Authenticity Portal ===== */}
      <button
        onClick={() => setIsProfileDrawerOpen(true)}
        className={`w-full p-3.5 rounded-2xl text-xs space-y-2 text-left transition-all hover:scale-[1.01] group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
          accessibility.highContrast
            ? 'border-2 border-white bg-black'
            : 'bg-gradient-to-br from-emerald-50 to-teal-50 border border-emerald-200/70 dark:from-emerald-950/40 dark:to-teal-950/40 dark:border-emerald-900/60'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-bold text-xs text-slate-900 dark:text-slate-100">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Student Authenticity</span>
          </div>
          <span className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 group-hover:underline">
            Portal →
          </span>
        </div>
        <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
          Upload your ID or Matric card for Llama Vision verification. Earn <strong className="text-emerald-700 dark:text-emerald-400">+150 points</strong> and a verified scholar badge.
        </p>
      </button>

    </aside>
  );
};
