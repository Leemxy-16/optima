import React, { useState } from 'react';
import { 
  Users, 
  Sparkles, 
  CheckCircle, 
  UserPlus, 
  Send,
  SlidersHorizontal
} from 'lucide-react';
import { PeerProfile, AccessibilitySettings } from '../../types';
import { PEER_PROFILES } from '../../data/initialData';

interface StudySyncMatcherProps {
  accessibility: AccessibilitySettings;
}

export const StudySyncMatcher: React.FC<StudySyncMatcherProps> = ({ accessibility }) => {
  // User's own configured skill profile
  const [myRole, setMyRole] = useState<'Frontend / UI' | 'Backend / Systems' | 'Theoretical Math' | 'Full-Stack' | 'ML / Data'>('Frontend / UI');
  const [myPrimarySkill, setMyPrimarySkill] = useState('React, TypeScript, Systems Architecture');
  const [targetGoal, setTargetGoal] = useState('Distributed Systems Capstone & Exam Prep');
  const [seekingType, setSeekingType] = useState<string>('all');
  const [peers, setPeers] = useState<PeerProfile[]>(PEER_PROFILES);
  const [isMatching, setIsMatching] = useState(false);
  const [connectedPeerIds, setConnectedPeerIds] = useState<string[]>([]);
  const [selectedPeerForAudit, setSelectedPeerForAudit] = useState<PeerProfile | null>(peers[0]);

  const handleRunMatchmaker = async () => {
    setIsMatching(true);
    try {
      const updatedPeers = await Promise.all(
        peers.map(async (peer) => {
          try {
            const res = await fetch('/api/ai/study-sync-match', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                userProfile: {
                  role: myRole,
                  primarySkills: [myPrimarySkill],
                  goal: targetGoal,
                },
                candidateProfile: {
                  name: peer.name,
                  skills: peer.technicalSkills,
                  courses: peer.coursesEnrolled,
                  seeking: peer.seeking,
                },
                targetProjectOrCourse: targetGoal,
              }),
            });
            const data = await res.json();
            if (data.success) {
              return {
                ...peer,
                synergyScore: data.synergyScore || peer.synergyScore,
                synergyRationale: data.synergyRationale || peer.synergyRationale,
                suggestedCollaborationTopics: data.suggestedCollaborationTopics || peer.suggestedCollaborationTopics,
                recommendedTeamRoleSplit: data.recommendedTeamRoleSplit || peer.recommendedTeamRoleSplit,
              };
            }
          } catch (e) {
            console.error('Match AI error', e);
          }
          return peer;
        })
      );
      setPeers(updatedPeers);
      if (updatedPeers.length > 0) {
        setSelectedPeerForAudit(updatedPeers[0]);
      }
    } finally {
      setIsMatching(false);
    }
  };

  const toggleConnect = (peerId: string) => {
    setConnectedPeerIds(prev => 
      prev.includes(peerId) ? prev.filter(id => id !== peerId) : [...prev, peerId]
    );
  };

  const filteredPeers = peers.filter(p => {
    if (seekingType !== 'all' && p.seeking !== seekingType) return false;
    return true;
  });

  return (
    <section 
      id="study-sync-matcher-view"
      className="space-y-4"
      aria-label="Study Sync Peer Matchmaking Engine"
    >
      {/* Header Banner */}
      <div className={`p-4 rounded-lg border ${
        accessibility.highContrast 
          ? 'bg-black text-white border-2 border-white' 
          : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
      }`}>
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="space-y-0.5 max-w-2xl">
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <Users className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
              <span>Skill Matrix Matchmaker</span>
            </div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              Study Sync • Peer & Capstone Matching
            </h1>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Pair complementary skills (frontend builders with backend architects, theoretical analysts with implementation engineers).
            </p>
          </div>

          <button
            id="run-ai-matchmaking-btn"
            onClick={handleRunMatchmaker}
            disabled={isMatching}
            className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0 ${
              accessibility.highContrast
                ? 'bg-white text-black border-2 border-white'
                : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isMatching ? 'Calculating...' : 'Recalculate Synergy'}</span>
          </button>
        </div>

        {/* User Configuration Matrix */}
        <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">Your Primary Domain:</label>
            <select
              value={myRole}
              onChange={(e) => setMyRole(e.target.value as any)}
              className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none"
            >
              <option value="Frontend / UI">Frontend / UI (React, TypeScript)</option>
              <option value="Backend / Systems">Backend / Systems (Python, Django, Go)</option>
              <option value="Theoretical Math">Theoretical Math & Proofs</option>
              <option value="Full-Stack">Full-Stack Generalist</option>
              <option value="ML / Data">ML & Data Science (PyTorch, Pandas)</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">Specific Tech / Frameworks:</label>
            <input
              type="text"
              value={myPrimarySkill}
              onChange={(e) => setMyPrimarySkill(e.target.value)}
              placeholder="e.g. React 19, TypeScript, REST"
              className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-600 dark:text-slate-400 font-medium mb-1">Target Project or Course:</label>
            <input
              type="text"
              value={targetGoal}
              onChange={(e) => setTargetGoal(e.target.value)}
              placeholder="e.g. CS440 Raft Lab"
              className="w-full px-2.5 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 text-xs focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Main Matching Grid & Synergy Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Peers List (7 cols) */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
              <span>Available Matches ({filteredPeers.length})</span>
            </h2>

            <div className="flex items-center gap-1.5 text-xs">
              <SlidersHorizontal className="w-3 h-3 text-slate-400" />
              <select
                value={seekingType}
                onChange={(e) => setSeekingType(e.target.value)}
                className="px-2 py-0.5 rounded border border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs"
              >
                <option value="all">All Goals</option>
                <option value="Capstone Partner">Capstone Partner</option>
                <option value="Study Group">Study Group</option>
                <option value="Hackathon Team">Hackathon Team</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            {filteredPeers.map((peer) => {
              const isSelected = selectedPeerForAudit?.id === peer.id;
              const isConnected = connectedPeerIds.includes(peer.id);

              return (
                <div
                  key={peer.id}
                  id={`peer-card-${peer.id}`}
                  onClick={() => setSelectedPeerForAudit(peer)}
                  className={`p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    isSelected
                      ? 'border-slate-900 bg-slate-50/90 dark:border-slate-100 dark:bg-slate-800/90 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <img
                        src={peer.avatar}
                        alt={peer.name}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-slate-300 dark:border-slate-700 shrink-0"
                      />
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <h3 className="font-semibold text-xs text-slate-900 dark:text-slate-100">{peer.name}</h3>
                          <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                            {peer.seeking}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {peer.department} • {peer.university}
                        </p>
                        <p className="text-xs text-slate-700 dark:text-slate-300 line-clamp-2 mt-0.5">
                          {peer.bio}
                        </p>
                      </div>
                    </div>

                    {/* Synergy Score */}
                    <div className="text-right shrink-0">
                      <div className="flex items-center gap-1 text-slate-900 dark:text-slate-100 font-bold text-sm font-mono">
                        <span>{peer.synergyScore || 94}%</span>
                      </div>
                      <span className="text-[9px] text-slate-400 uppercase tracking-wider font-mono">Synergy</span>
                    </div>
                  </div>

                  {/* Skills tags */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px]">
                    <span className="text-slate-400 mr-1 text-[10px]">Skills:</span>
                    {peer.technicalSkills.map((sk, idx) => (
                      <span
                        key={idx}
                        className="px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-medium"
                      >
                        {sk.name} ({sk.level})
                      </span>
                    ))}
                  </div>

                  {/* Actions bar */}
                  <div className="mt-2 flex items-center justify-between text-xs pt-1.5">
                    <span className="text-slate-400 text-[10px]">
                      Courses: {peer.coursesEnrolled.join(', ')} • {peer.timeCommitment}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleConnect(peer.id);
                      }}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                        isConnected
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900'
                      }`}
                    >
                      {isConnected ? (
                        <>
                          <CheckCircle className="w-3 h-3 text-emerald-600" />
                          <span>Invited</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3 h-3" />
                          <span>Invite</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Peer In-Depth Synergy Inspector (5 cols) */}
        <div className="lg:col-span-5">
          {selectedPeerForAudit ? (
            <div className={`p-4 rounded-lg border sticky top-20 space-y-3 ${
              accessibility.highContrast 
                ? 'bg-black text-white border-2 border-white' 
                : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
            }`}>
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
                <div>
                  <span className="text-[10px] font-mono font-medium text-slate-400 uppercase">
                    Synergy Analysis
                  </span>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">
                    {selectedPeerForAudit.name} + You
                  </h3>
                </div>
                <div className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 font-mono font-bold text-xs">
                  {selectedPeerForAudit.synergyScore || 95}% Match
                </div>
              </div>

              {/* Rationale */}
              <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs">
                <span className="font-semibold text-slate-900 dark:text-slate-100 block mb-0.5">
                  Pairing Rationale:
                </span>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-xs">
                  {selectedPeerForAudit.synergyRationale}
                </p>
              </div>

              {/* Recommended Role Division */}
              {selectedPeerForAudit.recommendedTeamRoleSplit && (
                <div className="space-y-1.5 text-xs">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                    Recommended Role Division:
                  </h4>
                  <div className="p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 block text-[11px]">
                      {selectedPeerForAudit.name}:
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 text-[11px]">
                      {selectedPeerForAudit.recommendedTeamRoleSplit.userA}
                    </p>
                  </div>
                  <div className="p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                    <span className="font-semibold text-slate-900 dark:text-slate-100 block text-[11px]">
                      Your Focus ({myRole}):
                    </span>
                    <p className="text-slate-600 dark:text-slate-300 text-[11px]">
                      {selectedPeerForAudit.recommendedTeamRoleSplit.userB}
                    </p>
                  </div>
                </div>
              )}

              {/* Suggested Collaboration Topics */}
              {selectedPeerForAudit.suggestedCollaborationTopics && (
                <div className="space-y-1 text-xs">
                  <h4 className="font-semibold text-slate-900 dark:text-slate-100">
                    Collaboration Areas:
                  </h4>
                  <ul className="space-y-0.5">
                    {selectedPeerForAudit.suggestedCollaborationTopics.map((topic, i) => (
                      <li key={i} className="flex items-start gap-1.5 text-slate-600 dark:text-slate-300 text-[11px]">
                        <span className="text-slate-400">•</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                onClick={() => toggleConnect(selectedPeerForAudit.id)}
                className={`w-full py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                  connectedPeerIds.includes(selectedPeerForAudit.id)
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900'
                }`}
              >
                <Send className="w-3 h-3" />
                <span>
                  {connectedPeerIds.includes(selectedPeerForAudit.id)
                    ? 'Invitation Sent'
                    : `Invite ${selectedPeerForAudit.name}`}
                </span>
              </button>
            </div>
          ) : (
            <div className="p-5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-400">
              Select a peer to inspect synergy breakdown.
            </div>
          )}
        </div>

      </div>
    </section>
  );
};
