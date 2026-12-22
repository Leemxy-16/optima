import React, { useState } from 'react';
import { 
  Bot, 
  Send, 
  Code2, 
  Lightbulb, 
  AlertTriangle, 
  Copy, 
  GraduationCap,
  Layers
} from 'lucide-react';
import { AIAssistantMessage, AccessibilitySettings } from '../../types';
import { apiFetch } from '../../lib/api';

interface AIAssistantViewProps {
  accessibility: AccessibilitySettings;
  initialQuery?: string;
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({ accessibility, initialQuery }) => {
  const [messages, setMessages] = useState<AIAssistantMessage[]>([
    {
      id: 'msg-welcome',
      sender: 'assistant',
      timestamp: 'Just now',
      content: 'Welcome to the Optima Academic Tutor. This tool deconstructs abstract university proofs and engineering theorems (Real Analysis, Distributed Consensus, Linear Algebra, Graph Theory) into step-by-step mechanisms and verified code.',
      structuredBreakdown: {
        mentalModel: 'Theoretical proofs are mathematical unit tests guaranteeing that computational invariants remain true across all boundary conditions.',
        stepByStepBreakdown: [
          {
            stepTitle: '1. Invariant Formulation',
            explanation: 'Establish the core condition that must hold for every state transition in the system.',
            formulaOrSnippet: '\\forall n \\ge N, \\; |x_n - L| < \\varepsilon'
          },
          {
            stepTitle: '2. Boundary Limits & Edge Cases',
            explanation: 'Test convergence limits at infinity, empty edge cases, and recursive base conditions.',
            formulaOrSnippet: 'T(n) = aT(n/b) + f(n)'
          }
        ],
        practicalApplication: 'Underpins state machine replication in distributed databases (Raft/Paxos) and numerical convergence engines.',
        codeExample: `# Verify Cauchy convergence numerically
def is_cauchy_approximated(seq_fn, epsilon=1e-5, N=1000):
    return abs(seq_fn(N) - seq_fn(N + 100)) < epsilon`,
        commonExamTraps: [
          'Confusing Cauchy convergence in Q (rationals) with R (reals).',
          'Neglecting strict equality checks on induction base cases.'
        ],
        selfTestQuiz: [
          {
            question: 'Why is every convergent sequence in R guaranteed to be a Cauchy sequence?',
            hint: 'Apply the triangle inequality: |x_n - x_m| <= |x_n - L| + |L - x_m|.',
            solution: 'Since x_n -> L, for sufficiently large n and m each term is < eps/2, so their sum is < eps.'
          }
        ]
      }
    }
  ]);

  const [inputQuery, setInputQuery] = useState(initialQuery || '');
  const [selectedMode, setSelectedMode] = useState<'intuitive' | 'rigorous-proof' | 'coding-analogy'>('intuitive');
  const [selectedCourseContext, setSelectedCourseContext] = useState('CS301 / MATH220');
  const [isLoading, setIsLoading] = useState(false);
  const [requestError, setRequestError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const presetQueries = [
    { label: 'Limits (Epsilon-Delta)', query: 'Explain the Epsilon-Delta limit definition with an intuitive mental model and a software analogy.' },
    { label: 'Field Axioms & Inverses', query: 'Break down Field Axioms in abstract algebra and explain why division by zero violates closure and inverses.' },
    { label: 'Raft: Split Vote Mitigation', query: 'Why do randomized election timeouts in Raft prevent split-vote deadlocks during leader election?' },
    { label: 'Bellman-Ford: Negative Cycles', query: 'How does Bellman-Ford detect negative weight cycles on the n-th relaxation iteration?' },
    { label: 'DP: 0/1 Knapsack Space Reduction', query: 'Explain the state transition equation for 0/1 Knapsack and show how space is compressed to 1D array.' },
  ];

  const handleSend = async (queryToSend?: string) => {
    const q = queryToSend || inputQuery;
    if (!q.trim() || isLoading) return;
    setRequestError('');

    const userMessage: AIAssistantMessage = {
      id: 'msg-u-' + Date.now(),
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      content: q.trim(),
    };

    setMessages(prev => [...prev, userMessage]);
    if (!queryToSend) setInputQuery('');
    setIsLoading(true);

    try {
      const response = await apiFetch('/api/ai/study-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: q.trim(),
          contextCourse: selectedCourseContext,
          mode: selectedMode,
        }),
      });

      if (!response.ok) {
        throw new Error(`Assistant request failed with status ${response.status}`);
      }
      const data = await response.json();
      if (data.success) {
        const assistantMessage: AIAssistantMessage = {
          id: 'msg-a-' + Date.now(),
          sender: 'assistant',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          content: data.mentalModel || data.explanation || 'Pedagogical decomposition:',
          structuredBreakdown: {
            mentalModel: data.mentalModel || '',
            stepByStepBreakdown: data.stepByStepBreakdown || [],
            practicalApplication: data.practicalApplication || '',
            codeExample: data.codeExample || '',
            commonExamTraps: data.commonExamTraps || [],
            selfTestQuiz: data.selfTestQuiz || [],
          },
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        throw new Error(data.message || 'The assistant could not answer that inquiry.');
      }
    } catch (err) {
      console.error('Study assistant error:', err);
      setRequestError('The assistant is temporarily unavailable. Your inquiry is still in the thread; please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section 
      id="ai-study-assistant-view"
      className="space-y-4"
      aria-label="AI Academic Study Tutor"
    >
      {/* Top Academic Banner */}
      <div className={`p-4 rounded-lg border ${
        accessibility.highContrast 
          ? 'bg-black text-white border-2 border-white' 
          : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">
              <Bot className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
              <span>Academic Inquiry & Deconstruction</span>
            </div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Proof Explainer & Concept Modernizer
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 max-w-2xl">
              Break down mathematical theorems, algorithms, and systems concepts into formal mechanisms and executable code.
            </p>
          </div>

          {/* Mode Selector */}
          <div className="flex items-center gap-1 p-0.5 rounded border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-xs shrink-0">
            <button
              onClick={() => setSelectedMode('intuitive')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                selectedMode === 'intuitive' ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Intuitive Model
            </button>
            <button
              onClick={() => setSelectedMode('rigorous-proof')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                selectedMode === 'rigorous-proof' ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Formal Proof
            </button>
            <button
              onClick={() => setSelectedMode('coding-analogy')}
              className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                selectedMode === 'coding-analogy' ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              Code Analogy
            </button>
          </div>
        </div>

        {/* Preset Query Chips */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-slate-400 text-[11px] font-medium mr-1">Quick Inquiries:</span>
          {presetQueries.map((pq, i) => (
            <button
              key={i}
              onClick={() => {
                setInputQuery(pq.query);
                handleSend(pq.query);
              }}
              className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 text-[11px] font-medium transition-colors border border-slate-200/60 dark:border-slate-700/60"
            >
              {pq.label}
            </button>
          ))}
        </div>
      </div>

      {/* Messages Thread */}
      {requestError && (
        <div className="p-3 rounded-lg border border-amber-300 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200 text-xs" role="alert">
          {requestError}
        </div>
      )}
      <div className="space-y-3">
        {messages.map((msg) => (
          <div
            key={msg.id}
            id={`assistant-msg-${msg.id}`}
            className={`p-4 rounded-lg border transition-colors ${
              msg.sender === 'user'
                ? 'bg-slate-50 border-slate-300 dark:bg-slate-800/60 dark:border-slate-700 ml-4 sm:ml-8'
                : accessibility.highContrast
                  ? 'bg-black text-white border-2 border-white'
                  : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
            }`}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-1.5 font-semibold">
                {msg.sender === 'assistant' ? (
                  <>
                    <div className="w-5 h-5 rounded bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 flex items-center justify-center">
                      <Bot className="w-3 h-3" />
                    </div>
                    <span className="text-slate-900 dark:text-slate-100 text-xs">Optima Academic Assistant</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 font-mono dark:bg-slate-800 dark:text-slate-300">
                      Step-by-Step
                    </span>
                  </>
                ) : (
                  <>
                    <div className="w-5 h-5 rounded bg-slate-700 text-white flex items-center justify-center text-[10px] font-bold">
                      U
                    </div>
                    <span className="text-slate-900 dark:text-slate-100 text-xs">Inquiry</span>
                  </>
                )}
              </div>
              <span className="text-slate-400 text-[11px] font-mono">{msg.timestamp}</span>
            </div>

            {/* Basic Content */}
            <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-normal">
              {msg.content}
            </p>

            {/* Structured Pedagogical Breakdown */}
            {msg.structuredBreakdown && (
              <div className="mt-3 space-y-3 text-xs">
                
                {/* 1. Mental Model */}
                {msg.structuredBreakdown.mentalModel && (
                  <div className="p-3 rounded bg-amber-50/60 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900">
                    <div className="flex items-center gap-1 font-semibold text-amber-900 dark:text-amber-300 text-xs mb-1">
                      <Lightbulb className="w-3.5 h-3.5 text-amber-700" />
                      <span>Core Intuition & Analogy</span>
                    </div>
                    <p className="text-slate-800 dark:text-slate-200 text-xs leading-relaxed">
                      {msg.structuredBreakdown.mentalModel}
                    </p>
                  </div>
                )}

                {/* 2. Step-by-Step Mechanisms */}
                {msg.structuredBreakdown.stepByStepBreakdown && msg.structuredBreakdown.stepByStepBreakdown.length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="font-semibold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                      <span>Mechanism Breakdown:</span>
                    </h3>
                    <div className="grid grid-cols-1 gap-1.5">
                      {msg.structuredBreakdown.stepByStepBreakdown.map((step, idx) => (
                        <div key={idx} className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1">
                          <span className="font-semibold text-slate-900 dark:text-slate-100 text-[11px]">
                            {step.stepTitle}
                          </span>
                          <p className="text-slate-700 dark:text-slate-300 text-xs leading-relaxed">
                            {step.explanation}
                          </p>
                          {step.formulaOrSnippet && (
                            <div className="mt-1 p-1.5 rounded bg-slate-900 text-emerald-400 font-mono text-[11px] overflow-x-auto">
                              {step.formulaOrSnippet}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. Practical Code */}
                {msg.structuredBreakdown.codeExample && (
                  <div className="p-2.5 rounded bg-slate-900 text-slate-100 space-y-1.5 font-mono text-xs">
                    <div className="flex items-center justify-between text-slate-400 text-[11px] pb-1 border-b border-slate-800">
                      <span className="flex items-center gap-1">
                        <Code2 className="w-3.5 h-3.5 text-slate-400" />
                        Computational Implementation
                      </span>
                      <button
                        onClick={() => copyToClipboard(msg.structuredBreakdown!.codeExample!, msg.id)}
                        className="text-slate-300 hover:text-white flex items-center gap-1 text-[11px]"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedId === msg.id ? 'Copied' : 'Copy'}</span>
                      </button>
                    </div>
                    <pre className="overflow-x-auto p-1 text-[11px] text-emerald-400 whitespace-pre">
                      {msg.structuredBreakdown.codeExample}
                    </pre>
                  </div>
                )}

                {/* 4. Common Exam Pitfalls */}
                {msg.structuredBreakdown.commonExamTraps && msg.structuredBreakdown.commonExamTraps.length > 0 && (
                  <div className="p-2.5 rounded bg-rose-50/60 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 space-y-1">
                    <span className="font-semibold text-rose-900 dark:text-rose-300 flex items-center gap-1 text-[11px]">
                      <AlertTriangle className="w-3.5 h-3.5 text-rose-700" />
                      Known Traps & Edge Cases:
                    </span>
                    <ul className="space-y-0.5 mt-0.5">
                      {msg.structuredBreakdown.commonExamTraps.map((trap, i) => (
                        <li key={i} className="text-slate-700 dark:text-slate-300 text-[11px] flex items-start gap-1.5">
                          <span className="text-rose-700 font-bold">•</span>
                          <span>{trap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 5. Self-Test Check */}
                {msg.structuredBreakdown.selfTestQuiz && msg.structuredBreakdown.selfTestQuiz.length > 0 && (
                  <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1.5">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-1 text-xs">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                      Self-Test Question:
                    </span>
                    {msg.structuredBreakdown.selfTestQuiz.map((quiz, i) => (
                      <div key={i} className="space-y-1 text-xs">
                        <p className="font-medium text-slate-800 dark:text-slate-200">
                          {quiz.question}
                        </p>
                        <p className="text-slate-500 dark:text-slate-400 text-[11px] italic">
                          Hint: {quiz.hint}
                        </p>
                        <details className="mt-1">
                          <summary className="text-[11px] font-semibold text-blue-600 hover:underline cursor-pointer dark:text-blue-400">
                            Show Solution
                          </summary>
                          <p className="mt-1 p-2 rounded bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 text-[11px] border border-slate-200 dark:border-slate-800">
                            {quiz.solution}
                          </p>
                        </details>
                      </div>
                    ))}
                  </div>
                )}

              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="p-3 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-400">
            <Bot className="w-4 h-4 animate-spin text-slate-700 dark:text-slate-300" />
            <span>Analyzing academic theory and formulating formal breakdown...</span>
          </div>
        )}
      </div>

      {/* Input Box */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSend();
        }}
        className="sticky bottom-3 z-20 flex gap-1.5 p-1.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 shadow-sm"
      >
        <input
          id="study-assistant-input"
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          placeholder="Ask an academic query (e.g. 'Explain Cauchy convergence in metric spaces', 'Raft log invariants')..."
          className="flex-1 px-3 py-1.5 text-xs bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none"
        />
        <button
          id="submit-study-assistant-query-btn"
          type="submit"
          disabled={isLoading || !inputQuery.trim()}
          className="px-3.5 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 font-medium text-xs flex items-center gap-1 shadow-xs disabled:opacity-50 transition-colors"
        >
          <Send className="w-3 h-3" />
          <span>Ask</span>
        </button>
      </form>
    </section>
  );
};
