import React, { useState } from 'react';
import { 
  BookOpen, 
  Search, 
  Plus, 
  Wifi, 
  WifiOff, 
  Contrast, 
  Users, 
  GraduationCap, 
  Cpu, 
  Bot, 
  Eye, 
  Bell, 
  CheckCircle2,
  Menu,
  X
} from 'lucide-react';
import { AccessibilitySettings } from '../types';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCourse: string | null;
  setSelectedCourse: (course: string | null) => void;
  onOpenUpload: () => void;
  accessibility: AccessibilitySettings;
  setAccessibility: React.Dispatch<React.SetStateAction<AccessibilitySettings>>;
  unreadCount?: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  searchQuery,
  setSearchQuery,
  selectedCourse,
  setSelectedCourse,
  onOpenUpload,
  accessibility,
  setAccessibility,
  unreadCount = 2,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotificationToast, setShowNotificationToast] = useState(false);

  const toggleDataSaver = () => {
    setAccessibility(prev => ({
      ...prev,
      dataSaverMode: !prev.dataSaverMode,
    }));
  };

  const toggleHighContrast = () => {
    setAccessibility(prev => ({
      ...prev,
      highContrast: !prev.highContrast,
    }));
  };

  const navItems = [
    { id: 'hub', label: 'Academic Repository', icon: BookOpen },
    { id: 'sync', label: 'Study Sync', icon: Users },
    { id: 'modernize', label: 'Curriculum AI', icon: Cpu },
    { id: 'assistant', label: 'Theory Tutor', icon: Bot },
    { id: 'accessibility', label: 'Diagram Accessibility', icon: Eye },
  ];

  return (
    <header 
      id="main-navigation-header"
      className={`sticky top-0 z-40 border-b transition-colors ${
        accessibility.highContrast 
          ? 'bg-black text-white border-white' 
          : 'bg-white/95 text-slate-900 border-slate-200 backdrop-blur-xs dark:bg-slate-950/95 dark:text-slate-100 dark:border-slate-800'
      }`}
      role="banner"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-15 gap-4">
          
          {/* Brand Logo & Institutional Tagline */}
          <div className="flex items-center gap-3">
            <button
              id="optima-brand-logo-btn"
              onClick={() => {
                setActiveTab('hub');
                setSelectedCourse(null);
              }}
              className="flex items-center gap-2.5 text-left group focus:outline-none focus:ring-2 focus:ring-slate-900 dark:focus:ring-slate-100 rounded p-1"
              aria-label="Optima Academic Network Home"
            >
              <div className={`w-8 h-8 rounded-md flex items-center justify-center font-bold text-base transition-colors ${
                accessibility.highContrast 
                  ? 'bg-white text-black border border-white' 
                  : 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
              }`}>
                <GraduationCap className="w-4.5 h-4.5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-bold text-base tracking-tight text-slate-900 dark:text-white">OPTIMA</span>
                  <span className="text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.2 rounded border border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    Academic
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-none hidden sm:block">
                  Peer-Verified University Learning Network
                </p>
              </div>
            </button>
          </div>

          {/* Desktop Search Bar */}
          <div className="hidden md:flex flex-1 max-w-md mx-2">
            <div className="relative w-full">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="h-3.5 w-3.5" />
              </div>
              <input
                id="global-academic-search-input"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search course code (e.g. CS301, MATH220), notes, proofs..."
                aria-label="Search academic repository"
                className={`w-full pl-8 pr-16 py-1.5 text-xs rounded-md border transition-colors focus:outline-none focus:ring-1 ${
                  accessibility.highContrast
                    ? 'bg-black text-white border-white placeholder-slate-400 focus:ring-white'
                    : 'bg-slate-50 hover:bg-slate-100/80 text-slate-900 border-slate-200 placeholder-slate-400 focus:bg-white focus:ring-slate-900 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800 dark:placeholder-slate-500 dark:focus:bg-slate-900 dark:focus:ring-slate-100'
                }`}
              />
              {selectedCourse ? (
                <button
                  id="clear-selected-course-btn"
                  onClick={() => setSelectedCourse(null)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200 text-slate-800 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-200"
                  title="Clear active course filter"
                >
                  {selectedCourse} ×
                </button>
              ) : (
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-slate-400 px-1 py-0.5 rounded bg-slate-200/60 dark:bg-slate-800">
                  ⌘K
                </span>
              )}
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main Navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => {
                    setActiveTab(item.id);
                  }}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    isActive
                      ? accessibility.highContrast
                        ? 'bg-white text-black font-bold'
                        : 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : accessibility.highContrast
                        ? 'text-white hover:bg-slate-900 border border-transparent hover:border-white'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-400 dark:hover:text-white dark:hover:bg-slate-900'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Accessibility & Action Controls */}
          <div className="flex items-center gap-2">
            {/* Data Saver / Low Bandwidth Toggle */}
            <button
              id="toggle-data-saver-mode-btn"
              onClick={toggleDataSaver}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium border transition-colors ${
                accessibility.dataSaverMode
                  ? 'bg-emerald-700 text-white border-emerald-600'
                  : accessibility.highContrast
                    ? 'border-white text-white hover:bg-slate-900'
                    : 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
              }`}
              title={accessibility.dataSaverMode ? 'Data Saver Active (Low Bandwidth Mode)' : 'Enable Low-Bandwidth Data Saver Mode'}
              aria-label={accessibility.dataSaverMode ? 'Disable low bandwidth mode' : 'Enable low bandwidth mode'}
              aria-pressed={accessibility.dataSaverMode}
            >
              {accessibility.dataSaverMode ? (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-white" />
                  <span className="font-semibold">Low-Bandwidth</span>
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 text-slate-400" />
                  <span className="hidden sm:inline">Data Saver</span>
                </>
              )}
            </button>

            {/* High Contrast Mode Toggle */}
            <button
              id="toggle-high-contrast-mode-btn"
              onClick={toggleHighContrast}
              className={`p-1.5 rounded-md border transition-colors ${
                accessibility.highContrast
                  ? 'bg-white text-black border-white font-bold'
                  : 'border-slate-200 text-slate-700 bg-white hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-300'
              }`}
              title={accessibility.highContrast ? 'Standard Contrast' : 'High Contrast Mode (WCAG 2.2)'}
              aria-label="Toggle High Contrast Mode"
              aria-pressed={accessibility.highContrast}
            >
              <Contrast className="w-3.5 h-3.5" />
            </button>

            {/* Upload Resource Button */}
            <button
              id="navbar-upload-resource-btn"
              onClick={onOpenUpload}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors shadow-xs ${
                accessibility.highContrast
                  ? 'bg-white text-black border-2 border-white hover:bg-slate-200'
                  : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white'
              }`}
              aria-label="Upload study material for peer verification"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Share Notes</span>
            </button>

            {/* Notifications Bell */}
            <button
              id="notifications-indicator-btn"
              onClick={() => setShowNotificationToast(!showNotificationToast)}
              className="relative p-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
              aria-label="Notifications"
            >
              <Bell className="w-3.5 h-3.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-slate-900 text-white text-[9px] font-bold rounded-full flex items-center justify-center dark:bg-white dark:text-slate-900">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Mobile menu toggle */}
            <button
              id="mobile-nav-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-md border border-slate-200 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-300"
              aria-label="Toggle Navigation Menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>

        </div>

        {/* Mobile search bar if mobile */}
        <div className="md:hidden py-2 border-t border-slate-200 dark:border-slate-800">
          <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="h-3.5 w-3.5" />
            </div>
            <input
              id="mobile-academic-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search course code (e.g. CS301, MATH220)..."
              className="w-full pl-8 pr-8 py-1.5 text-xs rounded-md border bg-slate-50 text-slate-900 border-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800"
            />
            {selectedCourse && (
              <button
                onClick={() => setSelectedCourse(null)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-semibold px-1 py-0.5 rounded bg-slate-200 text-slate-800"
              >
                {selectedCourse} ×
              </button>
            )}
          </div>
        </div>

        {/* Mobile navigation links drawer */}
        {mobileMenuOpen && (
          <nav className="lg:hidden py-2 border-t border-slate-200 dark:border-slate-800 space-y-1" aria-label="Mobile Navigation">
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
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-medium ${
                    isActive
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-900'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        )}

        {/* Notifications Toast */}
        {showNotificationToast && (
          <div className="absolute right-4 top-15 w-80 p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-lg z-50 text-xs space-y-2">
            <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-slate-100 pb-1.5 border-b border-slate-100 dark:border-slate-800">
              <span className="flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                Academic Updates
              </span>
              <button 
                onClick={() => setShowNotificationToast(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                ×
              </button>
            </div>
            <div className="p-2 rounded bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 flex items-start gap-2 border border-slate-200/60 dark:border-slate-700/60">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.2" />
              <div>
                <p className="font-semibold text-xs">CS440 Raft Note Verified</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Awarded Peer Verified badge by automated rigor scanner.</p>
              </div>
            </div>
            <div className="p-2 rounded bg-slate-50 dark:bg-slate-800/80 text-slate-800 dark:text-slate-200 flex items-start gap-2 border border-slate-200/60 dark:border-slate-700/60">
              <Users className="w-4 h-4 text-slate-700 shrink-0 mt-0.2" />
              <div>
                <p className="font-semibold text-xs">New Study Sync Match</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Marcus Vance (96% Django synergy) requested to collaborate.</p>
              </div>
            </div>
          </div>
        )}

      </div>
    </header>
  );
};
