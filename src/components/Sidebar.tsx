import React from 'react';
import { 
  BookOpen, 
  Users, 
  Cpu, 
  Bot, 
  Eye, 
  FileText, 
  HelpCircle, 
  Layers, 
  Code2, 
  CheckCircle2, 
  TrendingUp,
  Plus,
  ShieldCheck
} from 'lucide-react';
import { AVAILABLE_COURSES } from '../data/initialData';
import { AccessibilitySettings, ResourceType } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  selectedCourse: string | null;
  setSelectedCourse: (course: string | null) => void;
  selectedType: ResourceType | 'all';
  setSelectedType: (type: ResourceType | 'all') => void;
  onOpenUpload: () => void;
  accessibility: AccessibilitySettings;
  bookmarkedCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  setActiveTab,
  selectedCourse,
  setSelectedCourse,
  selectedType,
  setSelectedType,
  onOpenUpload,
  accessibility,
}) => {
  const navTabs = [
    { id: 'hub', label: 'Academic Repository', icon: BookOpen, desc: 'Verified notes & solutions' },
    { id: 'sync', label: 'Study Sync', icon: Users, desc: 'Skill-matrix peer matching' },
    { id: 'modernize', label: 'Curriculum AI', icon: Cpu, desc: 'Legacy-to-industry bridges' },
    { id: 'assistant', label: 'Theory Tutor', icon: Bot, desc: 'Proof & algorithmic breakdowns' },
    { id: 'accessibility', label: 'Diagram Accessibility', icon: Eye, desc: 'WCAG 2.2 multimodal audits' },
  ];

  const resourceTypes: { id: ResourceType | 'all'; label: string; icon: any }[] = [
    { id: 'all', label: 'All Materials', icon: Layers },
    { id: 'notes', label: 'Lecture Notes', icon: FileText },
    { id: 'exam_question', label: 'Past Exam Solvers', icon: HelpCircle },
    { id: 'cheatsheet', label: 'Proof Reference Sheets', icon: TrendingUp },
    { id: 'lab_solution', label: 'Lab & Code Solutions', icon: Code2 },
  ];

  return (
    <aside 
      id="main-sidebar-navigation"
      className={`w-full lg:w-64 shrink-0 space-y-4 ${
        accessibility.highContrast ? 'text-white' : 'text-slate-800 dark:text-slate-200'
      }`}
      aria-label="Platform Sidebar"
    >
      {/* Student Profile & Academic Credential Card */}
      <div className={`p-3.5 rounded-lg border transition-colors ${
        accessibility.highContrast 
          ? 'border-white bg-black' 
          : 'bg-white border-slate-200 shadow-xs dark:bg-slate-900 dark:border-slate-800'
      }`}>
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=120&auto=format&fit=crop&q=80"
              alt="Alex Rivera student avatar"
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-md object-cover border border-slate-300 dark:border-slate-700"
            />
            <div 
              className="absolute -bottom-1 -right-1 bg-emerald-600 text-white rounded-full p-0.5" 
              title="Verified Student Contributor"
            >
              <CheckCircle2 className="w-2.5 h-2.5" />
            </div>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="font-semibold text-xs truncate text-slate-900 dark:text-slate-100">Alex Rivera</h2>
              <span className="text-[9px] font-semibold px-1 py-0.2 rounded bg-slate-100 text-slate-700 border border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700">
                Senior
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">Computer Systems</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-xs">
          <div className="p-1.5 rounded bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
            <span className="text-[9px] text-slate-500 dark:text-slate-400 block uppercase font-medium">Reputation</span>
            <span className="font-bold text-xs text-slate-900 dark:text-slate-100">1,840 pts</span>
          </div>
          <div className="p-1.5 rounded bg-slate-50 dark:bg-slate-850 border border-slate-100 dark:border-slate-800">
            <span className="text-[9px] text-slate-500 dark:text-slate-400 block uppercase font-medium">Peer Reviews</span>
            <span className="font-bold text-xs text-emerald-700 dark:text-emerald-400">14 Verified</span>
          </div>
        </div>

        <button
          id="sidebar-quick-upload-btn"
          onClick={onOpenUpload}
          className={`w-full mt-2.5 flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-md text-xs font-semibold transition-colors ${
            accessibility.highContrast 
              ? 'bg-white text-black hover:bg-slate-200' 
              : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Contribute Material</span>
        </button>
      </div>

      {/* Main Feature Views */}
      <div className={`p-2 rounded-lg border space-y-0.5 ${
        accessibility.highContrast 
          ? 'border-white bg-black' 
          : 'bg-white border-slate-200 shadow-xs dark:bg-slate-900 dark:border-slate-800'
      }`}>
        <h3 className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 px-2.5 py-1 uppercase tracking-wider">
          Navigation
        </h3>
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`sidebar-nav-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-left transition-colors ${
                isActive
                  ? accessibility.highContrast
                    ? 'bg-white text-black font-bold'
                    : 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100 font-semibold'
                  : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="text-xs truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Course Code Quick Jumper */}
      <div className={`p-2 rounded-lg border space-y-1.5 ${
        accessibility.highContrast 
          ? 'border-white bg-black' 
          : 'bg-white border-slate-200 shadow-xs dark:bg-slate-900 dark:border-slate-800'
      }`}>
        <div className="flex items-center justify-between px-2.5 pt-1">
          <h3 className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Courses Index
          </h3>
          {selectedCourse && (
            <button
              onClick={() => setSelectedCourse(null)}
              className="text-[10px] font-medium text-slate-600 hover:underline dark:text-slate-400"
            >
              Reset
            </button>
          )}
        </div>

        <div className="space-y-0.5">
          {AVAILABLE_COURSES.map((course) => {
            const isSelected = selectedCourse === course.code;
            return (
              <button
                key={course.code}
                id={`filter-course-${course.code}`}
                onClick={() => {
                  setSelectedCourse(isSelected ? null : course.code);
                  if (activeTab !== 'hub') setActiveTab('hub');
                }}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-medium'
                    : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-1.5 truncate">
                  <span className={`px-1 py-0.2 rounded text-[10px] font-mono font-semibold ${
                    isSelected 
                      ? 'bg-white/20 text-white' 
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}>
                    {course.code}
                  </span>
                  <span className="truncate text-left text-[11px]">{course.title}</span>
                </div>
                <span className="text-[10px] opacity-60 shrink-0 ml-1">{course.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Resource Types (Active in Hub mode) */}
      {activeTab === 'hub' && (
        <div className={`p-2 rounded-lg border space-y-0.5 ${
          accessibility.highContrast 
            ? 'border-white bg-black' 
            : 'bg-white border-slate-200 shadow-xs dark:bg-slate-900 dark:border-slate-800'
        }`}>
          <h3 className="text-[10px] font-semibold text-slate-400 dark:text-slate-500 px-2.5 py-1 uppercase tracking-wider">
            Format Filter
          </h3>
          {resourceTypes.map((type) => {
            const Icon = type.icon;
            const isSelected = selectedType === type.id;
            return (
              <button
                key={type.id}
                id={`filter-type-${type.id}`}
                onClick={() => setSelectedType(type.id)}
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs transition-colors ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-medium'
                    : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-slate-800/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{type.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* WCAG & Academic Integrity Note */}
      <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
        <div className="flex items-center gap-1.5 text-slate-900 dark:text-slate-100 font-semibold text-[11px]">
          <ShieldCheck className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
          <span>Academic Integrity & WCAG 2.2</span>
        </div>
        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
          Open peer review, LaTeX proofs, and automated screen-reader alt text for university technical diagrams.
        </p>
      </div>

    </aside>
  );
};
