import React from 'react';
import { 
  Home, 
  Users, 
  Cpu, 
  Bot, 
  Eye, 
  FileText, 
  HelpCircle, 
  Layers, 
  Code2, 
  TrendingUp,
  Video, 
  GraduationCap, 
  Building2, 
  MessageSquare, 
  Activity,
  ShieldCheck,
  User,
  ExternalLink,
  Award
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

  const navTabs: { id: NavigationTab; label: string; icon: any; desc: string }[] = [
    { id: 'academic_hub', label: 'Home', icon: Home, desc: 'Public course materials & notes' },
    { id: 'academic_reels', label: 'EduReels', icon: Video, desc: 'Scrollable short-form video feed' },
    { id: 'interactive_sandbox', label: 'Simulation Lab', icon: Activity, desc: 'Interactive algorithms & graphs' },
    { id: 'university_network', label: 'Campus Network', icon: Building2, desc: 'Nigerian university updates & hubs' },
    { id: 'study_chat', label: 'Peer Chat', icon: MessageSquare, desc: 'Concept clarity & messaging' },
    { id: 'study_sync', label: 'Study Sync', icon: Users, desc: 'Skill-matched study groups' },
    { id: 'curriculum_modernizer', label: 'Curriculum AI', icon: Cpu, desc: 'Legacy syllabus to tech modernizer' },
    { id: 'ai_assistant', label: 'Theory Tutor', icon: Bot, desc: 'AI proof & concept breakdown' },
    { id: 'diagram_accessibility', label: 'Diagram Accessibility', icon: Eye, desc: 'Llama Vision alt-text generator' },
  ];

  const resourceTypes: { id: ResourceType | 'all'; label: string; icon: any }[] = [
    { id: 'all', label: 'All Materials', icon: Layers },
    { id: 'video_lecture', label: 'Video Lectures', icon: Video },
    { id: 'open_courseware', label: 'Open Courseware (MIT/Harvard)', icon: GraduationCap },
    { id: 'notes', label: 'Lecture Notes', icon: FileText },
    { id: 'exam_question', label: 'Past Exam Solvers', icon: HelpCircle },
    { id: 'cheatsheet', label: 'Reference & Formula Sheets', icon: TrendingUp },
    { id: 'lab_solution', label: 'Lab & Code Solutions', icon: Code2 },
  ];

  return (
    <aside 
      id="main-sidebar-navigation"
      className={`w-full shrink-0 space-y-4 ${
        accessibility.highContrast ? 'text-white' : 'text-slate-800 dark:text-slate-200'
      }`}
      aria-label="Optima Platform Navigation Sidebar"
    >
      {/* Primary Academic Modules Navigation */}
      <div className={`p-2.5 rounded-xl border space-y-1 ${
        accessibility.highContrast 
          ? 'border-white bg-black' 
          : 'bg-white border-slate-200 shadow-xs dark:bg-slate-900 dark:border-slate-800'
      }`}>
        <div className="px-2.5 py-1 text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center justify-between">
          <span>Optima Modules</span>
          <span className="text-[9px] text-indigo-600 dark:text-indigo-400 font-mono">9 Views</span>
        </div>
        <div className="space-y-0.5">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`sidebar-nav-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-left text-xs font-semibold transition-all ${
                  isActive
                    ? accessibility.highContrast
                      ? 'bg-white text-black font-bold'
                      : 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{tab.label}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Course Code Filter */}
      <div className={`p-3 rounded-xl border space-y-2 ${
        accessibility.highContrast 
          ? 'border-white bg-black' 
          : 'bg-white border-slate-200 shadow-xs dark:bg-slate-900 dark:border-slate-800'
      }`}>
        <div className="flex items-center justify-between px-1">
          <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
            Curriculum & OER Filter
          </h3>
          {selectedCourse && (
            <button
              onClick={() => setSelectedCourse(null)}
              className="text-[11px] font-medium text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Reset
            </button>
          )}
        </div>

        <div className="space-y-1">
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
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-bold'
                    : 'text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2 truncate">
                  <span className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-bold ${
                    isSelected 
                      ? 'bg-white/20 text-white' 
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  }`}>
                    {course.code}
                  </span>
                  <span className="truncate text-left text-xs">{course.title}</span>
                </div>
                <span className="text-[10px] opacity-60 shrink-0 ml-1">{course.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Format Filter (Active in Home/Repository Mode) */}
      {activeTab === 'academic_hub' && (
        <div className={`p-3 rounded-xl border space-y-1 ${
          accessibility.highContrast 
            ? 'border-white bg-black' 
            : 'bg-white border-slate-200 shadow-xs dark:bg-slate-900 dark:border-slate-800'
        }`}>
          <h3 className="text-[11px] font-bold text-slate-400 dark:text-slate-500 px-1 py-1 uppercase tracking-wider">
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
                className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors ${
                  isSelected
                    ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-bold'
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

      {/* Student Status & Authenticity Quick Card */}
      <button
        onClick={() => setIsProfileDrawerOpen(true)}
        className="w-full p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs space-y-2 text-left hover:border-indigo-500 transition-all group"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-slate-900 dark:text-slate-100 font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            <span>Student Authenticity</span>
          </div>
          <span className="text-[10px] text-indigo-600 dark:text-indigo-400 group-hover:underline font-bold">
            Portal →
          </span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
          Upload ID or Matric card for Llama Vision verification. Earn +150 reputation points and scholar tier badges.
        </p>
      </button>

    </aside>
  );
};
