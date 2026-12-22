import React, { useState } from 'react';
import { 
  Users, 
  Sparkles, 
  CheckCircle, 
  UserPlus, 
  Send,
  SlidersHorizontal,
  MessageSquare,
  Calendar,
  Clock,
  X,
  Check,
  Search,
  BookOpen,
  Plus
} from 'lucide-react';
import { PeerProfile, AccessibilitySettings } from '../../types';
import { PEER_PROFILES } from '../../data/initialData';
import { apiFetch } from '../../lib/api';

interface StudySyncMatcherProps {
  accessibility: AccessibilitySettings;
}

interface PeerMessage {
  id: string;
  sender: 'user' | 'peer';
  text: string;
  timestamp: string;
}

interface MatchRequest {
  id: string;
  title: string;
  details: string;
  goal: string;
  createdAt: string;
}

export const StudySyncMatcher: React.FC<StudySyncMatcherProps> = ({ accessibility }) => {
  // User's configured skill profile
  const [myRole, setMyRole] = useState<'Frontend / UI' | 'Backend / Systems' | 'Theoretical Math' | 'Full-Stack' | 'ML / Data'>('Frontend / UI');
  const [myPrimarySkill, setMyPrimarySkill] = useState('React, TypeScript, Systems Architecture');
  const [targetGoal, setTargetGoal] = useState('Distributed Systems Capstone & Exam Prep');
  const [seekingType, setSeekingType] = useState<string>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [peers, setPeers] = useState<PeerProfile[]>(PEER_PROFILES);
  const [isMatching, setIsMatching] = useState(false);
  const [connectedPeerIds, setConnectedPeerIds] = useState<string[]>([]);
  const [selectedPeerForAudit, setSelectedPeerForAudit] = useState<PeerProfile | null>(peers[0]);

  // Direct Message & Study Schedule Modal State
  const [activeMessagePeer, setActiveMessagePeer] = useState<PeerProfile | null>(null);
  const [chatMessages, setChatMessages] = useState<{ [peerId: string]: PeerMessage[] }>({
    'peer-1': [
      { id: '1', sender: 'peer', text: "Hey! Saw you're preparing for CS440 distributed systems. I'm building our Raft cluster backend in Go.", timestamp: '10:14 AM' }
    ],
    'peer-2': [
      { id: '1', sender: 'peer', text: "Hi Alex! Are you looking for someone to review calculus delta proofs?", timestamp: 'Yesterday' }
    ]
  });
  const [newMessageText, setNewMessageText] = useState('');
  const [scheduledSlot, setScheduledSlot] = useState('Wed 7:00 PM');
  const [scheduleSuccess, setScheduleSuccess] = useState(false);
  const [showMatchRequest, setShowMatchRequest] = useState(false);
  const [matchRequests, setMatchRequests] = useState<MatchRequest[]>([]);
  const [requestTitle, setRequestTitle] = useState('');
  const [requestDetails, setRequestDetails] = useState('');
  const [requestGoal, setRequestGoal] = useState('Capstone Partner');

  const handleCreateMatchRequest = (event: React.FormEvent) => {
    event.preventDefault();
    if (!requestTitle.trim() || !requestDetails.trim()) return;
    setMatchRequests((current) => [{
      id: `match-request-${Date.now()}`,
      title: requestTitle.trim(),
      details: requestDetails.trim(),
      goal: requestGoal,
      createdAt: 'Just now',
    }, ...current]);
    setRequestTitle('');
    setRequestDetails('');
    setRequestGoal('Capstone Partner');
    setShowMatchRequest(false);
  };

  const handleRunMatchmaker = async () => {
    setIsMatching(true);
    try {
      const updatedPeers = await Promise.all(
        peers.map(async (peer) => {
          try {
            const res = await apiFetch('/api/ai/study-sync-match', {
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

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMessagePeer || !newMessageText.trim()) return;

    const newMsg: PeerMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: newMessageText.trim(),
      timestamp: 'Just now'
    };

    setChatMessages(prev => ({
      ...prev,
      [activeMessagePeer.id]: [...(prev[activeMessagePeer.id] || []), newMsg]
    }));

    setNewMessageText('');

    // Simulate realistic peer reply after short delay
    setTimeout(() => {
      const autoReply: PeerMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'peer',
        text: `Thanks for connecting! Let's collaborate on the ${targetGoal} study milestones.`,
        timestamp: 'Just now'
      };
      setChatMessages(prev => ({
        ...prev,
        [activeMessagePeer.id]: [...(prev[activeMessagePeer.id] || []), autoReply]
      }));
    }, 1200);
  };

  const handleBookSession = () => {
    setScheduleSuccess(true);
    setTimeout(() => {
      setScheduleSuccess(false);
    }, 3000);
  };

  const filteredPeers = peers.filter(p => {
    if (seekingType !== 'all' && p.seeking !== seekingType) return false;
    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      const matchName = p.name.toLowerCase().includes(q);
      const matchUni = p.university.toLowerCase().includes(q);
      const matchSkills = p.technicalSkills.some(s => s.name.toLowerCase().includes(q));
      if (!matchName && !matchUni && !matchSkills) return false;
    }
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

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              id="create-match-request-btn"
              onClick={() => setShowMatchRequest(true)}
              className="px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 bg-indigo-600 text-white hover:bg-indigo-500"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Match Request</span>
            </button>
            <button
            id="run-ai-matchmaking-btn"
            onClick={handleRunMatchmaker}
            disabled={isMatching}
            className={`px-3 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
              accessibility.highContrast
                ? 'bg-white text-black border-2 border-white'
                : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900'
            }`}
            >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{isMatching ? 'Calculating...' : 'Recalculate Synergy'}</span>
            </button>
          </div>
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

      {matchRequests.length > 0 && (
        <div className="space-y-2">
          {matchRequests.map((request) => (
            <div key={request.id} className="rounded-xl border border-indigo-200 bg-indigo-50 p-3 dark:border-indigo-900 dark:bg-indigo-950/40">
              <div className="flex items-start justify-between gap-3"><div><p className="text-xs font-bold text-indigo-800 dark:text-indigo-200">Your Match Request • {request.goal}</p><h2 className="mt-1 text-sm font-bold text-slate-900 dark:text-white">{request.title}</h2></div><span className="text-[10px] text-slate-500">{request.createdAt}</span></div>
              <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">{request.details}</p>
            </div>
          ))}
        </div>
      )}

      {/* Main Matching Grid & Synergy Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        
        {/* Peers List (7 cols) */}
        <div className="lg:col-span-7 space-y-2.5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <h2 className="font-semibold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
              <span>Available Matches ({filteredPeers.length})</span>
            </h2>

            <div className="flex flex-wrap items-center gap-2 text-xs w-full sm:w-auto">
              <div className="relative flex-1 sm:w-40">
                <Search className="w-3 h-3 text-slate-400 absolute left-2 top-2" />
                <input
                  type="text"
                  placeholder="Filter name, skill..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full pl-6 pr-2 py-1 text-xs rounded border border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </div>

              <select
                value={seekingType}
                onChange={(e) => setSeekingType(e.target.value)}
                className="px-2 py-1 rounded border border-slate-200 bg-white dark:bg-slate-800 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs"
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
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveMessagePeer(peer);
                        }}
                        className="px-2.5 py-1 rounded text-xs border border-slate-300 dark:border-slate-700 text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 font-semibold flex items-center gap-1"
                      >
                        <MessageSquare className="w-3 h-3" />
                        <span>Chat & Meet</span>
                      </button>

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

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  onClick={() => setActiveMessagePeer(selectedPeerForAudit)}
                  className="py-2 rounded border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Direct Chat</span>
                </button>

                <button
                  onClick={() => toggleConnect(selectedPeerForAudit.id)}
                  className={`py-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    connectedPeerIds.includes(selectedPeerForAudit.id)
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900'
                  }`}
                >
                  <Send className="w-3 h-3" />
                  <span>
                    {connectedPeerIds.includes(selectedPeerForAudit.id)
                      ? 'Invited'
                      : 'Invite to Sync'}
                  </span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 text-center text-xs text-slate-400">
              Select a peer to inspect synergy breakdown.
            </div>
          )}
        </div>

      </div>

      {/* Direct Message & Study Scheduling Modal */}
      {activeMessagePeer && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-3">
          <div className="w-full max-w-lg rounded-xl border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between bg-slate-50 dark:bg-slate-850">
              <div className="flex items-center gap-2.5">
                <img
                  src={activeMessagePeer.avatar}
                  alt={activeMessagePeer.name}
                  className="w-8 h-8 rounded-full object-cover border"
                />
                <div>
                  <h3 className="font-bold text-xs text-slate-900 dark:text-slate-100">{activeMessagePeer.name}</h3>
                  <p className="text-[10px] text-slate-500">{activeMessagePeer.department} • {activeMessagePeer.university}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveMessagePeer(null)}
                className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Study Session Scheduler Card */}
            <div className="p-3 bg-slate-100 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-700 text-xs flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                <span>Propose Study Slot:</span>
                <select
                  value={scheduledSlot}
                  onChange={(e) => setScheduledSlot(e.target.value)}
                  className="px-2 py-0.5 rounded bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 font-semibold"
                >
                  <option value="Wed 7:00 PM">Wed 7:00 PM (Zoom / Discord)</option>
                  <option value="Thu 4:30 PM">Thu 4:30 PM (Library Room B)</option>
                  <option value="Sat 11:00 AM">Sat 11:00 AM (Sprint Review)</option>
                </select>
              </div>

              <button
                onClick={handleBookSession}
                className="px-2.5 py-1 rounded bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 font-semibold flex items-center gap-1"
              >
                {scheduleSuccess ? <Check className="w-3 h-3 text-emerald-400" /> : <Clock className="w-3 h-3" />}
                <span>{scheduleSuccess ? 'Sent!' : 'Book'}</span>
              </button>
            </div>

            {/* Chat Body */}
            <div className="p-4 flex-1 overflow-y-auto space-y-2.5 text-xs">
              {(chatMessages[activeMessagePeer.id] || []).map((msg) => {
                const isMe = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`p-2.5 rounded-lg max-w-[80%] leading-relaxed ${
                        isMe
                          ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {msg.text}
                    </div>
                    <span className="text-[9px] text-slate-400 mt-0.5 px-1">{msg.timestamp}</span>
                  </div>
                );
              })}
            </div>

            {/* Message Input Footer */}
            <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-200 dark:border-slate-800 flex gap-2">
              <input
                type="text"
                value={newMessageText}
                onChange={(e) => setNewMessageText(e.target.value)}
                placeholder={`Message ${activeMessagePeer.name}...`}
                className="flex-1 px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
              />
              <button
                type="submit"
                className="px-3.5 py-1.5 rounded bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 text-xs font-semibold flex items-center gap-1"
              >
                <Send className="w-3 h-3" />
                <span>Send</span>
              </button>
            </form>

          </div>
        </div>
      )}

      {showMatchRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <form onSubmit={handleCreateMatchRequest} className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900" role="dialog" aria-modal="true" aria-labelledby="create-match-request-title">
            <div className="flex items-center justify-between"><div><h2 id="create-match-request-title" className="text-base font-bold text-slate-900 dark:text-white">Create Match Request</h2><p className="text-xs text-slate-500 dark:text-slate-400">Tell compatible scholars what you want to build or study.</p></div><button type="button" onClick={() => setShowMatchRequest(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close match request"><X className="h-4 w-4" /></button></div>
            <input required value={requestTitle} onChange={(event) => setRequestTitle(event.target.value)} placeholder="Request title, e.g. React + Django capstone team" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <select value={requestGoal} onChange={(event) => setRequestGoal(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"><option>Capstone Partner</option><option>Study Group</option><option>Exam Prep Buddy</option><option>Hackathon Team</option></select>
            <textarea required value={requestDetails} onChange={(event) => setRequestDetails(event.target.value)} placeholder="Describe the skills, course, timeline, or project requirements..." rows={4} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <button type="submit" className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500">Publish Match Request</button>
          </form>
        </div>
      )}

    </section>
  );
};
