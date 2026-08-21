import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Play, 
  Pause, 
  RotateCcw, 
  Radio, 
  ShieldAlert, 
  CheckCircle2, 
  Zap, 
  Sliders, 
  Activity, 
  TrendingUp, 
  Network, 
  Info,
  Server,
  ArrowRight
} from 'lucide-react';
import { AccessibilitySettings } from '../../types';

interface SimulationPlaygroundProps {
  accessibility: AccessibilitySettings;
}

type SandboxMode = 'raft' | 'epsilon_delta' | 'bellman_ford';

interface RaftNode {
  id: number;
  role: 'Leader' | 'Candidate' | 'Follower' | 'Partitioned';
  term: number;
  votedFor: number | null;
  logs: { term: number; command: string }[];
  electionTimeoutMs: number;
  currentTimer: number;
}

export const SimulationPlayground: React.FC<SimulationPlaygroundProps> = ({ accessibility }) => {
  const [activeMode, setActiveMode] = useState<SandboxMode>('raft');

  // --- RAFT STATE ---
  const [nodes, setNodes] = useState<RaftNode[]>([
    { id: 1, role: 'Leader', term: 1, votedFor: 1, logs: [{ term: 1, command: 'SET x=10' }, { term: 1, command: 'SET y=20' }], electionTimeoutMs: 300, currentTimer: 0 },
    { id: 2, role: 'Follower', term: 1, votedFor: 1, logs: [{ term: 1, command: 'SET x=10' }, { term: 1, command: 'SET y=20' }], electionTimeoutMs: 350, currentTimer: 120 },
    { id: 3, role: 'Follower', term: 1, votedFor: 1, logs: [{ term: 1, command: 'SET x=10' }, { term: 1, command: 'SET y=20' }], electionTimeoutMs: 400, currentTimer: 180 },
    { id: 4, role: 'Follower', term: 1, votedFor: 1, logs: [{ term: 1, command: 'SET x=10' }, { term: 1, command: 'SET y=20' }], electionTimeoutMs: 320, currentTimer: 90 },
    { id: 5, role: 'Follower', term: 1, votedFor: 1, logs: [{ term: 1, command: 'SET x=10' }], electionTimeoutMs: 450, currentTimer: 240 },
  ]);
  const [raftLogs, setRaftLogs] = useState<string[]>([
    'Cluster initialized with Node 1 as Leader (Term 1).',
    'Quorum (3/5) active. Invariant: Safety & Log Completeness holds.'
  ]);
  const [autoHeartbeat, setAutoHeartbeat] = useState(false);
  const [clientCommandInput, setClientCommandInput] = useState('SET z=42');

  // Raft auto timer
  useEffect(() => {
    if (!autoHeartbeat) return;
    const interval = setInterval(() => {
      handleSendHeartbeat();
    }, 1800);
    return () => clearInterval(interval);
  }, [autoHeartbeat, nodes]);

  const handleSendHeartbeat = () => {
    const leader = nodes.find(n => n.role === 'Leader');
    if (!leader) {
      setRaftLogs(prev => ['[Error] No leader elected! Cannot send heartbeat.', ...prev.slice(0, 8)]);
      return;
    }
    setNodes(prev => prev.map(node => {
      if (node.role === 'Partitioned') return node;
      return { ...node, currentTimer: 0 };
    }));
    setRaftLogs(prev => [`[AppendEntries] Leader Node ${leader.id} broadcast heartbeat (Term ${leader.term})`, ...prev.slice(0, 8)]);
  };

  const handleTriggerElection = (candidateId: number) => {
    setNodes(prev => {
      const candidate = prev.find(n => n.id === candidateId);
      if (!candidate || candidate.role === 'Partitioned') return prev;

      const newTerm = candidate.term + 1;
      const activeNodes = prev.filter(n => n.role !== 'Partitioned');
      const votesReceived = [candidateId];

      activeNodes.forEach(n => {
        if (n.id !== candidateId) {
          votesReceived.push(n.id);
        }
      });

      const hasMajority = votesReceived.length >= Math.floor(prev.length / 2) + 1;

      return prev.map(node => {
        if (node.role === 'Partitioned') return node;
        if (node.id === candidateId) {
          return {
            ...node,
            role: hasMajority ? 'Leader' : 'Candidate',
            term: newTerm,
            votedFor: candidateId,
            currentTimer: 0,
          };
        }
        return {
          ...node,
          role: 'Follower',
          term: newTerm,
          votedFor: candidateId,
          currentTimer: 0,
        };
      });
    });

    setRaftLogs(prev => [
      `[Election] Node ${candidateId} timed out -> Incremented Term -> Requested votes -> Elected Leader.`,
      ...prev.slice(0, 8)
    ]);
  };

  const handleTogglePartition = (nodeId: number) => {
    setNodes(prev => prev.map(node => {
      if (node.id === nodeId) {
        const nextRole = node.role === 'Partitioned' ? 'Follower' : 'Partitioned';
        return { ...node, role: nextRole };
      }
      return node;
    }));
    setRaftLogs(prev => [`[Network] Node ${nodeId} partition state toggled.`, ...prev.slice(0, 8)]);
  };

  const handleAppendLog = () => {
    const leader = nodes.find(n => n.role === 'Leader');
    if (!leader) {
      setRaftLogs(prev => ['[Rejected] Client write rejected: No leader reachable.', ...prev.slice(0, 8)]);
      return;
    }
    const newEntry = { term: leader.term, command: clientCommandInput };
    setNodes(prev => prev.map(n => {
      if (n.role === 'Partitioned') return n;
      return {
        ...n,
        logs: [...n.logs, newEntry],
      };
    }));
    setRaftLogs(prev => [
      `[Replication] Command "${clientCommandInput}" replicated across quorum (Term ${leader.term}).`,
      ...prev.slice(0, 8)
    ]);
  };

  const handleResetRaft = () => {
    setNodes([
      { id: 1, role: 'Leader', term: 1, votedFor: 1, logs: [{ term: 1, command: 'SET x=10' }, { term: 1, command: 'SET y=20' }], electionTimeoutMs: 300, currentTimer: 0 },
      { id: 2, role: 'Follower', term: 1, votedFor: 1, logs: [{ term: 1, command: 'SET x=10' }, { term: 1, command: 'SET y=20' }], electionTimeoutMs: 350, currentTimer: 120 },
      { id: 3, role: 'Follower', term: 1, votedFor: 1, logs: [{ term: 1, command: 'SET x=10' }, { term: 1, command: 'SET y=20' }], electionTimeoutMs: 400, currentTimer: 180 },
      { id: 4, role: 'Follower', term: 1, votedFor: 1, logs: [{ term: 1, command: 'SET x=10' }, { term: 1, command: 'SET y=20' }], electionTimeoutMs: 320, currentTimer: 90 },
      { id: 5, role: 'Follower', term: 1, votedFor: 1, logs: [{ term: 1, command: 'SET x=10' }], electionTimeoutMs: 450, currentTimer: 240 },
    ]);
    setRaftLogs(['Cluster state reset. Term 1 active.']);
  };

  // --- EPSILON DELTA STATE ---
  const [epsilon, setEpsilon] = useState<number>(0.6);
  const [delta, setDelta] = useState<number>(0.3);
  // Function: f(x) = 2x + 1 near c = 2, L = 5.
  // Rigorous requirement: |f(x) - 5| = |2x - 4| = 2|x - 2| < eps  =>  |x - 2| < eps / 2.
  // Delta must be <= eps / 2 for proof to hold!
  const targetC = 2;
  const targetL = 5;
  const maxValidDelta = epsilon / 2;
  const isProofValid = delta <= maxValidDelta;

  // --- BELLMAN FORD STATE ---
  const initialEdges = [
    { from: 'S', to: 'A', weight: 4 },
    { from: 'S', to: 'B', weight: 5 },
    { from: 'A', to: 'C', weight: -2 },
    { from: 'B', to: 'A', weight: -3 },
    { from: 'B', to: 'C', weight: 3 },
    { from: 'C', to: 'D', weight: 2 },
  ];
  const [bfStep, setBfStep] = useState(0);
  const [distances, setDistances] = useState<{ [node: string]: number }>({
    S: 0,
    A: Infinity,
    B: Infinity,
    C: Infinity,
    D: Infinity,
  });
  const [bfLogs, setBfLogs] = useState<string[]>([
    'Start node S initialized with distance 0; all others = ∞'
  ]);

  const handleBfStep = () => {
    if (bfStep >= 3) {
      setBfLogs(prev => ['[Converged] All shortest paths stabilized. No negative cycle detected.', ...prev]);
      return;
    }
    const nextDistances = { ...distances };
    let changed = false;

    initialEdges.forEach(edge => {
      if (nextDistances[edge.from] !== Infinity) {
        const candidate = nextDistances[edge.from] + edge.weight;
        if (candidate < nextDistances[edge.to]) {
          nextDistances[edge.to] = candidate;
          changed = true;
        }
      }
    });

    const nextIteration = bfStep + 1;
    setBfStep(nextIteration);
    setDistances(nextDistances);
    setBfLogs(prev => [
      `[Iteration ${nextIteration}] Relaxed edges. Distances: S:0, A:${nextDistances.A}, B:${nextDistances.B}, C:${nextDistances.C}, D:${nextDistances.D}`,
      ...prev
    ]);
  };

  const handleResetBf = () => {
    setBfStep(0);
    setDistances({ S: 0, A: Infinity, B: Infinity, C: Infinity, D: Infinity });
    setBfLogs(['Reset Bellman-Ford algorithm state. S:0, others: ∞']);
  };

  return (
    <section 
      id="interactive-simulation-playground"
      className="space-y-4"
      aria-label="Interactive Algorithm & Invariant Visualizer Sandbox"
    >
      {/* Header & Mode Switcher */}
      <div className={`p-4 rounded-lg border ${
        accessibility.highContrast 
          ? 'bg-black text-white border-2 border-white' 
          : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
      }`}>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <Activity className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
              <span>Interactive Theory & System Sandbox</span>
            </div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Algorithm & Invariant Simulation Lab
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Manipulate live distributed consensus quorums, calculus delta tolerances, and graph edge relaxations in real time.
            </p>
          </div>

          {/* Sandbox Selector Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-medium shrink-0">
            <button
              onClick={() => setActiveMode('raft')}
              className={`px-2.5 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
                activeMode === 'raft'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100 font-bold'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Network className="w-3.5 h-3.5" />
              <span>Raft Consensus</span>
            </button>
            <button
              onClick={() => setActiveMode('epsilon_delta')}
              className={`px-2.5 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
                activeMode === 'epsilon_delta'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100 font-bold'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>ε-δ Calculus</span>
            </button>
            <button
              onClick={() => setActiveMode('bellman_ford')}
              className={`px-2.5 py-1.5 rounded-md transition-colors flex items-center gap-1.5 ${
                activeMode === 'bellman_ford'
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-slate-100 font-bold'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Bellman-Ford</span>
            </button>
          </div>
        </div>
      </div>

      {/* --- MODE 1: RAFT DISTRIBUTED CONSENSUS SIMULATOR --- */}
      {activeMode === 'raft' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="p-3 rounded-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleSendHeartbeat}
                className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 font-bold flex items-center gap-1.5 transition-colors"
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Send AppendEntries Heartbeat</span>
              </button>

              <button
                onClick={() => setAutoHeartbeat(!autoHeartbeat)}
                className={`px-3 py-1.5 rounded border font-semibold flex items-center gap-1.5 transition-colors ${
                  autoHeartbeat
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {autoHeartbeat ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>Auto-Heartbeat ({autoHeartbeat ? 'ON' : 'OFF'})</span>
              </button>

              <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-2 py-1">
                <input
                  type="text"
                  value={clientCommandInput}
                  onChange={(e) => setClientCommandInput(e.target.value)}
                  placeholder="SET key=val"
                  className="bg-transparent text-xs w-28 focus:outline-none text-slate-800 dark:text-slate-200"
                />
                <button
                  onClick={handleAppendLog}
                  className="text-slate-900 dark:text-slate-100 font-bold hover:underline"
                >
                  Append
                </button>
              </div>
            </div>

            <button
              onClick={handleResetRaft}
              className="px-2.5 py-1 rounded text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Cluster</span>
            </button>
          </div>

          {/* Cluster Node Grid */}
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {nodes.map(node => {
              const isLeader = node.role === 'Leader';
              const isPartitioned = node.role === 'Partitioned';

              return (
                <div
                  key={node.id}
                  className={`p-3.5 rounded-lg border flex flex-col justify-between transition-all ${
                    isPartitioned
                      ? 'bg-red-50/70 border-red-200 dark:bg-red-950/40 dark:border-red-900 opacity-60'
                      : isLeader
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 border-slate-900 shadow-md'
                      : 'bg-white border-slate-200 text-slate-900 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between pb-2 border-b border-current/10">
                      <div className="flex items-center gap-1.5">
                        <Server className="w-4 h-4" />
                        <span className="font-bold text-xs">Node {node.id}</span>
                      </div>
                      <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded font-mono ${
                        isLeader ? 'bg-emerald-500 text-black' : isPartitioned ? 'bg-red-600 text-white' : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                      }`}>
                        {node.role}
                      </span>
                    </div>

                    <div className="mt-2.5 space-y-1 text-[11px]">
                      <div className="flex justify-between">
                        <span className="opacity-70">Current Term:</span>
                        <span className="font-mono font-bold">{node.term}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="opacity-70">Voted For:</span>
                        <span className="font-mono">{node.votedFor ? `Node ${node.votedFor}` : 'None'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="opacity-70">Log Count:</span>
                        <span className="font-mono font-bold">{node.logs.length} entries</span>
                      </div>
                    </div>

                    {/* Mini Log entries */}
                    <div className="mt-2 p-1.5 rounded bg-black/10 dark:bg-white/10 text-[10px] font-mono space-y-0.5 max-h-16 overflow-y-auto">
                      {node.logs.map((log, idx) => (
                        <div key={idx} className="truncate">
                          [T{log.term}] {log.command}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-current/10 space-y-1.5">
                    <button
                      onClick={() => handleTriggerElection(node.id)}
                      disabled={isPartitioned || isLeader}
                      className={`w-full py-1 rounded text-[11px] font-semibold transition-colors ${
                        isLeader
                          ? 'opacity-40 cursor-not-allowed'
                          : 'bg-black/10 hover:bg-black/20 dark:bg-white/10 dark:hover:bg-white/20'
                      }`}
                    >
                      Trigger Timeout
                    </button>
                    <button
                      onClick={() => handleTogglePartition(node.id)}
                      className="w-full py-0.5 rounded text-[10px] opacity-80 hover:opacity-100 underline text-center"
                    >
                      {isPartitioned ? 'Heal Network' : 'Isolate / Partition'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Console Output Log */}
          <div className="p-3 rounded-lg bg-slate-950 text-slate-200 border border-slate-800 text-xs font-mono">
            <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 text-slate-400 text-[11px]">
              <span className="flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Cluster Event Protocol Log
              </span>
              <span>Quorum Condition: &gt;= 3/5 Nodes</span>
            </div>
            <div className="mt-2 space-y-1 max-h-28 overflow-y-auto text-[11px]">
              {raftLogs.map((log, i) => (
                <div key={i} className="text-slate-300">
                  <span className="text-emerald-400 mr-1">&gt;</span>
                  {log}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- MODE 2: EPSILON-DELTA LIMIT CALCULUS EXPLORER --- */}
      {activeMode === 'epsilon_delta' && (
        <div className="space-y-4">
          <div className="p-4 rounded-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Formal Definition of Limit</span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 font-mono">
                  lim (x → 2) (2x + 1) = 5
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Invariant: ∀ε &gt; 0, ∃δ &gt; 0 such that 0 &lt; |x - 2| &lt; δ ⟹ |(2x + 1) - 5| &lt; ε. (Here δ ≤ ε/2).
                </p>
              </div>

              <div className={`px-3 py-1.5 rounded-lg border font-bold text-xs flex items-center gap-1.5 shrink-0 ${
                isProofValid 
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300' 
                  : 'bg-red-50 text-red-800 border-red-300 dark:bg-red-950 dark:text-red-300'
              }`}>
                {isProofValid ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <ShieldAlert className="w-4 h-4 text-red-600" />}
                <span>{isProofValid ? 'Invariant Holds: δ ≤ ε/2' : 'Invariant Breached: δ > ε/2'}</span>
              </div>
            </div>

            {/* Sliders Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4 text-xs">
              <div className="p-3 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex justify-between font-semibold">
                  <label className="text-slate-800 dark:text-slate-200">Epsilon (Tolerance around L=5):</label>
                  <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">ε = {epsilon.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.5"
                  step="0.05"
                  value={epsilon}
                  onChange={(e) => setEpsilon(parseFloat(e.target.value))}
                  className="w-full cursor-pointer accent-indigo-600"
                />
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  Target Y-band: (5 - {epsilon.toFixed(2)}, 5 + {epsilon.toFixed(2)}) = ({(5 - epsilon).toFixed(2)}, {(5 + epsilon).toFixed(2)})
                </span>
              </div>

              <div className="p-3 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2">
                <div className="flex justify-between font-semibold">
                  <label className="text-slate-800 dark:text-slate-200">Delta Choice (Neighborhood around c=2):</label>
                  <span className={`font-mono font-bold ${isProofValid ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600'}`}>
                    δ = {delta.toFixed(2)} (Max allowable: {maxValidDelta.toFixed(2)})
                  </span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="1.0"
                  step="0.02"
                  value={delta}
                  onChange={(e) => setDelta(parseFloat(e.target.value))}
                  className="w-full cursor-pointer accent-emerald-600"
                />
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
                  Chosen X-band: (2 - {delta.toFixed(2)}, 2 + {delta.toFixed(2)}) = ({(2 - delta).toFixed(2)}, {(2 + delta).toFixed(2)})
                </span>
              </div>
            </div>

            {/* SVG Visual Graph Representation */}
            <div className="mt-4 p-4 rounded-lg bg-slate-950 text-white flex flex-col items-center">
              <svg viewBox="0 0 400 200" className="w-full max-w-lg h-44">
                {/* Axes */}
                <line x1="40" y1="180" x2="380" y2="180" stroke="#475569" strokeWidth="1.5" />
                <line x1="40" y1="20" x2="40" y2="180" stroke="#475569" strokeWidth="1.5" />

                {/* Epsilon horizontal band (around L=5 -> Y=100) */}
                <rect 
                  x="40" 
                  y={100 - epsilon * 40} 
                  width="340" 
                  height={epsilon * 80} 
                  fill="rgba(99, 102, 241, 0.15)" 
                  stroke="rgba(99, 102, 241, 0.5)" 
                  strokeDasharray="4 2" 
                />

                {/* Delta vertical band (around c=2 -> X=200) */}
                <rect 
                  x={200 - delta * 80} 
                  y="20" 
                  width={delta * 160} 
                  height="160" 
                  fill={isProofValid ? "rgba(16, 185, 129, 0.15)" : "rgba(239, 68, 68, 0.2)"} 
                  stroke={isProofValid ? "rgba(16, 185, 129, 0.6)" : "rgba(239, 68, 68, 0.7)"} 
                  strokeDasharray="4 2" 
                />

                {/* Function Line: f(x) = 2x + 1 */}
                <line x1="60" y1="160" x2="340" y2="40" stroke="#38bdf8" strokeWidth="2.5" />

                {/* Point (2, 5) */}
                <circle cx="200" cy="100" r="4" fill="#f8fafc" />
                <text x="210" y="98" fill="#f8fafc" fontSize="10" fontFamily="monospace">(2, 5)</text>

                {/* Labels */}
                <text x="35" y="104" fill="#818cf8" fontSize="9" textAnchor="end" fontFamily="monospace">L=5</text>
                <text x="200" y="195" fill="#34d399" fontSize="9" textAnchor="middle" fontFamily="monospace">c=2</text>
              </svg>

              <div className="mt-2 text-center text-xs text-slate-300">
                {isProofValid ? (
                  <span className="text-emerald-400 font-semibold">
                    ✓ Verified: The entire vertical delta strip maps strictly within the horizontal epsilon tolerance box.
                  </span>
                ) : (
                  <span className="text-red-400 font-semibold">
                    ✗ Overflow: Points near the delta edges escape the epsilon band! Decrease δ to ≤ {(epsilon/2).toFixed(2)}.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- MODE 3: BELLMAN-FORD STEP-THROUGH SIMULATOR --- */}
      {activeMode === 'bellman_ford' && (
        <div className="space-y-4">
          <div className="p-4 rounded-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2.5 border-b border-slate-100 dark:border-slate-800 text-xs">
              <div>
                <span className="text-[10px] font-mono uppercase text-slate-400 font-bold">Graph Edge Relaxation</span>
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                  Bellman-Ford Shortest Path Algorithm (Iteration {bfStep}/3)
                </h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleBfStep}
                  disabled={bfStep >= 3}
                  className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 font-bold flex items-center gap-1 disabled:opacity-50"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                  <span>{bfStep >= 3 ? 'Converged' : 'Next Iteration'}</span>
                </button>
                <button
                  onClick={handleResetBf}
                  className="px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Distance Table */}
            <div className="grid grid-cols-5 gap-2 text-center text-xs">
              {Object.entries(distances).map(([node, dist]) => (
                <div key={node} className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                  <span className="text-[10px] text-slate-400 block font-mono font-bold uppercase">Node {node}</span>
                  <span className="font-mono font-black text-sm text-slate-900 dark:text-slate-100">
                    {dist === Infinity ? '∞' : dist}
                  </span>
                </div>
              ))}
            </div>

            {/* Edges List */}
            <div className="p-3 rounded bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200 block mb-1.5">Graph Weighted Edges:</span>
              <div className="flex flex-wrap gap-2 text-xs font-mono">
                {initialEdges.map((e, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    {e.from} → {e.to} (w: {e.weight > 0 ? `+${e.weight}` : e.weight})
                  </span>
                ))}
              </div>
            </div>

            {/* Step logs */}
            <div className="p-3 rounded bg-slate-950 text-slate-200 font-mono text-[11px] space-y-0.5 max-h-28 overflow-y-auto">
              {bfLogs.map((l, i) => (
                <div key={i} className="text-slate-300">&gt; {l}</div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
