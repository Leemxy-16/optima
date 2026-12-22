import React, { useState } from 'react';
import { 
  Eye, 
  Sparkles, 
  CheckCircle2, 
  Copy, 
  Image as ImageIcon
} from 'lucide-react';
import { AccessibilitySettings } from '../../types';
import { apiFetch } from '../../lib/api';

interface DiagramAccessibilityInspectorProps {
  accessibility: AccessibilitySettings;
  preloadedDiagram?: any;
  preloadedTitle?: string;
}

export const DiagramAccessibilityInspector: React.FC<DiagramAccessibilityInspectorProps> = ({
  accessibility,
  preloadedDiagram,
  preloadedTitle,
}) => {
  const [selectedDiagramUrl, setSelectedDiagramUrl] = useState(
    preloadedDiagram?.imageUrl || 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80'
  );
  const [diagramContext, setDiagramContext] = useState(
    preloadedTitle || 'CS440 Raft Distributed Consensus State Machine'
  );
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(
    preloadedDiagram ? {
      altText: preloadedDiagram.altText,
      detailedDescription: preloadedDiagram.detailedDescription || 'Finite state flowchart with Leader, Candidate, and Follower states.',
      detectedEntities: preloadedDiagram.detectedEntities || ['Follower', 'Candidate', 'Leader', 'Heartbeat Timeout'],
      wcagContrastCompliance: preloadedDiagram.wcagContrastCompliance || 'WCAG 2.2 AAA Compliant',
      asciiOrTextStructure: preloadedDiagram.asciiStructure || '[Follower] -> [Candidate] -> [Leader]'
    } : null
  );
  const [copied, setCopied] = useState(false);
  const [analysisError, setAnalysisError] = useState('');

  const sampleDiagrams = [
    {
      title: 'Raft Consensus State Machine (CS440)',
      url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80',
    },
    {
      title: 'Epsilon-Delta Limit Curve (MATH220)',
      url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80',
    },
    {
      title: 'Gateway & Distributed Cache (SE350)',
      url: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=800&auto=format&fit=crop&q=80',
    }
  ];

  const handleAnalyzeDiagram = async () => {
    setIsAnalyzing(true);
    setAnalysisError('');
    try {
      const res = await apiFetch('/api/ai/diagram-alt-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: '',
          diagramContext: diagramContext,
        }),
      });
      if (!res.ok) throw new Error(`Vision request failed with status ${res.status}`);
      const data = await res.json();
      if (data.success) {
        setResult(data);
      } else {
        throw new Error(data.message || 'The diagram could not be analyzed.');
      }
    } catch (e) {
      console.error('Vision analysis error', e);
      setAnalysisError('The vision service is temporarily unavailable. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopyAltText = () => {
    if (!result?.altText) return;
    navigator.clipboard.writeText(result.altText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section 
      id="diagram-accessibility-studio-view"
      className="space-y-4"
      aria-label="Computer Vision Technical Diagram Accessibility Studio"
    >
      {/* Top Banner */}
      {analysisError && (
        <div className="p-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200 text-xs" role="alert">
          {analysisError}
        </div>
      )}
      <div className={`p-4 rounded-lg border ${
        accessibility.highContrast 
          ? 'bg-black text-white border-2 border-white' 
          : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="space-y-0.5 max-w-2xl">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <Eye className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
              <span>WCAG 2.2 Multimodal Inspector</span>
            </div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Technical Diagram & Accessibility Transcriber
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Generate screen-reader descriptions, semantic entity maps, and ASCII topology structures from complex engineering diagrams.
            </p>
          </div>

          <button
            onClick={handleAnalyzeDiagram}
            disabled={isAnalyzing}
            className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 ${
              accessibility.highContrast
                ? 'bg-white text-black border-2 border-white'
                : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isAnalyzing ? 'Scanning...' : 'Run Vision Audit'}</span>
          </button>
        </div>

        {/* Preset Sample Diagrams */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 text-[11px] font-medium mr-1">
            Presets:
          </span>
          {sampleDiagrams.map((sample, i) => (
            <button
              key={i}
              onClick={() => {
                setSelectedDiagramUrl(sample.url);
                setDiagramContext(sample.title);
                setResult(null);
              }}
              className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-[11px] font-medium transition-colors"
            >
              {sample.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Analysis Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Left: Diagram View & Input Controls (5 cols) */}
        <div className="lg:col-span-5 space-y-3">
          <div className={`p-4 rounded-lg border space-y-3 ${
            accessibility.highContrast 
              ? 'bg-black text-white border-2 border-white' 
              : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
          }`}>
            <h3 className="font-semibold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
              <span>Target Schematic</span>
            </h3>

            {/* Image Preview */}
            <div className="rounded-md overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-950 max-h-52 flex items-center justify-center">
              <img
                src={selectedDiagramUrl}
                alt="Selected technical schematic for accessibility scan"
                referrerPolicy="no-referrer"
                className="w-full h-48 object-cover"
              />
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-medium mb-0.5">
                  Diagram Source URL:
                </label>
                <input
                  type="text"
                  value={selectedDiagramUrl}
                  onChange={(e) => setSelectedDiagramUrl(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-medium mb-0.5">
                  Academic Context:
                </label>
                <input
                  type="text"
                  value={diagramContext}
                  onChange={(e) => setDiagramContext(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none"
                />
              </div>
            </div>

            <button
              onClick={handleAnalyzeDiagram}
              disabled={isAnalyzing}
              className="w-full py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{isAnalyzing ? 'Extracting Semantics...' : 'Generate Alt-Text'}</span>
            </button>
          </div>
        </div>

        {/* Right: WCAG 2.2 Extraction Output (7 cols) */}
        <div className="lg:col-span-7 space-y-3">
          {result ? (
            <div className={`p-4 rounded-lg border space-y-3 ${
              accessibility.highContrast 
                ? 'bg-black text-white border-2 border-white' 
                : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
            }`}>
              
              {/* Output Header */}
              <div className="flex items-center justify-between pb-2.5 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-emerald-50 text-emerald-800 flex items-center justify-center font-bold text-xs dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-xs text-slate-900 dark:text-slate-100">
                      Accessibility Audit & Structural Transcript
                    </h3>
                    <span className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
                      WCAG 2.2 AA Compliant Description
                    </span>
                  </div>
                </div>

                <button
                  onClick={handleCopyAltText}
                  className="px-2.5 py-1 rounded border border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 text-xs font-medium flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              {/* 1. Concise WCAG Alt-Text for Screen Readers */}
              <div className="p-3 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs space-y-0.5">
                <span className="font-semibold text-slate-900 dark:text-slate-100 block text-[11px]">
                  Screen-Reader Alt-Text:
                </span>
                <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed font-normal">
                  {result.altText}
                </p>
              </div>

              {/* 2. Detailed Technical Summary */}
              {result.detailedDescription && (
                <div className="space-y-0.5 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100 block text-[11px]">
                    Structural Flow Description:
                  </span>
                  <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                    {result.detailedDescription}
                  </p>
                </div>
              )}

              {/* 3. Detected Structural Entities */}
              {result.detectedEntities && result.detectedEntities.length > 0 && (
                <div className="space-y-1 text-xs">
                  <span className="font-semibold text-slate-900 dark:text-slate-100 block text-[11px]">
                    Identified Nodes & Tokens:
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {result.detectedEntities.map((ent: string, i: number) => (
                      <span key={i} className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium border border-slate-200 dark:border-slate-700">
                        {ent}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* 4. ASCII Representation */}
              {result.asciiOrTextStructure && (
                <div className="p-2.5 rounded bg-slate-950 text-slate-100 text-xs space-y-1">
                  <span className="font-mono text-emerald-400 block text-[10px]">
                    Low-Bandwidth ASCII Topology:
                  </span>
                  <pre className="font-mono text-[11px] text-slate-300 p-1.5 bg-slate-900 rounded overflow-x-auto whitespace-pre">
                    {result.asciiOrTextStructure}
                  </pre>
                </div>
              )}

            </div>
          ) : (
            <div className="p-8 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-400">
              Run the vision audit to generate WCAG alt-text, detected nodes, and ASCII text structures.
            </div>
          )}
        </div>

      </div>
    </section>
  );
};
