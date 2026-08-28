import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  Users, 
  BookOpen, 
  MessageSquare, 
  Globe, 
  Sparkles, 
  Search, 
  GraduationCap, 
  ArrowRight, 
  Share2, 
  CheckCircle2, 
  Filter,
  Plus,
  Compass,
  MapPin,
  ExternalLink,
  X
} from 'lucide-react';
import { useAuth } from '../../lib/AuthContext';
import { AccessibilitySettings, UniversityHubInfo } from '../../types';

interface UniversityNetworkProps {
  onNavigateToChat: (topicOrRoom?: string) => void;
  onFilterResourcesByUniversity: (universityName: string) => void;
  accessibility: AccessibilitySettings;
}

const GLOBAL_UNIVERSITIES: UniversityHubInfo[] = [
  {
    id: 'mit',
    name: 'Massachusetts Institute of Technology (MIT)',
    shortCode: 'MIT',
    country: 'United States',
    city: 'Cambridge, MA',
    studentCount: 3420,
    verifiedNotesCount: 428,
    topCourses: ['6.006 Algorithms', '18.06 Linear Algebra', '6.033 Computer Systems', '8.01 Classical Mechanics'],
    activeDiscussionsCount: 84,
    colors: {
      primary: '#A31F34',
      badgeBg: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900',
      badgeText: 'text-red-700 dark:text-red-300'
    }
  },
  {
    id: 'harvard',
    name: 'Harvard University',
    shortCode: 'Harvard',
    country: 'United States',
    city: 'Cambridge, MA',
    studentCount: 2890,
    verifiedNotesCount: 312,
    topCourses: ['CS50x Intro to CS', 'Stat 110 Probability', 'Math 21a Multivariable Calculus', 'Econ 1010a'],
    activeDiscussionsCount: 62,
    colors: {
      primary: '#A51C30',
      badgeBg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900',
      badgeText: 'text-rose-700 dark:text-rose-300'
    }
  },
  {
    id: 'stanford',
    name: 'Stanford University',
    shortCode: 'Stanford',
    country: 'United States',
    city: 'Stanford, CA',
    studentCount: 3150,
    verifiedNotesCount: 389,
    topCourses: ['CS229 Machine Learning', 'CS106B Programming Abstractions', 'CS144 Networking', 'EE263 Linear Dynamical Systems'],
    activeDiscussionsCount: 95,
    colors: {
      primary: '#8C1515',
      badgeBg: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900',
      badgeText: 'text-red-700 dark:text-red-300'
    }
  },
  {
    id: 'berkeley',
    name: 'University of California, Berkeley (UC Berkeley)',
    shortCode: 'UC Berkeley',
    country: 'United States',
    city: 'Berkeley, CA',
    studentCount: 3600,
    verifiedNotesCount: 410,
    topCourses: ['CS 61A Structure of Programs', 'CS 61B Data Structures', 'CS 162 Operating Systems', 'EECS 126 Random Processes'],
    activeDiscussionsCount: 112,
    colors: {
      primary: '#003262',
      badgeBg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900',
      badgeText: 'text-blue-700 dark:text-blue-300'
    }
  },
  {
    id: 'oxford',
    name: 'University of Oxford',
    shortCode: 'Oxford',
    country: 'United Kingdom',
    city: 'Oxford',
    studentCount: 2410,
    verifiedNotesCount: 275,
    topCourses: ['Design & Analysis of Algorithms', 'Discrete Mathematics', 'Quantum Computation', 'Ethics in AI'],
    activeDiscussionsCount: 51,
    colors: {
      primary: '#002147',
      badgeBg: 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-900',
      badgeText: 'text-sky-700 dark:text-sky-300'
    }
  },
  {
    id: 'cambridge',
    name: 'University of Cambridge',
    shortCode: 'Cambridge',
    country: 'United Kingdom',
    city: 'Cambridge',
    studentCount: 2280,
    verifiedNotesCount: 260,
    topCourses: ['Part IA Foundations of CS', 'Tripos Part IB Concurrent Systems', 'Advanced Algorithms', 'Category Theory'],
    activeDiscussionsCount: 47,
    colors: {
      primary: '#A3C1AD',
      badgeBg: 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900',
      badgeText: 'text-teal-700 dark:text-teal-300'
    }
  },
  {
    id: 'cmu',
    name: 'Carnegie Mellon University (CMU)',
    shortCode: 'CMU',
    country: 'United States',
    city: 'Pittsburgh, PA',
    studentCount: 2750,
    verifiedNotesCount: 395,
    topCourses: ['15-213 Computer Systems', '15-445 Database Systems', '15-451 Algorithms', '10-701 Machine Learning'],
    activeDiscussionsCount: 88,
    colors: {
      primary: '#C41230',
      badgeBg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900',
      badgeText: 'text-rose-700 dark:text-rose-300'
    }
  },
  {
    id: 'ethz',
    name: 'ETH Zurich (Swiss Federal Institute of Technology)',
    shortCode: 'ETH Zurich',
    country: 'Switzerland',
    city: 'Zurich',
    studentCount: 2190,
    verifiedNotesCount: 240,
    topCourses: ['Algorithms & Probability', 'Systems Programming in C++', 'Parallel Programming', 'Robotics & Control'],
    activeDiscussionsCount: 43,
    colors: {
      primary: '#1F407A',
      badgeBg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900',
      badgeText: 'text-indigo-700 dark:text-indigo-300'
    }
  },
  {
    id: 'nus',
    name: 'National University of Singapore (NUS)',
    shortCode: 'NUS',
    country: 'Singapore',
    city: 'Singapore',
    studentCount: 2600,
    verifiedNotesCount: 305,
    topCourses: ['CS2040 Data Structures & Algorithms', 'CS3216 Software Engineering', 'CS2105 Computer Networks', 'MA1521 Calculus for Computing'],
    activeDiscussionsCount: 68,
    colors: {
      primary: '#EF7C00',
      badgeBg: 'bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-900',
      badgeText: 'text-orange-700 dark:text-orange-300'
    }
  },
  {
    id: 'toronto',
    name: 'University of Toronto (U of T)',
    shortCode: 'U of T',
    country: 'Canada',
    city: 'Toronto, ON',
    studentCount: 3200,
    verifiedNotesCount: 340,
    topCourses: ['CSC209 Systems Programming', 'CSC373 Algorithm Design', 'CSC311 Intro to Machine Learning', 'MAT223 Linear Algebra'],
    activeDiscussionsCount: 79,
    colors: {
      primary: '#002A5C',
      badgeBg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900',
      badgeText: 'text-blue-700 dark:text-blue-300'
    }
  },
  {
    id: 'iitb',
    name: 'Indian Institute of Technology Bombay (IIT Bombay)',
    shortCode: 'IIT Bombay',
    country: 'India',
    city: 'Mumbai',
    studentCount: 2950,
    verifiedNotesCount: 320,
    topCourses: ['CS 213 Data Structures', 'CS 305 Computer Networks', 'MA 105 Calculus', 'EE 224 Digital Systems'],
    activeDiscussionsCount: 89,
    colors: {
      primary: '#005696',
      badgeBg: 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-900',
      badgeText: 'text-sky-700 dark:text-sky-300'
    }
  },
  {
    id: 'unilag',
    name: 'University of Lagos (UNILAG)',
    shortCode: 'UNILAG',
    country: 'Nigeria',
    city: 'Akoka, Lagos',
    studentCount: 2850,
    verifiedNotesCount: 310,
    topCourses: ['CSC 301 Object Oriented Design', 'CSC 411 Software Engineering', 'MAT 201 Real Analysis', 'MEG 201 Engineering Mechanics'],
    activeDiscussionsCount: 64,
    colors: {
      primary: '#990000',
      badgeBg: 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900',
      badgeText: 'text-red-700 dark:text-red-300'
    }
  },
  {
    id: 'ui',
    name: 'University of Ibadan (UI)',
    shortCode: 'UI',
    country: 'Nigeria',
    city: 'Ibadan, Oyo State',
    studentCount: 2600,
    verifiedNotesCount: 280,
    topCourses: ['CSC 331 Algorithms & Complexity', 'MAT 341 Abstract Algebra', 'PHY 201 Analytical Mechanics', 'CHE 211 Organic Chemistry'],
    activeDiscussionsCount: 58,
    colors: {
      primary: '#0B3B60',
      badgeBg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-900',
      badgeText: 'text-blue-700 dark:text-blue-300'
    }
  },
  {
    id: 'oau',
    name: 'Obafemi Awolowo University (OAU)',
    shortCode: 'OAU',
    country: 'Nigeria',
    city: 'Ile-Ife, Osun State',
    studentCount: 2900,
    verifiedNotesCount: 320,
    topCourses: ['CSC 201 Computer Programming', 'CPE 305 Digital Logic & Microprocessors', 'MTH 201 Mathematical Methods', 'EEE 301 Circuit Theory'],
    activeDiscussionsCount: 72,
    colors: {
      primary: '#002B49',
      badgeBg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900',
      badgeText: 'text-indigo-700 dark:text-indigo-300'
    }
  },
  {
    id: 'covenant',
    name: 'Covenant University (CU)',
    shortCode: 'Covenant',
    country: 'Nigeria',
    city: 'Ota, Ogun State',
    studentCount: 2400,
    verifiedNotesCount: 295,
    topCourses: ['CIS 312 Database Systems', 'CIS 422 Artificial Intelligence', 'EIE 311 Signals & Systems', 'MAT 211 Differential Equations'],
    activeDiscussionsCount: 65,
    colors: {
      primary: '#5C1D24',
      badgeBg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900',
      badgeText: 'text-rose-700 dark:text-rose-300'
    }
  },
  {
    id: 'abu',
    name: 'Ahmadu Bello University (ABU)',
    shortCode: 'ABU',
    country: 'Nigeria',
    city: 'Zaria, Kaduna State',
    studentCount: 2700,
    verifiedNotesCount: 260,
    topCourses: ['COSC 303 Operating Systems', 'MATH 203 Linear Algebra', 'COEN 301 Computer Architecture', 'STAT 201 Probability Theory'],
    activeDiscussionsCount: 49,
    colors: {
      primary: '#006400',
      badgeBg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900',
      badgeText: 'text-emerald-700 dark:text-emerald-300'
    }
  },
  {
    id: 'fuez',
    name: 'Federal University of Education, Zaria (FUEZ)',
    shortCode: 'FUEZ',
    country: 'Nigeria',
    city: 'Zaria, Kaduna State',
    studentCount: 1850,
    verifiedNotesCount: 142,
    topCourses: ['EDU 301 Educational Psychology', 'CSC 201 Computer Studies', 'MTH 201 Mathematics Education', 'GST 203 Communication Skills'],
    activeDiscussionsCount: 38,
    colors: {
      primary: '#0F766E',
      badgeBg: 'bg-teal-50 dark:bg-teal-950/40 border-teal-200 dark:border-teal-900',
      badgeText: 'text-teal-700 dark:text-teal-300'
    }
  },
  {
    id: 'kadpoly',
    name: 'Kaduna State Polytechnic (KADPOLY)',
    shortCode: 'KADPOLY',
    country: 'Nigeria',
    city: 'Kaduna, Kaduna State',
    studentCount: 2100,
    verifiedNotesCount: 156,
    topCourses: ['CSC 305 Data Structures', 'EEE 213 Circuit Theory', 'MTH 205 Applied Mathematics', 'BUS 204 Entrepreneurship'],
    activeDiscussionsCount: 44,
    colors: {
      primary: '#B45309',
      badgeBg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-900',
      badgeText: 'text-amber-700 dark:text-amber-300'
    }
  },
  {
    id: 'futa',
    name: 'Federal University of Technology Akure (FUTA)',
    shortCode: 'FUTA',
    country: 'Nigeria',
    city: 'Akure, Ondo State',
    studentCount: 2350,
    verifiedNotesCount: 245,
    topCourses: ['CSC 307 Software Engineering', 'MTS 201 Mathematical Methods', 'PHY 205 Thermal Physics', 'EEE 201 Applied Electricity'],
    activeDiscussionsCount: 52,
    colors: {
      primary: '#003366',
      badgeBg: 'bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-900',
      badgeText: 'text-sky-700 dark:text-sky-300'
    }
  },
  {
    id: 'unn',
    name: 'University of Nigeria, Nsukka (UNN)',
    shortCode: 'UNN',
    country: 'Nigeria',
    city: 'Nsukka, Enugu State',
    studentCount: 2500,
    verifiedNotesCount: 270,
    topCourses: ['COS 301 Data Structures', 'MTH 211 Mathematical Analysis', 'ECE 311 Electric Circuits', 'CED 341 Entrepreneurial Studies'],
    activeDiscussionsCount: 55,
    colors: {
      primary: '#004225',
      badgeBg: 'bg-green-50 dark:bg-green-950/40 border-green-200 dark:border-green-900',
      badgeText: 'text-green-700 dark:text-green-300'
    }
  }
];

export const UniversityNetwork: React.FC<UniversityNetworkProps> = ({
  onNavigateToChat,
  onFilterResourcesByUniversity,
  accessibility
}) => {
  const { profile, setIsEditProfileOpen } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'my_university' | 'global'>('all');
  const [showCommunityModal, setShowCommunityModal] = useState(false);
  const [communityName, setCommunityName] = useState('');
  const [communityCity, setCommunityCity] = useState('');
  const [communityDescription, setCommunityDescription] = useState('');
  const [communityCreated, setCommunityCreated] = useState<string | null>(null);
  const [customCommunities, setCustomCommunities] = useState<UniversityHubInfo[]>([]);

  const handleCreateCommunity = (event: React.FormEvent) => {
    event.preventDefault();
    if (!communityName.trim() || !communityCity.trim()) return;
    const customCommunity: UniversityHubInfo = {
      id: `community-${Date.now()}`,
      name: communityName.trim(),
      shortCode: communityName.trim().slice(0, 8).toUpperCase(),
      country: 'Nigeria',
      city: communityCity.trim(),
      studentCount: 1,
      verifiedNotesCount: 0,
      topCourses: communityDescription.trim() ? [communityDescription.trim()] : ['New campus discussion hub'],
      activeDiscussionsCount: 1,
      colors: {
        primary: '#4F46E5',
        badgeBg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900',
        badgeText: 'text-indigo-700 dark:text-indigo-300'
      }
    };
    setCustomCommunities((current) => [customCommunity, ...current]);
    setCommunityCreated(communityName.trim());
    setCommunityName('');
    setCommunityCity('');
    setCommunityDescription('');
    setShowCommunityModal(false);
  };

  const myUniversityInfo = useMemo(() => {
    return GLOBAL_UNIVERSITIES.find(u => 
      u.shortCode.toLowerCase() === profile.university.toLowerCase() ||
      u.name.toLowerCase().includes(profile.university.toLowerCase()) ||
      profile.university.toLowerCase().includes(u.shortCode.toLowerCase())
    ) || {
      id: 'custom-uni',
      name: profile.university,
      shortCode: profile.university,
      country: 'Global Institution',
      studentCount: 1420,
      verifiedNotesCount: 118,
      topCourses: ['Core Curriculum & Labs', 'Problem Solutions', 'Exam Prep'],
      activeDiscussionsCount: 36,
      colors: {
        primary: '#4F46E5',
        badgeBg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900',
        badgeText: 'text-indigo-700 dark:text-indigo-300'
      }
    };
  }, [profile.university]);

  const filteredUniversities = useMemo(() => {
    return [...customCommunities, ...GLOBAL_UNIVERSITIES].filter(u => {
      if (selectedFilter === 'my_university') {
        return u.shortCode.toLowerCase() === profile.university.toLowerCase() ||
               u.name.toLowerCase().includes(profile.university.toLowerCase());
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return u.name.toLowerCase().includes(q) ||
             u.shortCode.toLowerCase().includes(q) ||
             u.country.toLowerCase().includes(q) ||
             u.topCourses.some(c => c.toLowerCase().includes(q));
    });
  }, [searchQuery, selectedFilter, profile.university, customCommunities]);

  return (
    <div className="space-y-6" id="university-network-container">
      {/* Hero / University Hub Banner */}
      <div className={`p-6 rounded-2xl border ${
        accessibility.highContrast 
          ? 'bg-black text-white border-2 border-white' 
          : 'bg-gradient-to-r from-indigo-900 via-slate-900 to-slate-900 text-white shadow-xl border-slate-800'
      }`}>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 text-xs font-bold">
              <Globe className="w-3.5 h-3.5" />
              <span>Opitam Cross-University Academic Network</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Connect Across Campuses & Inside Your University
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Collaborate directly with classmates enrolled in your exact courses or exchange exam solvers, research notes, and topic clarity with students worldwide.
            </p>
          </div>

          {/* Current User University Badge */}
          <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20 text-white space-y-3 w-full lg:w-80 shrink-0">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                <span>Your Enrolled Campus</span>
              </span>
              <button
                id="edit-uni-badge-btn"
                onClick={() => setIsEditProfileOpen(true)}
                className="text-[11px] text-indigo-200 hover:text-white underline font-semibold"
              >
                Change Campus
              </button>
            </div>
            <div>
              <h3 className="text-base font-bold truncate">{profile.university}</h3>
              <p className="text-xs text-slate-300 truncate">{profile.department || 'Department of EECS'} • {profile.academicYear}</p>
            </div>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
              <button
                id="open-my-uni-chat-btn"
                onClick={() => onNavigateToChat(profile.university)}
                className="flex-1 py-1.5 px-3 rounded-lg bg-indigo-500 hover:bg-indigo-600 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Campus Chat</span>
              </button>
              <button
                id="filter-my-uni-notes-btn"
                onClick={() => onFilterResourcesByUniversity(profile.university)}
                className="flex-1 py-1.5 px-3 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-colors"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Our Notes</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Control Bar: Filter Tabs & Search */}
      <div className={`p-3 rounded-xl border flex flex-col md:flex-row items-center justify-between gap-3 ${
        accessibility.highContrast 
          ? 'bg-black text-white border-2 border-white' 
          : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
      }`}>
        <div className="flex items-center gap-1.5 w-full md:w-auto">
          <button
            id="filter-all-universities-btn"
            onClick={() => setSelectedFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              selectedFilter === 'all'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>All Global Institutions ({GLOBAL_UNIVERSITIES.length})</span>
          </button>

          <button
            id="filter-my-university-tab-btn"
            onClick={() => setSelectedFilter('my_university')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              selectedFilter === 'my_university'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            <span>My Campus Only ({profile.university})</span>
          </button>
        </div>

        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="search-university-input"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search university, country, or course code..."
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <button type="button" onClick={() => setShowCommunityModal(true)} className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-500" aria-label="Add community">
          <Plus className="h-3.5 w-3.5" /> Add Community
        </button>
      </div>

      {communityCreated && (
        <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200" role="status">
          <span><strong>{communityCreated}</strong> community initialized. Your campus chat is ready to grow.</span>
          <button type="button" onClick={() => setCommunityCreated(null)} className="font-bold underline">Dismiss</button>
        </div>
      )}

      {/* University Hubs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUniversities.map((uni) => {
          const isMyUni = uni.shortCode.toLowerCase() === profile.university.toLowerCase() ||
                          uni.name.toLowerCase().includes(profile.university.toLowerCase());

          return (
            <div
              key={uni.id}
              id={`university-card-${uni.id}`}
              className={`rounded-2xl border p-5 flex flex-col justify-between transition-all hover:shadow-md ${
                isMyUni 
                  ? 'border-indigo-400 ring-2 ring-indigo-500/20 bg-indigo-50/30 dark:bg-indigo-950/20 dark:border-indigo-600' 
                  : 'border-slate-200 bg-white dark:bg-slate-900 dark:border-slate-800'
              }`}
            >
              <div className="space-y-3">
                {/* Header Badge */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div 
                      className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm text-white shadow-xs"
                      style={{ backgroundColor: uni.colors?.primary || '#4F46E5' }}
                    >
                      {uni.shortCode.slice(0, 2)}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-snug">
                        {uni.shortCode}
                      </h3>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span>{uni.city ? `${uni.city}, ` : ''}{uni.country}</span>
                      </p>
                    </div>
                  </div>

                  {isMyUni && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-600 text-white shrink-0">
                      Your Campus
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 font-medium line-clamp-2">
                  {uni.name}
                </p>

                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-100 dark:border-slate-800 text-center">
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-slate-100">{uni.studentCount}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Students</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">{uni.verifiedNotesCount}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Notes</div>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{uni.activeDiscussionsCount}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">Active Chats</div>
                  </div>
                </div>

                {/* Top Courses pills */}
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                    Popular Courses:
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {uni.topCourses.slice(0, 3).map((c, i) => (
                      <span 
                        key={i}
                        className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 truncate max-w-[140px]"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                <button
                  id={`join-uni-chat-btn-${uni.id}`}
                  onClick={() => onNavigateToChat(uni.shortCode)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Join Chat</span>
                </button>

                <button
                  id={`browse-uni-notes-btn-${uni.id}`}
                  onClick={() => onFilterResourcesByUniversity(uni.shortCode)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Repository</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {filteredUniversities.length === 0 && (
        <div className="p-10 text-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <Building2 className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">No institution matched "{searchQuery}"</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            You can still add and represent your custom college by editing your profile!
          </p>
          <button
            onClick={() => setIsEditProfileOpen(true)}
            className="mt-4 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold"
          >
            Add Your College to Opitam
          </button>
        </div>
      )}

      {showCommunityModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <form onSubmit={handleCreateCommunity} className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900" role="dialog" aria-modal="true" aria-labelledby="add-community-title">
            <div className="flex items-center justify-between">
              <div><h2 id="add-community-title" className="text-base font-bold text-slate-900 dark:text-white">Add Community</h2><p className="text-xs text-slate-500 dark:text-slate-400">Start a hub and dedicated campus chat.</p></div>
              <button type="button" onClick={() => setShowCommunityModal(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close add community"><X className="h-4 w-4" /></button>
            </div>
            <input required value={communityName} onChange={(event) => setCommunityName(event.target.value)} placeholder="Institution name" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <input required value={communityCity} onChange={(event) => setCommunityCity(event.target.value)} placeholder="City and state" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <textarea value={communityDescription} onChange={(event) => setCommunityDescription(event.target.value)} placeholder="What should students discuss here?" rows={3} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <button type="submit" className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500">Initialize Campus Chat</button>
          </form>
        </div>
      )}
    </div>
  );
};
