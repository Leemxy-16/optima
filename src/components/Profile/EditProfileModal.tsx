import React, { useEffect, useState } from 'react';
import { 
  X, 
  User, 
  Building2, 
  GraduationCap, 
  BookOpen, 
  Award, 
  Flame, 
  Save, 
  Sparkles, 
  Check, 
  Globe, 
  Plus, 
  Trash2,
  Lock,
  Mail,
  ExternalLink
} from 'lucide-react';
import { useAuth } from '../../lib/AuthContext';
import { AccessibilitySettings } from '../../types';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  accessibility: AccessibilitySettings;
}

const COMMON_UNIVERSITIES = [
  'University of Lagos (UNILAG)',
  'University of Ibadan (UI)',
  'Obafemi Awolowo University (OAU)',
  'Covenant University (CU)',
  'Ahmadu Bello University (ABU)',
  'Federal University of Technology Akure (FUTA)',
  'University of Nigeria Nsukka (UNN)',
  'University of Benin (UNIBEN)',
  'Lagos State University (LASU)',
  'MIT',
  'Harvard University',
  'Stanford University',
  'UC Berkeley',
  'Oxford University',
  'Cambridge University',
  'Carnegie Mellon University',
  'ETH Zurich',
  'Other / Custom University'
];

const SUGGESTED_SKILLS = [
  'Distributed Systems',
  'Data Structures & Algorithms',
  'Linear Algebra',
  'Machine Learning',
  'Operating Systems',
  'Computer Architecture',
  'Calculus & Analysis',
  'Discrete Mathematics',
  'Database Internals',
  'Full-Stack TypeScript',
  'Rust',
  'C / C++',
  'Python Scientific Stack',
  'Digital Logic Design'
];

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  isOpen,
  onClose,
  accessibility
}) => {
  const { user, profile, updateProfile, signInWithGoogle, signOut } = useAuth();

  const [name, setName] = useState(profile.name);
  const [university, setUniversity] = useState(profile.university);
  const [customUniversity, setCustomUniversity] = useState('');
  const [collegeOrFaculty, setCollegeOrFaculty] = useState(profile.collegeOrFaculty || '');
  const [department, setDepartment] = useState(profile.department || '');
  const [major, setMajor] = useState(profile.major || '');
  const [academicYear, setAcademicYear] = useState(profile.academicYear || 'Junior (Year 3)');
  const [bio, setBio] = useState(profile.bio || '');
  const [skills, setSkills] = useState<string[]>(profile.primarySkills || []);
  const [newSkillInput, setNewSkillInput] = useState('');
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar || '');
  const [interestedTopics, setInterestedTopics] = useState((profile.interestedTopics || []).join(', '));
  const [contactEmail, setContactEmail] = useState(profile.contactEmail || '');
  const [githubOrPortfolio, setGithubOrPortfolio] = useState(profile.githubOrPortfolio || '');
  const [matricNumber, setMatricNumber] = useState(profile.matricNumber || '');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Refresh the form from the live profile every time it opens, so a name
  // edited elsewhere (or a profile that loaded after first render) is
  // never overwritten by stale values.
  useEffect(() => {
    if (!isOpen) return;
    setName(profile.name);
    setUniversity(profile.university);
    setCustomUniversity('');
    setCollegeOrFaculty(profile.collegeOrFaculty || '');
    setDepartment(profile.department || '');
    setMajor(profile.major || '');
    setAcademicYear(profile.academicYear || 'Junior (Year 3)');
    setBio(profile.bio || '');
    setSkills(profile.primarySkills || []);
    setAvatarUrl(profile.avatar || '');
    setInterestedTopics((profile.interestedTopics || []).join(', '));
    setContactEmail(profile.contactEmail || '');
    setGithubOrPortfolio(profile.githubOrPortfolio || '');
    setMatricNumber(profile.matricNumber || '');
    setSaveError('');
    setSavedSuccess(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAddSkill = (skillToAdd?: string) => {
    const s = (skillToAdd || newSkillInput).trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkills(skills.filter(s => s !== skillToRemove));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError('');
    const cleanName = name.trim();
    if (cleanName.length < 2 || cleanName.length > 80) {
      setSaveError('Your name must be between 2 and 80 characters.');
      return;
    }
    if (bio.trim().length > 500) {
      setSaveError('Your bio is limited to 500 characters.');
      return;
    }
    if (contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setSaveError('That contact email does not look complete.');
      return;
    }
    if (avatarUrl.trim() && !/^https:\/\//.test(avatarUrl.trim())) {
      setSaveError('Photo link must start with https://');
      return;
    }
    setIsSaving(true);
    const finalUniversity = university === 'Other / Local College' && customUniversity.trim()
      ? customUniversity.trim()
      : university;
    try {
      await updateProfile({
        name: cleanName,
        university: finalUniversity.trim() || 'Global University',
        collegeOrFaculty: collegeOrFaculty.trim().slice(0, 120),
        department: department.trim().slice(0, 120) || 'Computer Science',
        major: major.trim().slice(0, 120) || 'Academic Studies',
        academicYear,
        bio: bio.trim(),
        primarySkills: skills.slice(0, 20),
        interestedTopics: interestedTopics.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 20),
        contactEmail: contactEmail.trim(),
        githubOrPortfolio: githubOrPortfolio.trim().slice(0, 200),
        matricNumber: matricNumber.trim().slice(0, 60),
        avatar: avatarUrl.trim() || profile.avatar
      });
    } catch (err) {
      setIsSaving(false);
      setSaveError(err instanceof Error ? err.message : 'Your changes could not be saved.');
      return;
    }
    setIsSaving(false);
    setSavedSuccess(true);
    setTimeout(() => {
      setSavedSuccess(false);
      onClose();
    }, 1200);
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-labelledby="edit-profile-modal-title"
      aria-modal="true"
    >
      <div 
        className={`w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden transition-all my-8 ${
          accessibility.highContrast 
            ? 'bg-black text-white border-2 border-white' 
            : 'bg-white text-slate-900 border-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800'
        }`}
      >
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50/75 dark:bg-slate-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 id="edit-profile-modal-title" className="text-lg font-bold">
                Student Profile & University Affiliation
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Opitam Learning Resources Network Identity & Reputation Points
              </p>
            </div>
          </div>
          <button
            id="close-edit-profile-modal-btn"
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 transition-colors"
            aria-label="Close profile editor"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Google Sign-in Banner / Status */}
        <div className={`p-4 border-b ${
          user 
            ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-800/50' 
            : 'bg-amber-50 border-amber-200 dark:bg-amber-950/30 dark:border-amber-800/50'
        }`}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img 
                src={user?.photoURL || profile.avatar} 
                alt={profile.name} 
                className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-700 object-cover shadow-xs shrink-0" 
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {user ? `Signed in as ${user.email}` : 'Browsing as Guest'}
                  </span>
                  {user && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600 text-white">
                      Cloud Synced
                    </span>
                  )}
                </div>
                <div className="text-[11px] text-slate-600 dark:text-slate-400 flex items-center gap-3 mt-0.5">
                  <span className="flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400">
                    <Award className="w-3.5 h-3.5" />
                    {profile.reputationPoints} Reputation Points
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-amber-600 dark:text-amber-400">
                    <Flame className="w-3.5 h-3.5" />
                    {profile.studyStreakDays} Day Streak
                  </span>
                </div>
              </div>
            </div>

            <div>
              {user ? (
                <button
                  id="profile-modal-sign-out-btn"
                  onClick={signOut}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                >
                  Sign Out
                </button>
              ) : (
                <button
                  id="profile-modal-google-sign-in-btn"
                  onClick={signInWithGoogle}
                  className="flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-all"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                  <span>Sign in with Google to Sync Points</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
          {/* Personal Info Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="profile-name-input"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Maya Lin"
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
                Academic Year / Standing
              </label>
              <div className="relative">
                <GraduationCap className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <select
                  id="profile-academic-year-select"
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
                >
                  <option value="Freshman (Year 1)">Freshman (Year 1)</option>
                  <option value="Sophomore (Year 2)">Sophomore (Year 2)</option>
                  <option value="Junior (Year 3)">Junior (Year 3)</option>
                  <option value="Senior (Year 4)">Senior (Year 4)</option>
                  <option value="Master's Candidate">Master's Candidate</option>
                  <option value="Ph.D. Researcher">Ph.D. Researcher</option>
                  <option value="Faculty / Instructor">Faculty / Instructor</option>
                  <option value="Self-Directed Scholar">Self-Directed Scholar</option>
                </select>
              </div>
            </div>
          </div>

          {/* University / College Selection */}
          <div className="p-4 rounded-xl border border-indigo-100 dark:border-indigo-900/40 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-indigo-600" />
                <span>University or College Affiliation</span>
              </label>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                Connects you with campus peers & inter-university hubs
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <select
                  id="profile-university-select"
                  value={COMMON_UNIVERSITIES.includes(university) ? university : 'Other / Local College'}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === 'Other / Local College') {
                      setUniversity('Other / Local College');
                    } else {
                      setUniversity(val);
                      setCustomUniversity('');
                    }
                  }}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-semibold"
                >
                  {COMMON_UNIVERSITIES.map(u => (
                    <option key={u} value={u}>{u}</option>
                  ))}
                </select>
              </div>

              {(university === 'Other / Local College' || !COMMON_UNIVERSITIES.includes(university)) && (
                <div>
                  <input
                    id="profile-custom-university-input"
                    type="text"
                    value={customUniversity || (COMMON_UNIVERSITIES.includes(university) ? '' : university)}
                    onChange={(e) => setCustomUniversity(e.target.value)}
                    placeholder="Enter your university or college name..."
                    className="w-full px-3 py-2 text-sm rounded-lg border border-indigo-300 dark:border-indigo-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-semibold"
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  College / Faculty / School (Optional)
                </label>
                <input
                  id="profile-faculty-input"
                  type="text"
                  value={collegeOrFaculty}
                  onChange={(e) => setCollegeOrFaculty(e.target.value)}
                  placeholder="e.g. School of Engineering"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                  Department & Major
                </label>
                <input
                  id="profile-major-input"
                  type="text"
                  value={major}
                  onChange={(e) => setMajor(e.target.value)}
                  placeholder="e.g. Computer Science & Mathematics"
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Academic Bio */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Academic Bio & Research Focus
            </label>
            <textarea
              id="profile-bio-textarea"
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="What courses are you currently taking, which topics are you mastering, or what are your academic goals?"
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Primary Skills & Academic Competencies */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">
              Academic Skills & Knowledge Strengths
            </label>

            {/* Current skill tags */}
            <div className="flex flex-wrap gap-1.5 mb-2.5">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200 border border-indigo-200 dark:border-indigo-800"
                >
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    className="hover:text-red-500"
                    aria-label={`Remove skill ${skill}`}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
              {skills.length === 0 && (
                <span className="text-xs text-slate-400 italic">No skills added yet</span>
              )}
            </div>

            {/* Add skill input */}
            <div className="flex items-center gap-2">
              <input
                id="profile-new-skill-input"
                type="text"
                value={newSkillInput}
                onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add custom subject skill (e.g. Quantum Computing, Econometrics)..."
                className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden"
              />
              <button
                type="button"
                id="profile-add-skill-btn"
                onClick={() => handleAddSkill()}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </div>

            {/* Suggested quick clicks */}
            <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-600 dark:text-slate-300">Quick add:</span>
              {SUGGESTED_SKILLS.filter(s => !skills.includes(s)).slice(0, 5).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => handleAddSkill(s)}
                  className="px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700 hover:bg-indigo-50 dark:hover:bg-indigo-950 text-slate-700 dark:text-slate-300 transition-colors"
                >
                  + {s}
                </button>
              ))}
            </div>
          </div>

          {/* Department, topics and contact details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Department</label>
              <input id="profile-department-input" type="text" value={department} maxLength={120}
                onChange={(e) => setDepartment(e.target.value)} placeholder="e.g. Computer Science"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Matric number</label>
              <input id="profile-matric-input" type="text" value={matricNumber} maxLength={60}
                onChange={(e) => setMatricNumber(e.target.value)} placeholder="e.g. U22/CS/1001"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Interested topics (comma separated)</label>
              <input id="profile-topics-input" type="text" value={interestedTopics}
                onChange={(e) => setInterestedTopics(e.target.value)} placeholder="e.g. Algorithms, Databases, AI"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Contact email (public)</label>
              <input id="profile-contact-email-input" type="email" value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)} placeholder="you@example.com"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">GitHub / portfolio link</label>
              <input id="profile-github-input" type="text" value={githubOrPortfolio} maxLength={200}
                onChange={(e) => setGithubOrPortfolio(e.target.value)} placeholder="github.com/yourname"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-1.5">Profile photo link (https)</label>
              <input id="profile-avatar-input" type="url" value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://…"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500" />
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Sign-in email{profile.email ? ` (${profile.email})` : ''} and Optima ID
                {profile.optimaId ? ` (${profile.optimaId})` : ''} cannot be changed here.
              </p>
            </div>
          </div>

          {saveError && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
              {saveError}
            </p>
          )}

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {savedSuccess ? (
                <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
                  <Check className="w-4 h-4" /> Profile & University saved!
                </span>
              ) : (
                <span>Updates appear instantly in peer chats and study hubs</span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                id="cancel-edit-profile-btn"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Cancel
              </button>

              <button
                type="submit"
                id="save-profile-btn"
                disabled={isSaving}
                className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition-all"
              >
                {isSaving ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Profile</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
