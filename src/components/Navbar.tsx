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
  User, 
  Award, 
  Flame, 
  Eye,
  ShieldCheck,
  WifiOff,
  Wifi
} from 'lucide-react';
import { AccessibilitySettings, NavigationTab } from '../types';
import { useAuth, getReputationTier } from '../lib/AuthContext';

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

  const { profile, setIsProfileDrawerOpen, setIsAuthModalOpen } = useAuth();
  const tier = getReputationTier(profile.reputationPoints || 450);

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

  // Top Navigation Bar routes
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
      className={`sticky top-0 z-40 border-b transition-colors shadow-xs ${
        accessibility.highContrast 
          ? 'bg-black text-white border-white' 
          : 'bg-white/95 text-slate-900 border-slate-200 backdrop-blur-md dark:bg-slate-950/95 dark:text-slate-100 dark:border-slate-800'
      }`}
      role="banner"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          
          {/* Brand Logo */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              id="optima-brand-logo-btn"
              onClick={() => {
                setActiveTab('academic_hub');
                setSelectedCourse(null);
              }}
              className="flex items-center gap-2 text-left group focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-100 rounded-lg p-1"
              aria-label="Optima Academic Network Home"
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-colors shadow-xs ${
                accessibility.highContrast 
                  ? 'bg-white text-black border border-white' 
                  : 'bg-indigo-600 text-white dark:bg-indigo-500'
              }`}>
                <GraduationCap className="w-4 h-4" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white leading-none">OPTIMA</span>
                  <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">🇳🇬 NG</span>
                </div>
                <span className="text-[9px] font-medium text-slate-400">Academic Network</span>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Bar - Clean Single Page View Isolation */}
          <nav className="hidden xl:flex items-center gap-1 overflow-x-auto py-1" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? accessibility.highContrast
                        ? 'bg-white text-black font-bold'
                        : 'bg-indigo-600 text-white shadow-xs'
                      : accessibility.highContrast
                        ? 'text-white hover:bg-slate-900 border border-transparent hover:border-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-900'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.badge && !isActive && (
                    <span className="text-[9px] font-extrabold px-1 rounded bg-red-500 text-white">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Right Action Controls: Search, Data Saver, Contrast, Share Notes & User Profile Avatar Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            
            {/* Search Input (Desktop) */}
            <div className="relative hidden lg:block w-36">
              <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
                <Search className="h-3 w-3" />
              </div>
              <input
                id="global-academic-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search..."
                aria-label="Search academic repository"
                className={`w-full pl-7 pr-2 py-1 text-xs rounded-lg border transition-colors focus:outline-none focus:ring-1 ${
                  accessibility.highContrast
                    ? 'bg-black text-white border-white placeholder-slate-400 focus:ring-white'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-900 border-slate-200 placeholder-slate-400 focus:bg-white focus:ring-indigo-600 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800 dark:placeholder-slate-500'
                }`}
              />
            </div>

            {/* Low-Bandwidth Data Saver Toggle (Nigerian mobile network optimization) */}
            <button
              id="toggle-data-saver-btn"
              onClick={toggleDataSaver}
              className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors ${
                accessibility.dataSaverMode
                  ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                  : 'border-slate-200 text-slate-600 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
              }`}
              title={accessibility.dataSaverMode ? 'Data Saver Active (Low Bandwidth Mode)' : 'Standard High-Speed Mode'}
              aria-label="Toggle Data Saver Low Bandwidth Mode"
            >
              {accessibility.dataSaverMode ? <WifiOff className="w-3.5 h-3.5" /> : <Wifi className="w-3.5 h-3.5" />}
              <span className="hidden md:inline text-[11px]">
                {accessibility.dataSaverMode ? 'Data Saver' : 'Saver'}
              </span>
            </button>

            {/* High Contrast Mode Toggle (WCAG 2.2) */}
            <button
              id="toggle-high-contrast-mode-btn"
              onClick={toggleHighContrast}
              className={`p-1.5 rounded-lg border transition-colors ${
                accessibility.highContrast
                  ? 'bg-white text-black border-white font-bold'
                  : 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
              }`}
              title={accessibility.highContrast ? 'Standard Contrast' : 'High Contrast Mode (WCAG 2.2)'}
              aria-label="Toggle High Contrast Mode"
            >
              <Contrast className="w-3.5 h-3.5" />
            </button>

            {/* Share Public Material Button */}
            <button
              id="navbar-upload-resource-btn"
              onClick={triggerUpload}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-colors shadow-xs ${
                accessibility.highContrast
                  ? 'bg-white text-black border border-white hover:bg-slate-200'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white'
              }`}
              aria-label="Upload study material for public feed"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Share Material</span>
            </button>

            {/* User Avatar Button -> Opens Sidebar User Profile Menu */}
            <button
              id="nav-user-avatar-profile-btn"
              onClick={() => setIsProfileDrawerOpen(true)}
              className="flex items-center gap-1.5 p-1 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-500 bg-white dark:bg-slate-900 transition-all hover:scale-105"
              aria-label="Open User Profile Menu & Authenticity Portal"
              title="Click to view Account & Student Authenticity Portal"
            >
              <div className="relative">
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-lg object-cover"
                />
                {profile.authenticityStatus === 'verified' && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-500 border border-white rounded-full" />
                )}
              </div>
              <div className="hidden sm:flex flex-col text-left pr-1">
                <span className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight truncate max-w-[80px]">
                  {profile.name}
                </span>
                <span className="text-[9px] font-mono text-indigo-600 dark:text-indigo-400 leading-none">
                  {profile.reputationPoints} pts
                </span>
              </div>
            </button>

            {/* Mobile Hamburger Menu Toggle */}
            <button
              id="mobile-nav-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

          </div>

        </div>

        {/* Mobile Navigation Drawer / Dropdown */}
        {mobileMenuOpen && (
          <div className="xl:hidden py-3 border-t border-slate-200 dark:border-slate-800 space-y-1">
            <div className="grid grid-cols-2 gap-1 pb-2">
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
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </header>
  );
};
