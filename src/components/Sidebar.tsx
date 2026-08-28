import React from 'react';
import {
  FileText,
  HelpCircle,
  Layers,
  Code2,
  TrendingUp,
  Video,
  GraduationCap,
} from 'lucide-react';
import { AVAILABLE_COURSES } from '../data/initialData';
import { AccessibilitySettings, ResourceType, NavigationTab } from '../types';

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
      {/* ===== Curriculum & OER Filter ===== */}
      {activeTab === 'curriculum_modernizer' && (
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
                  onClick={() => setSelectedCourse(isSelected ? null : course.code)}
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
      )}

      {/* ===== Format Filter (Home / Repository view only) ===== */}
      {activeTab === 'academic_repository' && (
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

    </aside>
  );
};
