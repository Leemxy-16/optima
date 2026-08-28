import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  MessageSquare, 
  Send, 
  Users, 
  User, 
  Sparkles, 
  Hash, 
  Globe, 
  Building2, 
  Search, 
  Code2, 
  HelpCircle, 
  CheckCircle2, 
  Flame, 
  Award, 
  Clock, 
  Plus, 
  Smile, 
  Paperclip,
  Share2,
  Lock,
  X
} from 'lucide-react';
import { useAuth } from '../../lib/AuthContext';
import { AccessibilitySettings, ChatChannel, ChatMessage } from '../../types';

interface StudyChatHubProps {
  initialChatTarget?: string;
  accessibility: AccessibilitySettings;
}

const DEFAULT_CHANNELS: ChatChannel[] = [
  {
    id: 'global-algorithms',
    name: 'Algorithms & Discrete Proofs',
    description: 'Dynamic programming, graph theory, NP-completeness, and asymptotic analysis help.',
    type: 'group',
    topicCategory: 'Algorithms & Data Structures',
    universityScope: 'global_inter_university',
    participantsCount: 420,
    lastMessage: 'Check the Bellman-Ford negative cycle relaxation proof snippet above!',
    lastMessageTime: '2m ago'
  },
  {
    id: 'global-systems',
    name: 'Operating Systems & Concurrency',
    description: 'Virtual memory paging, locks, threads, CPU scheduling, and kernel primitives.',
    type: 'group',
    topicCategory: 'Systems & Operating Systems',
    universityScope: 'global_inter_university',
    participantsCount: 318,
    lastMessage: 'Why do we need a test-and-set atomic instruction rather than standard boolean flags?',
    lastMessageTime: '15m ago'
  },
  {
    id: 'global-ml-ai',
    name: 'AI, Neural Nets & Matrix Calculus',
    description: 'Backpropagation, transformers, attention mechanisms, loss surfaces, and eigenvalues.',
    type: 'group',
    topicCategory: 'AI, ML & Data Science',
    universityScope: 'global_inter_university',
    participantsCount: 512,
    lastMessage: 'Remember that LoRA decomposes ΔW = B · A where rank r << d.',
    lastMessageTime: '4m ago'
  },
  {
    id: 'global-math-calculus',
    name: 'Multivariable Calculus & Linear Algebra',
    description: 'Jacobians, Green theorem, vector spaces, orthogonal projections, and eigen-basis.',
    type: 'group',
    topicCategory: 'Mathematics & Proofs',
    universityScope: 'global_inter_university',
    participantsCount: 280,
    lastMessage: 'The null space dimension + column space dimension equals number of columns!',
    lastMessageTime: '28m ago'
  },
  {
    id: 'uni-campus-room',
    name: 'Campus Main Hall & Study Sync',
    description: 'Connect with enrolled students from your university for campus group studies and exam discussions.',
    type: 'university_room',
    topicCategory: 'Exam Prep & Problem Clarifications',
    universityScope: 'my_university',
    participantsCount: 164,
    lastMessage: 'Anyone preparing for Midterm 2 in Lecture Hall 10 tomorrow?',
    lastMessageTime: 'Just now'
  }
];

const INITIAL_MESSAGES: Record<string, ChatMessage[]> = {
  'global-algorithms': [
    {
      id: 'm1',
      chatId: 'global-algorithms',
      senderId: 'user-mit-sarah',
      senderName: 'Sarah Chen',
      senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      senderUniversity: 'MIT',
      senderReputation: 1420,
      content: 'Can someone clarify when Bellman-Ford terminates early if no relaxations occur during an iteration?',
      timestamp: '11:20 AM',
      topicTag: 'Bellman-Ford',
      reactions: { '👍': 4, '💡': 2 },
      clarityHelpScore: 9
    },
    {
      id: 'm2',
      chatId: 'global-algorithms',
      senderId: 'user-harvard-marcus',
      senderName: 'Marcus Aurelius Vance',
      senderAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      senderUniversity: 'Harvard',
      senderReputation: 2150,
      content: 'If an entire pass over all |E| edges produces zero relaxation updates (`dist[v] > dist[u] + w(u, v)`), shortest paths have converged! You can break immediately instead of running the full |V|-1 passes.',
      timestamp: '11:22 AM',
      topicTag: 'Optimization',
      codeSnippet: `// Early termination optimization:\nfor (let i = 1; i <= V - 1; i++) {\n  let changed = false;\n  for (const [u, v, w] of edges) {\n    if (dist[u] + w < dist[v]) {\n      dist[v] = dist[u] + w;\n      changed = true;\n    }\n  }\n  if (!changed) break;\n}`,
      reactions: { '🔥': 8, '👏': 5 },
      clarityHelpScore: 18
    }
  ],
  'global-systems': [
    {
      id: 'm3',
      chatId: 'global-systems',
      senderId: 'user-berkeley-dev',
      senderName: 'David K.',
      senderAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      senderUniversity: 'UC Berkeley',
      senderReputation: 890,
      content: 'When a page fault occurs, does the MMU trap into kernel mode or can userspace handle page allocation directly?',
      timestamp: '10:45 AM',
      topicTag: 'Virtual Memory'
    },
    {
      id: 'm4',
      chatId: 'global-systems',
      senderId: 'user-cmu-priya',
      senderName: 'Priya Sharma',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      senderUniversity: 'CMU',
      senderReputation: 1840,
      content: 'The hardware MMU detects that the present bit in the Page Table Entry is 0, saves the faulting address to CR2 register, and triggers an interrupt vector 14 trap into the OS kernel page-fault handler!',
      timestamp: '10:48 AM',
      reactions: { '🧠': 6, '✅': 4 },
      clarityHelpScore: 12
    }
  ],
  'global-ml-ai': [
    {
      id: 'm5',
      chatId: 'global-ml-ai',
      senderId: 'user-stanford-leo',
      senderName: 'Leo Rodriguez',
      senderAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
      senderUniversity: 'Stanford',
      senderReputation: 1620,
      content: 'Why is standard backpropagation O(N) in compute relative to the number of graph operations?',
      timestamp: '11:05 AM',
      topicTag: 'Autodiff Theory'
    }
  ],
  'global-math-calculus': [
    {
      id: 'm6',
      chatId: 'global-math-calculus',
      senderId: 'user-oxford-emma',
      senderName: 'Emma Watson-Reid',
      senderAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      senderUniversity: 'Oxford',
      senderReputation: 1980,
      content: 'Remember: A symmetric real matrix always has an orthonormal basis of eigenvectors (Spectral Theorem)!',
      timestamp: '09:30 AM',
      reactions: { '📐': 7 }
    }
  ],
  'uni-campus-room': [
    {
      id: 'm7',
      chatId: 'uni-campus-room',
      senderId: 'user-campus-1',
      senderName: 'Elena Rostova',
      senderAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      senderUniversity: 'MIT',
      senderReputation: 1100,
      content: 'Welcome to the Opitam campus channel! Feel free to ask about problem set deadlines or find study partners for finals.',
      timestamp: '08:00 AM'
    }
  ]
};

const DIRECT_PEERS = [
  {
    id: 'peer-elena',
    name: 'Elena Rostova',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    university: 'MIT',
    major: 'Computer Systems',
    points: 1750,
    status: 'online',
    lastMessage: 'Thanks for sending the lecture notes!',
    lastTime: '10m ago'
  },
  {
    id: 'peer-marcus',
    name: 'Marcus Vance',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    university: 'Harvard',
    major: 'Computer Science & AI',
    points: 2150,
    status: 'online',
    lastMessage: 'Let us sync on the Raft consensus simulation.',
    lastTime: '1h ago'
  },
  {
    id: 'peer-priya',
    name: 'Priya Sharma',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    university: 'CMU',
    major: 'Distributed Databases',
    points: 1840,
    status: 'offline',
    lastMessage: 'Check problem 4 in the repository.',
    lastTime: 'Yesterday'
  }
];

export const StudyChatHub: React.FC<StudyChatHubProps> = ({
  initialChatTarget,
  accessibility
}) => {
  const { user, profile, addReputationPoints } = useAuth();
  
  const [channels, setChannels] = useState<ChatChannel[]>(DEFAULT_CHANNELS);
  const [activeChatId, setActiveChatId] = useState<string>(() => {
    if (initialChatTarget) {
      const match = DEFAULT_CHANNELS.find(c => 
        c.name.toLowerCase().includes(initialChatTarget.toLowerCase()) ||
        c.id.includes(initialChatTarget.toLowerCase())
      );
      if (match) return match.id;
    }
    return 'global-algorithms';
  });

  const [chatType, setChatType] = useState<'channels' | 'direct' | 'my_campus'>('channels');
  const [selectedDirectPeer, setSelectedDirectPeer] = useState<any>(null);
  
  const [messages, setMessages] = useState<Record<string, ChatMessage[]>>(INITIAL_MESSAGES);
  const [inputText, setInputText] = useState('');
  const [includeCode, setIncludeCode] = useState(false);
  const [codeSnippet, setCodeSnippet] = useState('');
  const [topicTag, setTopicTag] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateRoom, setShowCreateRoom] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomTopic, setNewRoomTopic] = useState('Mathematics & Proofs');
  const [newRoomDescription, setNewRoomDescription] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeChatId, selectedDirectPeer]);

  const activeChannel = useMemo(() => {
    return channels.find(c => c.id === activeChatId) || channels[0];
  }, [channels, activeChatId]);

  const currentChatKey = selectedDirectPeer ? `dm-${selectedDirectPeer.id}` : activeChatId;
  const currentMessages = messages[currentChatKey] || [];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() && !codeSnippet.trim()) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      chatId: currentChatKey,
      senderId: profile.uid,
      senderName: profile.name,
      senderAvatar: profile.avatar,
      senderUniversity: profile.university,
      senderReputation: profile.reputationPoints,
      content: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      topicTag: topicTag.trim() || undefined,
      codeSnippet: includeCode && codeSnippet.trim() ? codeSnippet.trim() : undefined,
      reactions: {}
    };

    setMessages(prev => ({
      ...prev,
      [currentChatKey]: [...(prev[currentChatKey] || []), newMsg]
    }));

    // Reward points for academic participation
    addReputationPoints(10, 'Participated in academic topic chat');

    setInputText('');
    setCodeSnippet('');
    setIncludeCode(false);
    setTopicTag('');
  };

  const handleAddReaction = (msgId: string, emoji: string) => {
    setMessages(prev => {
      const list = prev[currentChatKey] || [];
      const updated = list.map(m => {
        if (m.id === msgId) {
          const currentReactions = { ...(m.reactions || {}) };
          currentReactions[emoji] = (currentReactions[emoji] || 0) + 1;
          return { ...m, reactions: currentReactions };
        }
        return m;
      });
      return { ...prev, [currentChatKey]: updated };
    });
    addReputationPoints(2, 'Reacted to helpful peer explanation');
  };

  const handleCreateRoom = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newRoomName.trim() || !newRoomDescription.trim()) return;
    const room: ChatChannel = {
      id: `room-${Date.now()}`,
      name: newRoomName.trim(),
      description: newRoomDescription.trim(),
      type: 'group',
      topicCategory: newRoomTopic as ChatChannel['topicCategory'],
      universityScope: 'global_inter_university',
      participantsCount: 1,
      lastMessage: 'Room created. Start the first discussion.',
      lastMessageTime: 'Just now',
    };
    setChannels((current) => [room, ...current]);
    setMessages((current) => ({ ...current, [room.id]: [] }));
    setActiveChatId(room.id);
    setChatType('channels');
    setSelectedDirectPeer(null);
    setNewRoomName('');
    setNewRoomDescription('');
    setShowCreateRoom(false);
  };

  return (
    <div 
      className={`rounded-2xl border shadow-xl overflow-hidden flex flex-col h-[780px] ${
        accessibility.highContrast 
          ? 'bg-black text-white border-2 border-white' 
          : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800 text-slate-900 dark:text-slate-100'
      }`}
      id="study-chat-container"
    >
      {/* Top Header Bar */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {selectedDirectPeer 
                  ? `1-on-1 Clarity: ${selectedDirectPeer.name}`
                  : activeChannel.name}
              </h2>
              {selectedDirectPeer ? (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                  {selectedDirectPeer.university}
                </span>
              ) : (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  activeChannel.universityScope === 'my_university'
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200'
                }`}>
                  {activeChannel.universityScope === 'my_university' ? `${profile.university} Campus` : 'Inter-University'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
              {selectedDirectPeer 
                ? `Collaborating with ${selectedDirectPeer.major} scholar • ${selectedDirectPeer.points} pts`
                : activeChannel.description}
            </p>
          </div>
        </div>

        {/* Reputation and active student status */}
        <div className="flex items-center gap-2 self-end sm:self-auto">
          <div className="px-3 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs font-bold text-indigo-700 dark:text-indigo-300 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-indigo-600" />
            <span>+10 pts per academic answer</span>
          </div>
        </div>
      </div>

      {/* Main Chat Layout: Left Navigation + Right Chat Thread */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Channels & Peer DMs */}
        <div className="w-72 sm:w-80 border-r border-slate-200 dark:border-slate-800 flex flex-col bg-slate-50/50 dark:bg-slate-900/50 shrink-0">
          {/* Switcher: Global Channels vs Campus Hub vs Direct 1-on-1 */}
          <div className="p-2 border-b border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-1">
            <button
              id="chat-tab-channels"
              onClick={() => {
                setChatType('channels');
                setSelectedDirectPeer(null);
                setActiveChatId('global-algorithms');
              }}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-bold text-center transition-all ${
                chatType === 'channels' && !selectedDirectPeer
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              Inter-Uni
            </button>

            <button
              id="chat-tab-my-campus"
              onClick={() => {
                setChatType('my_campus');
                setSelectedDirectPeer(null);
                setActiveChatId('uni-campus-room');
              }}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-bold text-center transition-all ${
                chatType === 'my_campus' && !selectedDirectPeer
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              My Campus
            </button>

            <button
              id="chat-tab-direct"
              onClick={() => {
                setChatType('direct');
                if (!selectedDirectPeer) setSelectedDirectPeer(DIRECT_PEERS[0]);
              }}
              className={`py-1.5 px-2 rounded-lg text-[11px] font-bold text-center transition-all ${
                chatType === 'direct' || selectedDirectPeer
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              1-on-1 Peers
            </button>
          </div>

          {/* List Area */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {chatType === 'direct' || selectedDirectPeer ? (
              // Direct 1-on-1 Peer List
              <div className="space-y-1">
                <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
                  <span>Direct Topic Clarity</span>
                  <span>{DIRECT_PEERS.length} Online</span>
                </div>
                {DIRECT_PEERS.map(peer => (
                  <button
                    key={peer.id}
                    id={`peer-dm-btn-${peer.id}`}
                    onClick={() => setSelectedDirectPeer(peer)}
                    className={`w-full p-2.5 rounded-xl text-left flex items-start gap-2.5 transition-all ${
                      selectedDirectPeer?.id === peer.id
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 shadow-xs'
                        : 'hover:bg-slate-100 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="relative shrink-0">
                      <img src={peer.avatar} alt={peer.name} className="w-8 h-8 rounded-full object-cover" />
                      <span className={`w-2.5 h-2.5 rounded-full absolute -bottom-0.5 -right-0.5 border-2 border-white dark:border-slate-900 ${
                        peer.status === 'online' ? 'bg-emerald-500' : 'bg-slate-400'
                      }`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {peer.name}
                        </span>
                        <span className="text-[10px] text-slate-400 shrink-0">{peer.lastTime}</span>
                      </div>
                      <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold truncate">
                        {peer.university} • {peer.points} pts
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {peer.lastMessage}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              // Group / Campus Rooms
              <div className="space-y-1">
                <div className="flex items-center justify-between px-2 py-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    {chatType === 'my_campus' ? `${profile.university} Discussion Halls` : 'Topic Group Clarifications'}
                  </div>
                  {chatType === 'channels' && (
                    <button type="button" onClick={() => setShowCreateRoom(true)} className="flex items-center gap-1 rounded-lg bg-indigo-600 px-2 py-1 text-[10px] font-bold text-white hover:bg-indigo-500" aria-label="Create chat room">
                      <Plus className="h-3 w-3" /> Create Room
                    </button>
                  )}
                </div>
                {channels
                  .filter(c => chatType === 'my_campus' ? c.universityScope === 'my_university' : c.universityScope !== 'my_university')
                  .map(channel => (
                    <button
                      key={channel.id}
                      id={`channel-select-${channel.id}`}
                      onClick={() => {
                        setSelectedDirectPeer(null);
                        setActiveChatId(channel.id);
                      }}
                      className={`w-full p-2.5 rounded-xl text-left flex items-start gap-2.5 transition-all ${
                        activeChatId === channel.id && !selectedDirectPeer
                          ? 'bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 shadow-xs'
                          : 'hover:bg-slate-100 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0">
                        <Hash className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {channel.name}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {channel.participantsCount} scholars discussing
                        </div>
                        <p className="text-[11px] text-slate-600 dark:text-slate-300 truncate mt-0.5 font-medium">
                          {channel.lastMessage}
                        </p>
                      </div>
                    </button>
                  ))}
              </div>
            )}
          </div>

          {/* Current User Snapshot at Bottom */}
          <div className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between">
            <div className="flex items-center gap-2 min-w-0">
              <img src={profile.avatar} alt={profile.name} className="w-8 h-8 rounded-full object-cover shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{profile.name}</div>
                <div className="text-[10px] text-indigo-600 dark:text-indigo-400 font-semibold truncate">{profile.university} • {profile.reputationPoints} pts</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Chat Thread & Messages Area */}
        <div className="flex-1 flex flex-col bg-white dark:bg-slate-950 overflow-hidden">
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {/* Welcome banner inside topic */}
            <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-center max-w-lg mx-auto">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mx-auto mb-1.5" />
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">
                Educational Clarity & Problem Resolution
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Every peer can explain formulas, share code, and post proof steps. Respectful academic discussions earn reputation points.
              </p>
            </div>

            {/* Render Messages */}
            {currentMessages.map((msg) => {
              const isMe = msg.senderId === profile.uid;

              return (
                <div 
                  key={msg.id} 
                  id={`chat-msg-${msg.id}`}
                  className={`flex items-start gap-3 ${isMe ? 'flex-row-reverse' : ''}`}
                >
                  <img 
                    src={msg.senderAvatar} 
                    alt={msg.senderName} 
                    className="w-9 h-9 rounded-full object-cover shadow-xs shrink-0"
                  />

                  <div className={`max-w-xl space-y-1.5 ${isMe ? 'items-end' : ''}`}>
                    {/* Header: Name, University badge & time */}
                    <div className={`flex items-center gap-2 ${isMe ? 'justify-end' : ''}`}>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        {msg.senderName}
                      </span>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        {msg.senderUniversity}
                      </span>
                      <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                    </div>

                    {/* Topic badge if attached */}
                    {msg.topicTag && (
                      <div className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900`}>
                        <span>Topic: #{msg.topicTag}</span>
                      </div>
                    )}

                    {/* Message Bubble */}
                    <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                      isMe 
                        ? 'bg-indigo-600 text-white rounded-tr-xs' 
                        : 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100 rounded-tl-xs'
                    }`}>
                      <p className="whitespace-pre-wrap">{msg.content}</p>

                      {/* Code Snippet Box */}
                      {msg.codeSnippet && (
                        <div className="mt-2.5 p-3 rounded-lg bg-slate-900 text-slate-100 font-mono text-[11px] overflow-x-auto border border-slate-800">
                          <div className="flex items-center justify-between text-slate-400 text-[10px] pb-1 border-b border-slate-800 mb-2">
                            <span>Code Snippet</span>
                            <span>Executable Logic</span>
                          </div>
                          <pre>{msg.codeSnippet}</pre>
                        </div>
                      )}
                    </div>

                    {/* Reactions & Action Bar */}
                    <div className={`flex items-center gap-1.5 pt-0.5 ${isMe ? 'justify-end' : ''}`}>
                      {Object.entries(msg.reactions || {}).map(([emoji, count]) => (
                        <button
                          key={emoji}
                          onClick={() => handleAddReaction(msg.id, emoji)}
                          className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-300 flex items-center gap-1 transition-colors"
                        >
                          <span>{emoji}</span>
                          <span>{count}</span>
                        </button>
                      ))}

                      {/* Quick Add Reaction buttons */}
                      <button
                        onClick={() => handleAddReaction(msg.id, '💡')}
                        className="text-[11px] text-slate-400 hover:text-amber-500 transition-colors p-1"
                        title="Helpful Insight"
                      >
                        💡
                      </button>
                      <button
                        onClick={() => handleAddReaction(msg.id, '👍')}
                        className="text-[11px] text-slate-400 hover:text-indigo-500 transition-colors p-1"
                        title="Upvote Explanation"
                      >
                        👍
                      </button>
                      <button
                        onClick={() => handleAddReaction(msg.id, '🔥')}
                        className="text-[11px] text-slate-400 hover:text-rose-500 transition-colors p-1"
                        title="Brilliant Proof"
                      >
                        🔥
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}

            <div ref={messagesEndRef} />
          </div>

          {/* Input & Form Composer */}
          <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 space-y-2">
            {/* Optional Topic Tag & Code Toggle Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={topicTag}
                  onChange={(e) => setTopicTag(e.target.value)}
                  placeholder="Optional Topic (e.g. Raft Consensus, Page Paging)..."
                  className="px-2.5 py-1 text-[11px] rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden w-48 sm:w-60"
                />

                <button
                  type="button"
                  onClick={() => setIncludeCode(!includeCode)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border flex items-center gap-1 transition-colors ${
                    includeCode 
                      ? 'bg-indigo-600 text-white border-indigo-600' 
                      : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                  }`}
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>{includeCode ? 'Remove Code Box' : 'Attach Code/Proof'}</span>
                </button>
              </div>

              <div className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                Press Enter to send explanation
              </div>
            </div>

            {/* Code Box Expansion if toggled */}
            {includeCode && (
              <div>
                <textarea
                  rows={3}
                  value={codeSnippet}
                  onChange={(e) => setCodeSnippet(e.target.value)}
                  placeholder="// Paste algorithm, proof steps, or code snippet here..."
                  className="w-full p-2.5 text-xs font-mono rounded-lg border border-indigo-300 dark:border-indigo-800 bg-slate-900 text-slate-100 focus:outline-hidden"
                />
              </div>
            )}

            {/* Message Input & Send Form */}
            <form onSubmit={handleSendMessage} className="flex items-center gap-2">
              <input
                id="chat-message-input"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={selectedDirectPeer 
                  ? `Message ${selectedDirectPeer.name} for 1-on-1 topic clarity...`
                  : `Ask a question or explain a concept in ${activeChannel.name}...`}
                className="flex-1 px-4 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-indigo-500 font-medium"
              />

              <button
                type="submit"
                id="send-chat-message-btn"
                disabled={!inputText.trim() && !codeSnippet.trim()}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow-md transition-all"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      {showCreateRoom && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <form onSubmit={handleCreateRoom} className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900" role="dialog" aria-modal="true" aria-labelledby="create-room-title">
            <div className="flex items-center justify-between">
              <div><h3 id="create-room-title" className="text-base font-bold text-slate-900 dark:text-white">Create Chat Room</h3><p className="text-xs text-slate-500 dark:text-slate-400">Start a focused space for peer learning.</p></div>
              <button type="button" onClick={() => setShowCreateRoom(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close create room"><X className="h-4 w-4" /></button>
            </div>
            <input required value={newRoomName} onChange={(event) => setNewRoomName(event.target.value)} placeholder="Room name, e.g. Real Analysis Proof Clinic" className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <select value={newRoomTopic} onChange={(event) => setNewRoomTopic(event.target.value)} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
              <option>Mathematics & Proofs</option><option>Algorithms & Data Structures</option><option>Systems & Operating Systems</option><option>AI, ML & Data Science</option><option>General Academics</option>
            </select>
            <textarea required value={newRoomDescription} onChange={(event) => setNewRoomDescription(event.target.value)} placeholder="What will students work on together?" rows={3} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800" />
            <button type="submit" className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-500">Create Room</button>
          </form>
        </div>
      )}
    </div>
  );
};
