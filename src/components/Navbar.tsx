import React, { useState } from 'react';
import {
  Home,
  Search,
  Plus,
  Contrast,
  Users,
  GraduationCap,
  Cpu,
  Bot,
  Menu,
  X,
  Activity,
  Video,
  MessageSquare,
  Building2,
  Eye,
  WifiOff,
  Wifi,
  Sun,
  Moon,
  Monitor
} from 'lucide-react';
import { AccessibilitySettings, NavigationTab } from '../types';
import { useAuth, getReputationTier } from '../lib/AuthContext';
import { useTheme } from '../lib/ThemeContext';

interface NavbarProps {
  activeTab: NavigationTab;
  setActiveTab: (tab: NavigationTab) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCourse?: string | null;
  setSelectedCourse?: (course: string | null) => void;
  onOpenUpload?: () => void;
  onOpenUploadModal?: () => void;
  accessibility: AccessibilitySettings;
  setAccessibility: React.Dispatch<React.SetStateAction<AccessibilitySettings>>;
  unreadCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  setSelectedCourse = (_course: string | null = null) => {},
  onOpenUpload,
  onOpenUploadModal,
  accessibility,
  setAccessibility,
}) => {
  const triggerUpload = onOpenUpload || onOpenUploadModal || (() => {});
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const { profile, setIsProfileDrawerOpen } = useAuth();
  const tier = getReputationTier(profile.reputationPoints || 450);
  const { mode: themeMode, resolvedTheme, cycleMode } = useTheme();

  // Light -> Dark -> Follow System -> Light. The icon shows the *current* mode,
  // and 'system' is distinguished from an explicit choice by the monitor glyph.
  const ThemeIcon = themeMode === 'system' ? Monitor : themeMode === 'dark' ? Moon : Sun;
  const themeLabel =
    themeMode === 'system'
      ? `Following system theme (currently ${resolvedTheme})`
      : themeMode === 'dark'
        ? 'Dark mode'
        : 'Light mode';

  const toggleHighContrast = () => {
    setAccessibility(prev => ({
      ...prev,
      highContrast: !prev.highContrast,
    }));
  };

  const toggleDataSaver = () => {
    setAccessibility(prev => ({
      ...prev,
      dataSaverMode: !prev.dataSaverMode,
    }));
  };

  // The 9 isolated platform views. Rendered as icon-only rail buttons that
  // reveal their label only once selected (keeps the bar calm at 9 modules).
  const navItems: { id: NavigationTab; label: string; icon: any; badge?: string }[] = [
    { id: 'academic_hub', label: 'Home', icon: Home },
    { id: 'academic_reels', label: 'EduReels', icon: Video, badge: 'Live' },
    { id: 'interactive_sandbox', label: 'Simulation Lab', icon: Activity },
    { id: 'university_network', label: 'Campus Network', icon: Building2 },
    { id: 'study_chat', label: 'Peer Chat', icon: MessageSquare },
    { id: 'study_sync', label: 'Study Sync', icon: Users },
    { id: 'curriculum_modernizer', label: 'Curriculum AI', icon: Cpu },
    { id: 'ai_assistant', label: 'Theory Tutor', icon: Bot },
    { id: 'diagram_accessibility', label: 'Diagram Accessibility', icon: Eye },
  ];

  return (
    <header
      id="main-navigation-header"
      className={`sticky top-0 z-40 border-b transition-colors ${
        accessibility.highContrast
          ? 'bg-black text-white border-white'
          : 'bg-white/80 text-slate-900 border-slate-200/80 backdrop-blur-xl shadow-sm shadow-slate-900/5 dark:bg-slate-950/80 dark:text-slate-100 dark:border-slate-800/80'
      }`}
      role="banner"
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5">
        <div className="flex items-center justify-between h-16 gap-3">

          {/* Brand Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              id="optima-brand-logo-btn"
              onClick={() => {
                setActiveTab('academic_hub');
                setSelectedCourse(null);
              }}
              className="flex items-center gap-2.5 text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl p-1"
              aria-label="Optima Academic Network Home"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center transition-transform group-hover:scale-105 ${
                accessibility.highContrast
                  ? 'bg-white text-black border border-white'
                  : 'bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-lg shadow-indigo-500/30'
              }`}>
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="hidden sm:flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className={`font-extrabold text-[15px] tracking-tight leading-none ${
                    accessibility.highContrast
                      ? 'text-white'
                      : 'bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-indigo-400 dark:to-violet-400'
                  }`}>
                    OPTIMA
                  </span>
                  <span className="text-[9px] font-bold px-1.5 py-px rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                    🇳🇬 NG
                  </span>
                </div>
                <span className="text-[9px] font-medium text-slate-400 tracking-wide">Academic Network</span>
              </div>
            </button>
          </div>

          {/* ===== Icon-only module rail. Label expands only for the active view. ===== */}
          <nav
            className={`hidden lg:flex items-center gap-1 p-1 rounded-2xl ${
              accessibility.highContrast
                ? 'border border-white'
                : 'bg-slate-100/70 dark:bg-slate-900/70'
            }`}
            aria-label="Main Navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`group relative flex items-center justify-center h-10 rounded-xl font-bold transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isActive
                      ? accessibility.highContrast
                        ? 'bg-white text-black px-3.5'
                        : 'bg-white text-indigo-600 px-3.5 shadow-md shadow-indigo-500/10 dark:bg-slate-800 dark:text-indigo-400'
                      : accessibility.highContrast
                        ? 'text-white hover:bg-slate-800 w-10'
                        : 'text-slate-500 hover:text-indigo-600 hover:bg-white/80 w-10 dark:text-slate-400 dark:hover:text-indigo-400 dark:hover:bg-slate-800/80'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                  aria-label={item.label}
                  title={item.label}
                >
                  <span className="relative shrink-0 flex items-center justify-center">
                    <Icon className="w-[18px] h-[18px]" strokeWidth={isActive ? 2.6 : 2} />
                    {/* Unread/live dot stays visible while collapsed */}
                    {item.badge && !isActive && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-red-500 ring-2 ring-slate-100 dark:ring-slate-900" />
                    )}
                  </span>

                  {/* Label: revealed only when this module is the selected view */}
                  <span
                    className={`overflow-hidden whitespace-nowrap text-[12.5px] transition-all duration-300 ease-out ${
                      isActive ? 'max-w-[170px] opacity-100 ml-2' : 'max-w-0 opacity-0 ml-0'
                    }`}
                  >
                    {item.label}
                  </span>

                  {/* Hover tooltip so collapsed icons stay discoverable */}
                  {!isActive && (
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute top-full mt-2 left-1/2 -translate-x-1/2 z-50 px-2 py-1 rounded-md bg-slate-900 text-white text-[11px] font-semibold whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 shadow-lg dark:bg-slate-700"
                    >
                      {item.label}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 shrink-0">

            {/* Search Input (Desktop) */}
            <div className="relative hidden xl:block w-40">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="h-3.5 w-3.5" />
              </div>
              <input
                id="global-academic-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Optima..."
                aria-label="Search academic repository"
                className={`w-full pl-8 pr-3 py-2 text-xs font-medium rounded-full border transition-all focus:outline-none focus:ring-2 focus:w-full ${
                  accessibility.highContrast
                    ? 'bg-black text-white border-white placeholder-slate-400 focus:ring-white'
                    : 'bg-slate-100/80 hover:bg-slate-100 text-slate-900 border-transparent placeholder-slate-400 focus:bg-white focus:ring-indigo-500/40 focus:border-indigo-300 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800 dark:placeholder-slate-500'
                }`}
              />
            </div>

            {/* Light / Dark / Follow-System Theme Toggle */}
            <button
              id="toggle-theme-btn"
              onClick={cycleMode}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                accessibility.highContrast
                  ? 'border border-white text-white hover:bg-slate-800'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              title={`${themeLabel} — click to change`}
              aria-label={`Change theme. Current: ${themeLabel}`}
            >
              <ThemeIcon className="w-4 h-4" />
            </button>

            {/* Low-Bandwidth Data Saver Toggle */}
            <button
              id="toggle-data-saver-btn"
              onClick={toggleDataSaver}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                accessibility.dataSaverMode
                  ? 'bg-amber-400 text-slate-900 shadow-md shadow-amber-500/30'
                  : accessibility.highContrast
                    ? 'border border-white text-white hover:bg-slate-800'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              title={accessibility.dataSaverMode ? 'Data Saver Active (Low Bandwidth Mode)' : 'Standard High-Speed Mode'}
              aria-label="Toggle Data Saver Low Bandwidth Mode"
              aria-pressed={accessibility.dataSaverMode}
            >
              {accessibility.dataSaverMode ? <WifiOff className="w-4 h-4" /> : <Wifi className="w-4 h-4" />}
            </button>

            {/* High Contrast Mode Toggle (WCAG 2.2) */}
            <button
              id="toggle-high-contrast-mode-btn"
              onClick={toggleHighContrast}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                accessibility.highContrast
                  ? 'bg-white text-black font-bold'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
              title={accessibility.highContrast ? 'Standard Contrast' : 'High Contrast Mode (WCAG 2.2)'}
              aria-label="Toggle High Contrast Mode"
              aria-pressed={accessibility.highContrast}
            >
              <Contrast className="w-4 h-4" />
            </button>

            {/* Share Public Material Button */}
            <button
              id="navbar-upload-resource-btn"
              onClick={triggerUpload}
              className={`flex items-center gap-1.5 h-9 px-3 sm:px-3.5 rounded-full text-xs font-bold transition-all hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                accessibility.highContrast
                  ? 'bg-white text-black border border-white hover:bg-slate-200'
                  : 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/25'
              }`}
              aria-label="Upload study material for public feed"
            >
              <Plus className="w-4 h-4" strokeWidth={2.8} />
              <span className="hidden sm:inline">Share</span>
            </button>

            {/* User Avatar Button -> Opens Sidebar User Profile Menu */}
            <button
              id="nav-user-avatar-profile-btn"
              onClick={() => setIsProfileDrawerOpen(true)}
              className="flex items-center gap-2 p-0.5 pr-0.5 sm:pr-2.5 rounded-full transition-all hover:bg-slate-100 dark:hover:bg-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              aria-label="Open User Profile Menu & Authenticity Portal"
              title="Account & Student Authenticity Portal"
            >
              <div className="relative shrink-0">
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/30"
                />
                {profile.authenticityStatus === 'verified' && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-950 rounded-full" />
                )}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[80px]">
                  {profile.name}
                </span>
                <span className={`text-[9px] font-bold leading-none px-1.5 py-px rounded-full ${tier.badgeColor}`}>
                  {profile.reputationPoints} pts
                </span>
              </div>
            </button>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              id="mobile-nav-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden w-9 h-9 rounded-full flex items-center justify-center bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

          </div>

        </div>

        {/* Mobile Navigation Drawer: labels always shown here (no hover on touch) */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-3 border-t border-slate-200 dark:border-slate-800">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20'
                        : 'text-slate-700 bg-slate-50 hover:bg-slate-100 dark:text-slate-300 dark:bg-slate-900 dark:hover:bg-slate-800'
                    }`}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                    {item.badge && !isActive && (
                      <span className="ml-auto w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Mobile search */}
            <div className="relative mt-2.5 xl:hidden">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="h-3.5 w-3.5" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes, courses, peers..."
                aria-label="Search academic repository"
                className="w-full pl-8 pr-3 py-2 text-xs font-medium rounded-full bg-slate-100 text-slate-900 border border-transparent placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800"
              />
            </div>
          </div>
        )}

      </div>
    </header>
  );
};
