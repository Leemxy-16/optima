import React, { useState } from 'react';
import { 
  Cpu, 
  Sparkles, 
  ArrowRight, 
  BookOpen, 
  Code2, 
  Layers, 
  CheckCircle2, 
  ExternalLink, 
  Compass, 
  Zap, 
  RefreshCw,
  Clock,
  Target
} from 'lucide-react';
import { ModernizationPlan, AccessibilitySettings } from '../../types';
import { INITIAL_MODERNIZATION_PLANS } from '../../data/initialData';
import { apiFetch } from '../../lib/api';

interface CurriculumModernizerViewProps {
  accessibility: AccessibilitySettings;
}

export const CurriculumModernizerView: React.FC<CurriculumModernizerViewProps> = ({ accessibility }) => {
  const [plans, setPlans] = useState<ModernizationPlan[]>(INITIAL_MODERNIZATION_PLANS);
  const [activePlan, setActivePlan] = useState<ModernizationPlan>(INITIAL_MODERNIZATION_PLANS[0]);
  
  // Custom Modernizer Input
  const [customCourseCode, setCustomCourseCode] = useState('');
  const [customCourseTitle, setCustomCourseTitle] = useState('');
  const [customLegacyTopics, setCustomLegacyTopics] = useState('');
  const [customTargetField, setCustomTargetField] = useState('Full-Stack Software Engineering & Cloud Native Systems');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState('');
  const [showCustomModal, setShowCustomModal] = useState(false);

  const handleModernizeCustom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customCourseCode.trim() || !customLegacyTopics.trim()) return;

    setIsGenerating(true);
    setGenerationError('');
    try {
      const res = await apiFetch('/api/ai/curriculum-modernize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          courseCode: customCourseCode.trim().toUpperCase(),
          courseTitle: customCourseTitle.trim() || 'University Course',
          legacyTopics: customLegacyTopics.trim(),
          targetField: customTargetField,
        }),
      });

      if (!res.ok) throw new Error(`Modernizer request failed with status ${res.status}`);
      const data = await res.json();
      if (data.success) {
        const newPlan: ModernizationPlan = {
          id: 'mod-' + Date.now(),
          courseCode: data.courseCode,
          courseTitle: data.courseTitle || customCourseTitle || 'University Course',
          department: 'Academic Engineering',
          modernizationOverview: data.modernizationOverview,
          mappings: data.mappings,
          transitionRoadmap: data.transitionRoadmap,
          targetField: customTargetField,
          createdAt: 'Just now',
        };
        setPlans(prev => [newPlan, ...prev]);
        setActivePlan(newPlan);
        setShowCustomModal(false);
        setCustomCourseCode('');
        setCustomCourseTitle('');
        setCustomLegacyTopics('');
      } else {
        throw new Error(data.message || 'The syllabus could not be modernized.');
      }
    } catch (err) {
      console.error('Modernization error:', err);
      setGenerationError('The curriculum service is temporarily unavailable. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <section 
      id="curriculum-modernizer-view"
      className="space-y-6"
      aria-label="Dynamic Curriculum Modernization AI Engine"
    >
      {/* Header Banner */}
      {generationError && (
        <div className="p-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200 text-xs" role="alert">
          {generationError}
        </div>
      )}
      <div className={`p-6 rounded-xl border ${
        accessibility.highContrast 
          ? 'bg-black text-white border-2 border-white' 
          : 'bg-slate-900 text-white border-slate-800 shadow-sm'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-700">
              <Cpu className="w-3.5 h-3.5 text-blue-400" />
              <span>Curriculum Modernization & Industry Bridges</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Syllabus Gap Analysis & Modern Skill Pathways
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Analyze legacy university course topics and generate comprehensive 2026 industry mappings, hands-on portfolio projects, and direct transition roadmaps.
            </p>
          </div>

          <button
            id="modernize-custom-syllabus-btn"
            onClick={() => setShowCustomModal(true)}
            className={`px-4 py-2.5 rounded-lg font-medium text-xs flex items-center gap-2 shadow-xs transition-colors shrink-0 ${
              accessibility.highContrast
                ? 'bg-white text-black border-2 border-white'
                : 'bg-blue-600 hover:bg-blue-500 text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-blue-200" />
            <span>Modernize Course Syllabus</span>
          </button>
        </div>

        {/* Preset Syllabus Selector Pills */}
        <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
            Modernized Curricula:
          </span>
          {plans.map((p) => (
            <button
              key={p.id}
              onClick={() => setActivePlan(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activePlan.id === p.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'
              }`}
            >
              {p.courseCode}: {p.courseTitle}
            </button>
          ))}
        </div>
      </div>

      {/* Main Modernization Blueprint Display */}
      {activePlan && (
        <div className="space-y-6">
          
          {/* Overview Card */}
          <div className={`p-5 rounded-2xl border ${
            accessibility.highContrast 
              ? 'bg-black text-white border-2 border-white' 
              : 'bg-white border-slate-200/80 shadow-xs dark:bg-slate-900 dark:border-slate-800'
          }`}>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  Target Career Trajectory: {activePlan.targetField}
                </span>
                <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                  {activePlan.courseCode} — {activePlan.courseTitle} Modernization Blueprint
                </h2>
              </div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold">
                ✓ 2026 Industry Standard
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-3 leading-relaxed">
              {activePlan.modernizationOverview}
            </p>
          </div>

          {/* Topic-by-Topic Legacy to Modern Mappings */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>Detailed Topic Transformations ({activePlan.mappings.length} Core Modules)</span>
            </h3>

            <div className="grid grid-cols-1 gap-4">
              {activePlan.mappings.map((mapping, idx) => (
                <div
                  key={idx}
                  className={`p-5 rounded-2xl border transition-all ${
                    accessibility.highContrast 
                      ? 'bg-black text-white border-2 border-white' 
                      : 'bg-white border-slate-200/90 shadow-xs dark:bg-slate-900 dark:border-slate-800'
                  }`}
                >
                  {/* Transformation Arrow Header */}
                  <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center pb-4 border-b border-slate-100 dark:border-slate-800">
                    
                    {/* Legacy Topic (Outdated) */}
                    <div className="md:col-span-5 p-3 rounded-xl bg-rose-50/70 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
                      <div className="flex items-center gap-1.5 text-[10px] uppercase font-bold text-rose-700 dark:text-rose-400">
                        <span>Traditional University Syllabus</span>
                      </div>
                      <p className="font-bold text-xs sm:text-sm text-rose-950 dark:text-rose-200 mt-1">
                        {mapping.legacyTopic}
                      </p>
                    </div>

                    {/* Arrow */}
                    <div className="md:col-span-1 flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 flex items-center justify-center font-bold">
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>

                    {/* Modern Equivalent (Industry) */}
                    <div className="md:col-span-5 p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900">
                      <div className="flex items-center justify-between text-[10px] uppercase font-bold text-emerald-700 dark:text-emerald-400">
                        <span>2026 Industry-Standard Practice</span>
                        <span className="px-1.5 py-0.2 rounded bg-emerald-200 dark:bg-emerald-900 text-emerald-900 dark:text-emerald-100 font-extrabold">
                          {mapping.industryRelevance}
                        </span>
                      </div>
                      <p className="font-bold text-xs sm:text-sm text-emerald-950 dark:text-emerald-200 mt-1">
                        {mapping.modernEquivalent}
                      </p>
                    </div>

                  </div>

                  {/* Body: Key concepts & Practical Portfolio Project */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4 text-xs">
                    
                    {/* Key Concepts to Master */}
                    <div className="space-y-2">
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                        <span>Key Modern Concepts to Master:</span>
                      </h4>
                      <ul className="space-y-1">
                        {mapping.keyConceptsToMaster.map((c, i) => (
                          <li key={i} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300 text-[11px]">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Hands-on Portfolio Project Blueprint */}
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
                      <h4 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <Code2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Portfolio Project Blueprint:</span>
                      </h4>
                      <p className="text-slate-600 dark:text-slate-400 text-[11px] leading-relaxed">
                        {mapping.practicalProject}
                      </p>
                    </div>

                  </div>

                  {/* Vetted Learning Resources */}
                  {mapping.recommendedResources && mapping.recommendedResources.length > 0 && (
                    <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2 text-xs">
                      <span className="text-[11px] font-bold text-slate-400">Vetted Resources:</span>
                      {mapping.recommendedResources.map((res, i) => (
                        <a
                          key={i}
                          href={res.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:hover:bg-indigo-900 dark:text-indigo-300 font-semibold text-[11px] transition-colors"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>{res.title}</span>
                          <span className="text-[10px] opacity-70">({res.type})</span>
                          <ExternalLink className="w-2.5 h-2.5 ml-0.5" />
                        </a>
                      ))}
                    </div>
                  )}

                </div>
              ))}
            </div>
          </div>

          {/* 8-Week Transition Roadmap */}
          {activePlan.transitionRoadmap && activePlan.transitionRoadmap.length > 0 && (
            <div className={`p-5 rounded-2xl border ${
              accessibility.highContrast 
                ? 'bg-black text-white border-2 border-white' 
                : 'bg-white border-slate-200/80 shadow-xs dark:bg-slate-900 dark:border-slate-800'
            }`}>
              <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-2 mb-3">
                <Compass className="w-4 h-4 text-indigo-600" />
                <span>Self-Paced Transition Roadmap for Students</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                {activePlan.transitionRoadmap.map((step, i) => (
                  <div key={i} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 space-y-1">
                    <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200">
                      Phase {i + 1}
                    </span>
                    <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed pt-1">
                      {step}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* Modal to Modernize Custom University Syllabus */}
      {showCustomModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-base text-slate-900 dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <span>Modernize Your University Course Syllabus</span>
              </h3>
              <button onClick={() => setShowCustomModal(false)} className="text-slate-400 hover:text-slate-600">
                ✕
              </button>
            </div>

            <form onSubmit={handleModernizeCustom} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Course Code *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. CS204"
                    value={customCourseCode}
                    onChange={(e) => setCustomCourseCode(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Course Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Object-Oriented Systems & Data"
                    value={customCourseTitle}
                    onChange={(e) => setCustomCourseTitle(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">Target Career Goal</label>
                <input
                  type="text"
                  value={customTargetField}
                  onChange={(e) => setCustomTargetField(e.target.value)}
                  placeholder="e.g. Full-Stack Cloud Engineering / Distributed Systems"
                  className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Paste Outdated Syllabus Topics / Course Outline *
                </label>
                <textarea
                  required
                  rows={5}
                  value={customLegacyTopics}
                  onChange={(e) => setCustomLegacyTopics(e.target.value)}
                  placeholder="Paste legacy topics, e.g.:
- Waterfall requirements phase & UML class diagrams
- Java Applets & RMI socket programming
- Single-threaded file locking
- Manual CORBA object brokers"
                  className="w-full p-2.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-mono text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCustomModal(false)}
                  className="px-3 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isGenerating}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold flex items-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isGenerating ? 'AI Generating Blueprint...' : 'Generate 2026 Modern Blueprint'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </section>
  );
};
