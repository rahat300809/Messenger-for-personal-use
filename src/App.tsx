/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback, useImperativeHandle, useMemo, forwardRef, createContext } from 'react';
import { 
  auth, 
  db, 
  loginWithGoogle, 
  logout, 
  handleFirestoreError, 
  OperationType 
} from './lib/firebase';
import { 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  serverTimestamp, 
  orderBy, 
  setDoc, 
  doc, 
  getDoc,
  limit,
  updateDoc,
  getDocs,
  deleteDoc,
  Timestamp,
  arrayUnion,
  arrayRemove
} from 'firebase/firestore';
import { 
  MessageCircle, 
  Search, 
  MoreVertical, 
  Send, 
  LogOut, 
  Plus, 
  User as UserIcon,
  UserPlus,
  ArrowLeft,
  Users,
  X,
  Mail,
  Bell,
  Trash2,
  Settings,
  UserMinus,
  Crown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, isToday, isYesterday } from 'date-fns';
import { UserProfile, Chat, Message } from './types';
import confetti from 'canvas-confetti';

// --- Interfaces ---
interface Toast {
  id: string;
  chatId: string;
  title: string;
  body: string;
}

// --- Components ---

const LoadingScreen = () => (
  <div className="h-screen w-screen flex items-center justify-center bg-white">
    <motion.div 
      animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
      transition={{ repeat: Infinity, duration: 2 }}
      className="text-purple-600"
    >
      <MessageCircle size={80} fill="currentColor" />
    </motion.div>
  </div>
);

const GoogleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" className="w-5 h-5">
    <g fillRule="evenodd" fill="none">
      <g fillRule="nonzero" transform="translate(3,2)">
        <path fill="#4285F4" d="M57.8 30.15c0-2.42-.22-4.19-.64-6.03H29.5v10.95h16.25c-.33 2.72-2.1 6.82-5.03 9.57l-.05.37 8.76 6.78.61.06C54.6 46.7 57.81 39.13 57.81 30.15z"/>
        <path fill="#34A853" d="M29.5 59c7.96 0 14.65-2.62 19.53-7.14l-9.31-7.21c-2.49 1.74-5.83 2.95-10.22 2.95-7.8 0-14.42-5.15-16.78-12.26l-.35.03-9.1 7.05-.12.33C7.99 52.37 17.96 59 29.5 59z"/>
        <path fill="#FBBC05" d="M12.72 35.33A18.27 18.27 0 0 1 11.73 29.5c0-2.03.36-3.99.95-5.84l-.02-.37-9.21-7.16-.3.14A29.5 29.5 0 0 0 0 29.5c0 4.75 1.15 9.24 3.14 13.23l9.58-7.4z"/>
        <path fill="#EB4335" d="M29.5 11.41c5.54 0 9.27 2.39 11.4 4.39l8.32-8.12C44.11 2.92 37.46 0 29.5 0 17.96 0 7.99 6.62 3.14 16.26l9.57 7.4C15.08 16.55 21.7 11.41 29.5 11.41z"/>
      </g>
    </g>
  </svg>
);

const LoginScreen = () => {
  const [isHovered, setIsHovered] = useState(false);
  const [ripples, setRipples] = useState<{id:number, x:number, y:number}[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let animId: number;
    let t = 0;
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener('resize', resize);
    const blobs = [
      { x: 0.2, y: 0.3, r: 0.35, color: 'rgba(147,51,234,0.18)', speed: 0.0008 },
      { x: 0.8, y: 0.2, r: 0.3, color: 'rgba(99,102,241,0.15)', speed: 0.001 },
      { x: 0.6, y: 0.75, r: 0.4, color: 'rgba(168,85,247,0.12)', speed: 0.0006 },
      { x: 0.1, y: 0.8, r: 0.25, color: 'rgba(79,70,229,0.1)', speed: 0.0012 },
    ];
    const draw = () => {
      t++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      blobs.forEach((b, i) => {
        const cx = (b.x + Math.sin(t * b.speed + i) * 0.12) * canvas.width;
        const cy = (b.y + Math.cos(t * b.speed * 1.3 + i) * 0.1) * canvas.height;
        const r = b.r * Math.min(canvas.width, canvas.height);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, b.color);
        g.addColorStop(1, 'transparent');
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fillStyle = g;
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(animId); window.removeEventListener('resize', resize); };
  }, []);

  const handleGoogleLogin = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const id = Date.now();
    setRipples(prev => [...prev, { id, x: e.clientX - rect.left, y: e.clientY - rect.top }]);
    setTimeout(() => setRipples(prev => prev.filter(r => r.id !== id)), 600);
    try {
      await loginWithGoogle();
    } catch (error: any) {
      console.error('Google Login Error:', error);
      alert('Google Login failed: ' + (error.message || 'Unknown error'));
    }
  };

  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center relative overflow-hidden bg-white">
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />
      
      {/* Floating decorations */}
      <motion.div
        animate={{ y: [0, -12, 0], rotate: [0, 5, 0] }}
        transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
        className="absolute top-[10%] right-[12%] w-16 h-16 rounded-2xl bg-purple-100 border border-purple-200 flex items-center justify-center opacity-60"
      >
        <MessageCircle size={28} className="text-purple-500" />
      </motion.div>
      <motion.div
        animate={{ y: [0, 10, 0], rotate: [0, -4, 0] }}
        transition={{ repeat: Infinity, duration: 8, ease: 'easeInOut', delay: 1 }}
        className="absolute bottom-[18%] left-[8%] w-12 h-12 rounded-xl bg-indigo-100 border border-indigo-200 flex items-center justify-center opacity-50"
      >
        <Users size={20} className="text-indigo-500" />
      </motion.div>
      <motion.div
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut', delay: 0.5 }}
        className="absolute top-[20%] left-[10%] w-8 h-8 rounded-full bg-purple-200 opacity-40"
      />
      <motion.div
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 2 }}
        className="absolute bottom-[30%] right-[8%] w-5 h-5 rounded-full bg-indigo-300 opacity-30"
      />

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 bg-white/80 backdrop-blur-2xl rounded-[40px] border border-gray-100 shadow-2xl shadow-purple-100/50 p-10 flex flex-col items-center w-full max-w-sm mx-4"
      >
        {/* Logo */}
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ delay: 0.15, type: 'spring', stiffness: 260, damping: 18 }}
          className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center mb-6 shadow-xl shadow-purple-500/30"
        >
          <MessageCircle size={40} fill="white" className="text-white" />
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="text-3xl font-bold text-gray-900 mb-2 tracking-tight"
        >
          EtherChat
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28 }}
          className="text-gray-500 text-sm text-center mb-8 leading-relaxed"
        >
          Real-time messaging — see what they type,{' '}<br />
          <span className="text-purple-600 font-semibold">keystroke by keystroke.</span>
        </motion.p>

        {/* Divider with label */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.34 }}
          className="w-full flex items-center gap-3 mb-6"
        >
          <div className="flex-1 h-px bg-gray-100" />
          <span className="text-xs text-gray-400 font-medium uppercase tracking-widest">Continue with</span>
          <div className="flex-1 h-px bg-gray-100" />
        </motion.div>

        {/* Google Button */}
        <motion.button
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          onClick={handleGoogleLogin}
          className="relative w-full overflow-hidden flex items-center justify-center gap-3 py-4 px-6 rounded-2xl border-2 border-gray-100 bg-white hover:border-purple-200 hover:bg-purple-50/50 transition-all duration-200 font-semibold text-gray-700 text-[15px] shadow-sm hover:shadow-md active:scale-[0.98] group"
        >
          {/* Ripple effects */}
          {ripples.map(r => (
            <motion.span
              key={r.id}
              initial={{ scale: 0, opacity: 0.4 }}
              animate={{ scale: 10, opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="absolute w-8 h-8 rounded-full bg-purple-200 pointer-events-none"
              style={{ left: r.x - 16, top: r.y - 16 }}
            />
          ))}
          <motion.div animate={{ rotate: isHovered ? 360 : 0 }} transition={{ duration: 0.4 }}>
            <GoogleIcon />
          </motion.div>
          <span>Continue with Google</span>
          <motion.div
            animate={{ x: isHovered ? 3 : 0, opacity: isHovered ? 1 : 0 }}
            className="absolute right-5 text-purple-500"
          >
            →
          </motion.div>
        </motion.button>

        {/* Features row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-8 grid grid-cols-3 gap-3 w-full"
        >
          {[
            { icon: '⚡', label: 'Instant' },
            { icon: '🔴', label: 'Live Typing' },
            { icon: '🔒', label: 'Secure' },
          ].map(f => (
            <div key={f.label} className="flex flex-col items-center gap-1 bg-gray-50 rounded-2xl py-3">
              <span className="text-lg">{f.icon}</span>
              <span className="text-[11px] font-semibold text-gray-500">{f.label}</span>
            </div>
          ))}
        </motion.div>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="absolute bottom-6 text-xs text-gray-400 z-10"
      >
        By continuing, you agree to our Terms of Service.
      </motion.p>
    </div>
  );
};

function App() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [chatsLoading, setChatsLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [chats, setChats] = useState<Chat[]>(() => {
    try { return JSON.parse(localStorage.getItem('ec_chats') || '[]'); } catch { return []; }
  });
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  
  // Search & Modals
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [activeTab, setActiveTab] = useState<'chats' | 'search'>('chats');
  
  const [isGroupModalOpen, setIsGroupModalOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupParticipants, setGroupParticipants] = useState<UserProfile[]>([]);
  const [groupSearchQuery, setGroupSearchQuery] = useState('');
  const [groupSearchResults, setGroupSearchResults] = useState<UserProfile[]>([]);

  // Manage Group Modal
  const [isManageGroupOpen, setIsManageGroupOpen] = useState(false);
  const [manageGroupMembers, setManageGroupMembers] = useState<UserProfile[]>([]);
  const [manageSearchQuery, setManageSearchQuery] = useState('');
  const [manageSearchResults, setManageSearchResults] = useState<UserProfile[]>([]);

  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isMobileView, setIsMobileView] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastMessageTimesRef = useRef<Record<string, number>>({});
  const selectedChatRef = useRef<Chat | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Keep ref in sync for event listeners
  useEffect(() => {
    selectedChatRef.current = selectedChat;
  }, [selectedChat]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      if (u) {
        try {
          const userRef = doc(db, 'users', u.uid);
          const snap = await getDoc(userRef);
          
          if (!snap.exists()) {
            await setDoc(userRef, {
              uid: u.uid,
              displayName: u.displayName || 'Anonymous User',
              email: u.email || '',
              photoURL: u.photoURL || '',
              status: 'online',
              lastSeen: serverTimestamp()
            });
          } else {
            await updateDoc(userRef, {
              status: 'online',
              lastSeen: serverTimestamp(),
              displayName: u.displayName || snap.data().displayName,
              photoURL: u.photoURL || snap.data().photoURL
            });
          }
        } catch (error: any) {
          console.error("Failed to sync user profile to Firestore:", error);
          alert("Firestore Sync Error: " + error.message);
        }
        setUser(u);
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    const handleResize = () => setIsMobileView(window.innerWidth < 768);
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => {
      unsubscribe();
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Fetch Chats & Listen for new messages (Toasts)
  useEffect(() => {
    if (!user) return;
    setChatsLoading(true);

    const q = query(
      collection(db, 'chats'),
      where('participantIds', 'array-contains', user.uid)
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      // Toast logic on changes
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added' || change.type === 'modified') {
          const data = change.doc.data();
          const chatID = change.doc.id;
          const lastMsg = data.lastMessage;
          if (lastMsg?.timestamp) {
            const msgTime = lastMsg.timestamp.toMillis ? lastMsg.timestamp.toMillis() : Date.now();
            const prevTime = lastMessageTimesRef.current[chatID];
            if (prevTime && msgTime > prevTime && lastMsg.senderId !== user.uid && selectedChatRef.current?.id !== chatID) {
              const title = data.type === 'group' ? data.groupName : 'New Message';
              const id = Date.now().toString();
              setToasts(prev => [...prev, { id, chatId: chatID, title, body: lastMsg.text }]);
              setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 5000);
            }
            lastMessageTimesRef.current[chatID] = msgTime;
          }
        }
      });

      // PARALLEL fetch all user profiles needed for DMs
      const dmDocs = snapshot.docs.filter(d => d.data().type === 'dm');
      const otherIds = [...new Set(
        dmDocs.map(d => d.data().participantIds.find((id: string) => id !== user.uid)).filter(Boolean)
      )] as string[];

      const profileSnaps = await Promise.all(otherIds.map(id => getDoc(doc(db, 'users', id))));
      const profileMap: Record<string, { displayName: string; photoURL: string }> = {};
      profileSnaps.forEach(snap => {
        if (snap.exists()) profileMap[snap.id] = { displayName: snap.data().displayName, photoURL: snap.data().photoURL || '' };
      });

      const chatList: Chat[] = snapshot.docs.map(d => {
        const data = d.data();
        let displayName = data.groupName || 'Group Chat';
        let photoURL = '';
        if (data.type === 'dm') {
          const otherId = data.participantIds.find((id: string) => id !== user.uid);
          if (otherId && profileMap[otherId]) { displayName = profileMap[otherId].displayName; photoURL = profileMap[otherId].photoURL; }
        }
        return { id: d.id, ...data, displayName, photoURL } as Chat;
      });

      chatList.sort((a, b) => {
        const tA = a.lastMessage?.timestamp?.toMillis ? a.lastMessage.timestamp.toMillis() : 0;
        const tB = b.lastMessage?.timestamp?.toMillis ? b.lastMessage.timestamp.toMillis() : 0;
        return tB - tA;
      });

      setChats(chatList);
      setChatsLoading(false);
      // Cache for instant next load
      try { localStorage.setItem('ec_chats', JSON.stringify(chatList.map(c => ({ ...c, draftMessages: undefined, typingState: undefined })))); } catch {}
    }, (error) => { handleFirestoreError(error, OperationType.LIST, 'chats'); setChatsLoading(false); });

    return unsubscribe;
  }, [user]);

  // Fetch Messages for Selected Chat
  useEffect(() => {
    if (!selectedChat) { setMessages([]); return; }
    setMessagesLoading(true);

    const q = query(
      collection(db, 'chats', selectedChat.id, 'messages'),
      orderBy('timestamp', 'asc'),
      limit(150)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Message)));
      setMessagesLoading(false);
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }, (error) => { handleFirestoreError(error, OperationType.LIST, `chats/${selectedChat.id}/messages`); setMessagesLoading(false); });

    return unsubscribe;
  }, [selectedChat]);

  // Universal prefix search helper
  const prefixSearch = async (q: string, exclude: string[] = []): Promise<UserProfile[]> => {
    const lq = q.toLowerCase().trim();
    const q1 = query(collection(db, 'users'), where('displayName', '>=', q), where('displayName', '<=', q + '\uf8ff'), limit(8));
    const q2 = query(collection(db, 'users'), where('email', '>=', lq), where('email', '<=', lq + '\uf8ff'), limit(8));
    const [s1, s2] = await Promise.all([getDocs(q1), getDocs(q2)]);
    const all = [...s1.docs, ...s2.docs];
    return Array.from(new Map(all.map(d => [d.id, d.data() as UserProfile])).values())
      .filter(u => !exclude.includes(u.uid));
  };

  // Search Logic (Global) - starts at 1 char
  useEffect(() => {
    if (!searchQuery.trim()) { setSearchResults([]); return; }
    const go = async () => {
      try {
        const results = await prefixSearch(searchQuery, [user?.uid || '']);
        setSearchResults(results.slice(0, 8));
      } catch (e: any) { console.error('Search failed:', e); }
    };
    const t = setTimeout(go, 200);
    return () => clearTimeout(t);
  }, [searchQuery, user]);

  // Search Logic (Group Modal) - starts at 1 char
  useEffect(() => {
    if (!groupSearchQuery.trim()) { setGroupSearchResults([]); return; }
    const go = async () => {
      try {
        const exclude = [user?.uid || '', ...groupParticipants.map(p => p.uid)];
        const results = await prefixSearch(groupSearchQuery, exclude);
        setGroupSearchResults(results.slice(0, 6));
      } catch {}
    };
    const t = setTimeout(go, 200);
    return () => clearTimeout(t);
  }, [groupSearchQuery, user, groupParticipants]);

  const lastDraftTimeRef = useRef(0);

  const handleTyping = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedChat || !user) return;
    const text = e.target.value;
    
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    const now = Date.now();
    if (now - lastDraftTimeRef.current > 600 || text === '') {
      lastDraftTimeRef.current = now;
      try {
        await updateDoc(doc(db, 'chats', selectedChat.id), {
          [`draftMessages.${user.uid}`]: text,
          [`typingState.${user.uid}`]: text.length > 0
        });
      } catch (e) {}
    }
    
    if (text.trim()) {
      typingTimeoutRef.current = setTimeout(async () => {
        try {
          await updateDoc(doc(db, 'chats', selectedChat.id), {
            [`draftMessages.${user.uid}`]: '',
            [`typingState.${user.uid}`]: false
          });
        } catch (e) {}
      }, 3000);
    }
  };

  const handleSendMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem('message') as HTMLInputElement;
    const text = input.value.trim();
    if (!text || !selectedChat || !user) return;
    input.value = '';

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);

    try {
      const msgData = {
        chatId: selectedChat.id,
        senderId: user.uid,
        senderName: user.displayName || 'Unknown',
        senderPhotoURL: user.photoURL || '',
        text,
        timestamp: serverTimestamp(),
        type: 'text'
      };
      await addDoc(collection(db, 'chats', selectedChat.id, 'messages'), msgData);
      await updateDoc(doc(db, 'chats', selectedChat.id), {
        lastMessage: { text, senderId: user.uid, timestamp: serverTimestamp() },
        [`draftMessages.${user.uid}`]: '',
        [`typingState.${user.uid}`]: false
      });
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, `chats/${selectedChat.id}/messages`);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!selectedChat) return;
    try {
      await deleteDoc(doc(db, 'chats', selectedChat.id, 'messages', messageId));
    } catch (e: any) {
      console.error("Failed to delete message:", e);
      alert("Failed to delete message: " + e.message);
    }
  };

  const handleDeleteChat = async () => {
    if (!selectedChat) return;
    if (!confirm("Are you sure you want to delete this chat? This cannot be undone.")) return;
    
    try {
      await deleteDoc(doc(db, 'chats', selectedChat.id));
      setSelectedChat(null);
    } catch (e: any) {
      console.error("Failed to delete chat:", e);
      alert("Failed to delete chat: " + e.message);
    }
  };

  const startChat = async (targetUser: UserProfile) => {
    if (!user) return;
    const existingChat = chats.find(c => c.type === 'dm' && c.participantIds.includes(targetUser.uid));

    if (existingChat) {
      setSelectedChat(existingChat);
      setActiveTab('chats');
      setSearchQuery('');
      return;
    }

    try {
      const newChatRef = await addDoc(collection(db, 'chats'), {
       participantIds: [user.uid, targetUser.uid],
       type: 'dm',
       createdAt: serverTimestamp(),
       lastMessage: { text: 'Started a new conversation', senderId: user.uid, timestamp: serverTimestamp() }
      });
      const newChat: Chat = {
        id: newChatRef.id,
        participantIds: [user.uid, targetUser.uid],
        type: 'dm',
        createdAt: new Date(),
        displayName: targetUser.displayName,
        photoURL: targetUser.photoURL
      };
      setSelectedChat(newChat);
      setActiveTab('chats');
      setSearchQuery('');
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'chats');
    }
  };

  const createGroup = async () => {
    if (!user || groupParticipants.length === 0 || !groupName.trim()) return;
    
    const participantIds = [user.uid, ...groupParticipants.map(p => p.uid)];
    
    try {
      const newChatRef = await addDoc(collection(db, 'chats'), {
       participantIds,
       type: 'group',
       groupName: groupName.trim(),
       createdAt: serverTimestamp(),
       lastMessage: { text: `Group '${groupName.trim()}' created`, senderId: user.uid, timestamp: serverTimestamp() }
      });
      
      setIsGroupModalOpen(false);
      setGroupName('');
      setGroupParticipants([]);
      setGroupSearchQuery('');
      
      const newChat: Chat = {
        id: newChatRef.id,
        participantIds,
        type: 'group',
        groupName: groupName.trim(),
        createdAt: new Date(),
        displayName: groupName.trim()
      };
      setSelectedChat(newChat);
    } catch (e) {
      handleFirestoreError(e, OperationType.CREATE, 'chats');
    }
  };

  // Search logic for manage-group member add - starts at 1 char
  useEffect(() => {
    if (!manageSearchQuery.trim()) { setManageSearchResults([]); return; }
    const go = async () => {
      try {
        const existing = [user?.uid || '', ...(selectedChat?.participantIds || [])];
        const results = await prefixSearch(manageSearchQuery, existing);
        setManageSearchResults(results.slice(0, 6));
      } catch {}
    };
    const t = setTimeout(go, 200);
    return () => clearTimeout(t);
  }, [manageSearchQuery, selectedChat, user]);

  // Open manage modal and load current member profiles
  const openManageGroup = async () => {
    if (!selectedChat) return;
    setManageSearchQuery('');
    setManageSearchResults([]);
    const profiles: UserProfile[] = [];
    for (const uid of selectedChat.participantIds) {
      try {
        const snap = await getDoc(doc(db, 'users', uid));
        if (snap.exists()) profiles.push(snap.data() as UserProfile);
      } catch {}
    }
    setManageGroupMembers(profiles);
    setIsManageGroupOpen(true);
  };

  const addMemberToGroup = async (member: UserProfile) => {
    if (!selectedChat) return;
    try {
      await updateDoc(doc(db, 'chats', selectedChat.id), {
        participantIds: arrayUnion(member.uid)
      });
      setManageGroupMembers(prev => [...prev, member]);
      setManageSearchResults(prev => prev.filter(u => u.uid !== member.uid));
    } catch (e: any) {
      alert('Failed to add member: ' + e.message);
    }
  };

  const removeMemberFromGroup = async (memberUid: string) => {
    if (!selectedChat || !user) return;
    const isLeavingSelf = memberUid === user.uid;
    const confirmMsg = isLeavingSelf
      ? 'Leave this group? You will no longer see messages.'
      : 'Remove this member from the group?';
    if (!confirm(confirmMsg)) return;
    try {
      await updateDoc(doc(db, 'chats', selectedChat.id), {
        participantIds: arrayRemove(memberUid)
      });
      setManageGroupMembers(prev => prev.filter(m => m.uid !== memberUid));
      if (isLeavingSelf) {
        setIsManageGroupOpen(false);
        setSelectedChat(null);
      }
    } catch (e: any) {
      alert('Failed to remove member: ' + e.message);
    }
  };

  const formatMessageTime = (ts: any) => {
    if (!ts) return '';
    const date = ts instanceof Timestamp ? ts.toDate() : new Date();
    return format(date, 'HH:mm');
  };

  const formatChatTime = (ts: any) => {
    if (!ts) return '';
    const date = ts instanceof Timestamp ? ts.toDate() : new Date();
    if (isToday(date)) return format(date, 'HH:mm');
    if (isYesterday(date)) return 'Yesterday';
    return format(date, 'dd/MM');
  };

  if (loading) return <LoadingScreen />;
  if (!user) return <LoginScreen />;

  const currentActiveChat = chats.find(c => c.id === selectedChat?.id) || selectedChat;

  return (
    <div className="h-screen w-screen flex bg-purple-50 justify-center items-center overflow-hidden font-sans text-gray-900">
      
      {/* Toast Notifications */}
      <div className="absolute top-6 right-6 z-50 flex flex-col gap-3">
        <AnimatePresence>
          {toasts.map(toast => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 50, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="bg-white border border-gray-100 p-4 rounded-2xl shadow-xl flex items-start gap-4 cursor-pointer"
              onClick={() => {
                 const chat = chats.find(c => c.id === toast.chatId);
                 if (chat) setSelectedChat(chat);
                 setToasts(prev => prev.filter(t => t.id !== toast.id));
              }}
            >
              <div className="bg-purple-100 p-2 rounded-xl text-purple-600 flex-shrink-0">
                <Bell size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-bold text-gray-900 truncate">{toast.title}</h4>
                <p className="text-xs text-gray-500 truncate mt-0.5">{toast.body}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Main App Container */}
      <div className="bg-white flex w-full max-w-6xl h-full md:h-[90vh] md:rounded-[40px] shadow-2xl overflow-hidden relative border border-gray-100">
        
        {/* LEFT SIDEBAR */}
        <div className={`flex-shrink-0 w-full md:w-[380px] flex flex-col border-r border-gray-100 bg-white ${selectedChat && isMobileView ? 'hidden' : 'flex'}`}>
          
          {/* Header */}
          <div className="p-6 pb-2 flex justify-between items-center">
            <h1 className="text-2xl font-bold tracking-tight">Chatbox</h1>
            <div className="flex items-center gap-4">
              <button className="text-gray-400 hover:text-purple-600 transition-colors" onClick={() => setActiveTab(activeTab === 'search' ? 'chats' : 'search')}><Search size={22} /></button>
              <button className="text-gray-400 hover:text-purple-600 transition-colors" onClick={() => setIsGroupModalOpen(true)}><MessageCircle size={22} /></button>
              <button className="text-gray-400 hover:text-red-500 transition-colors" onClick={logout}><LogOut size={22} /></button>
            </div>
          </div>

          {/* Search Input */}
          <AnimatePresence>
            {activeTab === 'search' && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="px-6 pb-4 overflow-hidden">
                <div className="bg-gray-50 rounded-2xl flex items-center px-4 py-3 border border-gray-100 focus-within:border-purple-600 transition-colors">
                  <input type="text" placeholder="Search accounts..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="bg-transparent w-full outline-none text-sm" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Active Users */}
          {activeTab === 'chats' && (
            <div className="px-6 py-4 border-b border-gray-50">
              <div className="flex gap-5 overflow-x-auto custom-scrollbar pb-2">
                <div className="flex flex-col items-center gap-2 min-w-[56px] cursor-pointer">
                  <div className="w-14 h-14 rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:text-purple-600 hover:border-purple-600 transition-colors">
                    <Plus size={24} />
                  </div>
                  <span className="text-[11px] text-gray-500 font-medium">Add Story</span>
                </div>
                <div className="flex flex-col items-center gap-2 min-w-[56px]">
                  <div className="w-14 h-14 rounded-full border-[3px] border-purple-600 p-0.5">
                    <div className="w-full h-full rounded-full bg-purple-100 flex items-center justify-center overflow-hidden">
                      {user.photoURL ? <img src={user.photoURL} alt="" className="w-full h-full object-cover" /> : <UserIcon size={20} className="text-purple-600"/>}
                    </div>
                  </div>
                  <span className="text-[11px] text-gray-900 font-bold truncate w-full text-center">You</span>
                </div>
              </div>
            </div>
          )}

          {/* Chats List */}
          <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="px-6 pt-5 pb-3 flex items-center justify-between">
              <h2 className="text-base font-bold text-gray-900">{activeTab === 'search' ? 'People' : 'Chats'}</h2>
              {activeTab === 'search' && searchResults.length > 0 && <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{searchResults.length}</span>}
            </div>

            {activeTab === 'search' ? (
              <div className="px-3">
                {searchResults.length === 0 && searchQuery.trim() && (
                  <div className="flex flex-col items-center py-10 text-gray-400">
                    <Search size={32} className="mb-2 opacity-30" />
                    <p className="text-sm">No users found</p>
                    <p className="text-xs mt-1 opacity-70">Try a different name or email</p>
                  </div>
                )}
                {!searchQuery.trim() && (
                  <p className="text-center text-xs text-gray-400 py-6">Type a name or email to find people</p>
                )}
                {searchResults.map(u => (
                  <button key={u.uid} onClick={() => { startChat(u); setActiveTab('chats'); setSearchQuery(''); }} className="w-full flex items-center gap-4 p-3 hover:bg-purple-50 rounded-2xl transition-colors text-left mb-1 group">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0 ring-2 ring-transparent group-hover:ring-purple-200 transition-all">
                      {u.photoURL ? <img src={u.photoURL} referrerPolicy="no-referrer" alt="" className="w-full h-full object-cover" /> : <UserIcon className="text-gray-400" size={20} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[15px] text-gray-900 truncate">{u.displayName}</p>
                      <p className="text-xs text-gray-400 truncate">{u.email}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                      <Plus size={16} className="text-purple-600" />
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="px-3">
                {chatsLoading && chats.length === 0 && Array.from({length: 5}).map((_, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 mb-1 animate-pulse">
                    <div className="w-12 h-12 rounded-full bg-gray-100 flex-shrink-0" />
                    <div className="flex-1 space-y-2">
                      <div className="h-3.5 bg-gray-100 rounded-full w-3/5" />
                      <div className="h-3 bg-gray-100 rounded-full w-4/5" />
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full w-8" />
                  </div>
                ))}
                {chats.map(chat => {
                  const isSelected = selectedChat?.id === chat.id;
                  const liveTyping = chat.draftMessages && Object.entries(chat.draftMessages).some(([id, d]) => d && id !== user?.uid);
                  const liveText = liveTyping ? Object.entries(chat.draftMessages).find(([id, d]) => d && id !== user?.uid)?.[1] : null;
                  return (
                    <button
                      key={chat.id}
                      onClick={() => setSelectedChat(chat)}
                      className={`w-full flex items-center gap-4 p-3 rounded-2xl transition-all text-left mb-1 ${isSelected ? 'bg-purple-50 shadow-sm' : 'hover:bg-gray-50'}`}
                    >
                      <div className="relative flex-shrink-0">
                        <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
                          {chat.photoURL ? <img src={chat.photoURL} referrerPolicy="no-referrer" alt="" className="w-full h-full object-cover" /> : <Users size={20} className="text-gray-400" />}
                        </div>
                        {liveTyping && (
                          <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 bg-green-400 rounded-full border-2 border-white flex items-center justify-center">
                            <span className="w-1.5 h-1.5 bg-white rounded-full animate-pulse" />
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-center">
                        <div className="flex justify-between items-center mb-0.5">
                          <p className="font-bold text-[15px] text-gray-900 truncate">{chat.displayName}</p>
                          <span className="text-[11px] text-gray-400 whitespace-nowrap ml-2 flex-shrink-0">{formatChatTime(chat.lastMessage?.timestamp)}</span>
                        </div>
                        {liveText ? (
                          <p className="text-[13px] truncate text-purple-500 font-medium italic">✏ {liveText}</p>
                        ) : (
                          <p className="text-[13px] truncate text-gray-400">
                            {chat.lastMessage?.senderId === user?.uid ? 'You: ' : ''}{chat.lastMessage?.text || 'Start chatting'}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
                {!chatsLoading && chats.length === 0 && (
                  <div className="flex flex-col items-center py-16 text-gray-400">
                    <MessageCircle size={40} className="mb-3 opacity-20" />
                    <p className="text-sm font-medium">No conversations yet</p>
                    <p className="text-xs mt-1 opacity-70">Search for someone to start chatting</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT PANELEL - CHAT WINDOW */}
        <div className={`flex-1 flex flex-col bg-white relative ${!selectedChat && isMobileView ? 'hidden' : 'flex'}`}>
          {selectedChat ? (
            <>
              {/* Header */}
              <div className="h-20 px-8 border-b border-gray-100 flex items-center justify-between bg-white z-10 flex-shrink-0">
                <div className="flex items-center gap-4">
                  {isMobileView && (
                    <button onClick={() => setSelectedChat(null)} className="text-gray-400 hover:text-gray-900">
                      <ArrowLeft size={24} />
                    </button>
                  )}
                  <div className="w-11 h-11 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                    {selectedChat.photoURL ? <img src={selectedChat.photoURL} alt="" className="w-full h-full object-cover" /> : <Users size={20} className="text-gray-400" />}
                  </div>
                  <div>
                    <h2 className="font-bold text-gray-900 text-lg leading-tight">{selectedChat.displayName}</h2>
                    <p className="text-xs text-green-500 font-medium">Online</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={handleDeleteChat} className="p-2 text-gray-400 hover:text-red-500 transition-colors" title="Delete Chat">
                    <Trash2 size={22} />
                  </button>
                  {selectedChat.type === 'group' && (
                    <button onClick={openManageGroup} className="p-2 text-gray-400 hover:text-purple-600 transition-colors" title="Manage Group">
                      <Settings size={22} />
                    </button>
                  )}
                  <button className="p-2 text-gray-400 hover:text-gray-900 transition-colors">
                    <MoreVertical size={22} />
                  </button>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-1 custom-scrollbar bg-gray-50/30">
                {/* Message skeleton */}
                {messagesLoading && Array.from({length: 6}).map((_, i) => (
                  <div key={i} className={`flex ${i % 3 === 0 ? 'justify-end' : 'justify-start'} animate-pulse mb-2`}>
                    <div className={`h-10 rounded-2xl bg-gray-100 ${i % 3 === 0 ? 'w-40' : 'w-56'}`} />
                  </div>
                ))}
                {!messagesLoading && messages.map((msg, idx) => {
                  const isMe = msg.senderId === user.uid;
                  const prevMsg = messages[idx - 1];
                  const nextMsg = messages[idx + 1];
                  const isSameAsPrev = prevMsg?.senderId === msg.senderId;
                  const isSameAsNext = nextMsg?.senderId === msg.senderId;
                  // Show timestamp divider when there is a gap > 5 min
                  const showTimeDivider = !prevMsg || (() => {
                    const t1 = prevMsg.timestamp?.toMillis ? prevMsg.timestamp.toMillis() : 0;
                    const t2 = msg.timestamp?.toMillis ? msg.timestamp.toMillis() : 0;
                    return t2 - t1 > 5 * 60 * 1000;
                  })();
                  return (
                    <React.Fragment key={msg.id}>
                      {showTimeDivider && (
                        <div className="flex items-center gap-3 my-3">
                          <div className="flex-1 h-px bg-gray-100" />
                          <span className="text-[11px] text-gray-400 font-medium">{formatMessageTime(msg.timestamp)}</span>
                          <div className="flex-1 h-px bg-gray-100" />
                        </div>
                      )}
                      {/* Group sender name (only for others' messages in group chats) */}
                      {selectedChat.type === 'group' && !isMe && !isSameAsPrev && (
                        <div className="flex items-center gap-2 mb-1 ml-10">
                          <span className="text-[11px] font-semibold text-gray-500 truncate max-w-[160px]">{msg.senderName || 'Unknown'}</span>
                        </div>
                      )}
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`flex ${isMe ? 'justify-end' : 'justify-start'} group ${ isSameAsNext ? 'mb-0.5' : 'mb-2'}`}
                      >
                        {/* Avatar for group non-self messages, shown only on last in sequence */}
                        {selectedChat.type === 'group' && !isMe && (
                          <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0 self-end mr-2">
                            {!isSameAsNext ? (
                              msg.senderPhotoURL
                                ? <img src={msg.senderPhotoURL} referrerPolicy="no-referrer" alt="" className="w-full h-full object-cover" />
                                : <span className="text-[10px] font-bold text-gray-500">{(msg.senderName || '?')[0].toUpperCase()}</span>
                            ) : (
                              <span className="w-full h-full" /> // spacer
                            )}
                          </div>
                        )}
                        {/* Delete button for own messages */}
                        {isMe && (
                          <button
                            onClick={() => handleDeleteMessage(msg.id)}
                            className="opacity-0 group-hover:opacity-100 p-1.5 text-red-400 hover:text-red-600 transition-all self-center mr-2 rounded-lg hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                        <div
                          className={`relative max-w-[72%] px-4 py-2.5 ${
                            isMe
                              ? `bg-purple-600 text-white shadow-sm shadow-purple-200 ${
                                  isSameAsPrev && isSameAsNext ? 'rounded-2xl rounded-tr-md' :
                                  isSameAsPrev ? 'rounded-2xl rounded-tr-sm rounded-br-2xl' :
                                  isSameAsNext ? 'rounded-2xl rounded-tr-2xl rounded-br-md' : 'rounded-2xl rounded-tr-sm'
                                }`
                              : `bg-white text-gray-900 border border-gray-100 shadow-sm ${
                                  isSameAsPrev && isSameAsNext ? 'rounded-2xl rounded-tl-md' :
                                  isSameAsPrev ? 'rounded-2xl rounded-tl-sm rounded-bl-2xl' :
                                  isSameAsNext ? 'rounded-2xl rounded-tl-2xl rounded-bl-md' : 'rounded-2xl rounded-tl-sm'
                                }`
                          }`}
                        >
                          <p className="text-[14.5px] leading-relaxed whitespace-pre-wrap break-words">{msg.text}</p>
                          <p className={`text-[10px] mt-1 text-right ${ isMe ? 'text-purple-200' : 'text-gray-400'}`}>{formatMessageTime(msg.timestamp)}</p>
                          {/* Copy on hover */}
                          <button
                            onClick={() => { navigator.clipboard.writeText(msg.text); setCopiedMsgId(msg.id); setTimeout(() => setCopiedMsgId(null), 1500); }}
                            className="absolute -top-2 right-2 opacity-0 group-hover:opacity-100 bg-white border border-gray-200 text-gray-500 text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-sm transition-all hover:text-purple-600"
                          >
                            {copiedMsgId === msg.id ? '✓ Copied' : 'Copy'}
                          </button>
                        </div>
                      </motion.div>
                    </React.Fragment>
                  );
                })}
                
                {/* Live Typing Indicator */}
                <AnimatePresence>
                  {currentActiveChat?.draftMessages && Object.entries(currentActiveChat.draftMessages).some(([id, draft]) => draft && id !== user?.uid) && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex justify-start mb-2">
                      <div className="bg-white border border-gray-100 shadow-sm text-gray-900 rounded-2xl rounded-tl-sm px-4 py-3 flex flex-col items-start gap-1.5 max-w-[72%]">
                        <div className="flex items-center gap-1">
                          <motion.div className="w-2 h-2 bg-purple-400 rounded-full" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0 }} />
                          <motion.div className="w-2 h-2 bg-purple-400 rounded-full" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.15 }} />
                          <motion.div className="w-2 h-2 bg-purple-400 rounded-full" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.6, delay: 0.3 }} />
                        </div>
                        <p className="text-[13px] leading-relaxed whitespace-pre-wrap text-gray-600 italic">
                          {Object.entries(currentActiveChat.draftMessages).find(([id, draft]) => draft && id !== user?.uid)?.[1]}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-6 bg-white flex-shrink-0">
                <form onSubmit={handleSendMessage} className="flex items-center gap-4">
                  <div className="flex items-center bg-gray-50 rounded-full px-5 py-3 border border-gray-100 flex-1 focus-within:border-purple-600 transition-colors">
                    <button type="button" className="text-gray-400 hover:text-purple-600 transition-colors pr-3">
                      <Plus size={22} />
                    </button>
                    <input 
                      name="message"
                      autoComplete="off"
                      onChange={handleTyping}
                      placeholder="Write a message..."
                      className="flex-1 bg-transparent border-none text-[15px] outline-none text-gray-900"
                    />
                  </div>
                  <button type="submit" className="w-12 h-12 bg-purple-600 hover:bg-purple-700 rounded-full flex items-center justify-center transition-all flex-shrink-0 shadow-lg shadow-purple-600/30">
                    <Send size={18} fill="currentColor" className="text-white transform rotate-90 ml-1" />
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-white">
               <div className="bg-purple-50 p-6 rounded-full mb-6">
                  <MessageCircle size={48} className="text-purple-600" />
               </div>
               <h2 className="text-xl font-bold text-gray-900 mb-2">Welcome to Chatbox</h2>
               <p className="text-sm text-center max-w-xs">Select a conversation or find a friend to start messaging.</p>
            </div>
          )}
        </div>

        {/* Create Group Modal */}
        <AnimatePresence>
          {isGroupModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setIsGroupModalOpen(false)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white border border-gray-100 rounded-[32px] p-6 w-full max-w-md shadow-2xl relative z-10 flex flex-col max-h-[85vh]"
              >
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Create Group</h2>
                  <button onClick={() => setIsGroupModalOpen(false)} className="text-gray-400 hover:text-gray-900">
                    <X size={20} />
                  </button>
                </div>
                
                <div className="mb-4">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Group Name</label>
                  <input 
                    type="text" 
                    value={groupName}
                    onChange={e => setGroupName(e.target.value)}
                    placeholder="e.g. Weekend Vibes"
                    className="w-full bg-gray-100 border border-gray-200 rounded-2xl px-4 py-3 text-gray-900 outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 transition-all"
                  />
                </div>

                <div className="mb-4">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 block">Add Participants</label>
                  <div className="bg-gray-100 border border-gray-200 rounded-2xl flex items-center px-4 py-2 focus-within:border-purple-600 transition-all">
                    <Search size={18} className="text-gray-500 mr-2" />
                    <input 
                      type="text" 
                      value={groupSearchQuery}
                      onChange={e => setGroupSearchQuery(e.target.value)}
                      placeholder="Search by name or email..."
                      className="w-full bg-transparent border-none outline-none text-gray-900 text-sm py-1"
                    />
                  </div>
                </div>

                {groupParticipants.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {groupParticipants.map(p => (
                      <div key={p.uid} className="bg-purple-100 border border-purple-200 text-purple-600 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2">
                        {p.displayName}
                        <button onClick={() => setGroupParticipants(prev => prev.filter(u => u.uid !== p.uid))} className="hover:text-purple-800">
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex-1 overflow-y-auto custom-scrollbar min-h-[150px] mb-6">
                  {groupSearchResults.map(u => (
                    <button 
                      key={u.uid}
                      onClick={() => setGroupParticipants(prev => [...prev, u])}
                      className="w-full flex items-center gap-3 p-2 hover:bg-gray-100 rounded-xl transition-all text-left"
                    >
                      <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0">
                        {u.photoURL ? <img src={u.photoURL} alt="" className="w-full h-full object-cover" /> : <UserIcon className="text-gray-400" size={16} />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{u.displayName}</p>
                        <p className="text-[10px] text-gray-500 truncate">{u.email}</p>
                      </div>
                      <Plus size={18} className="text-purple-600" />
                    </button>
                  ))}
                </div>

                <button 
                  onClick={createGroup}
                  disabled={!groupName.trim() || groupParticipants.length === 0}
                  className="w-full py-4 bg-purple-600 hover:bg-purple-700 disabled:bg-gray-300 disabled:text-gray-500 text-white rounded-2xl font-bold transition-all shadow-lg shadow-purple-600/20"
                >
                  Create Group
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>

        {/* Manage Group Modal */}
        <AnimatePresence>
          {isManageGroupOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/40 backdrop-blur-sm"
                onClick={() => setIsManageGroupOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="bg-white border border-gray-100 rounded-[32px] p-6 w-full max-w-md shadow-2xl relative z-10 flex flex-col max-h-[85vh]"
              >
                {/* Header */}
                <div className="flex justify-between items-center mb-2">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Manage Group</h2>
                    <p className="text-xs text-gray-400 mt-0.5">{selectedChat?.displayName}</p>
                  </div>
                  <button onClick={() => setIsManageGroupOpen(false)} className="text-gray-400 hover:text-gray-900 p-1">
                    <X size={20} />
                  </button>
                </div>

                {/* Current Members */}
                <div className="mb-4">
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
                    Members ({manageGroupMembers.length})
                  </h3>
                  <div className="flex flex-col gap-1 max-h-[200px] overflow-y-auto custom-scrollbar">
                    {manageGroupMembers.map(m => {
                      const isSelf = m.uid === user?.uid;
                      return (
                        <div key={m.uid} className="flex items-center gap-3 p-2 rounded-xl hover:bg-gray-50 group">
                          <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                            {m.photoURL ? <img src={m.photoURL} referrerPolicy="no-referrer" alt="" className="w-full h-full object-cover" /> : <UserIcon size={16} className="text-gray-400" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate flex items-center gap-1.5">
                              {m.displayName}
                              {isSelf && <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-1.5 py-0.5 rounded-md">You</span>}
                            </p>
                            <p className="text-[11px] text-gray-400 truncate">{m.email}</p>
                          </div>
                          <button
                            onClick={() => removeMemberFromGroup(m.uid)}
                            title={isSelf ? 'Leave group' : 'Remove member'}
                            className="opacity-0 group-hover:opacity-100 p-2 rounded-xl transition-all text-gray-400 hover:text-red-500 hover:bg-red-50"
                          >
                            <UserMinus size={16} />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="h-px bg-gray-100 mb-4" />

                {/* Add New Member */}
                <div>
                  <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Add Members</h3>
                  <div className="bg-gray-50 border border-gray-200 rounded-2xl flex items-center px-4 py-2 focus-within:border-purple-600 transition-all mb-3">
                    <Search size={16} className="text-gray-400 mr-2 flex-shrink-0" />
                    <input
                      type="text"
                      value={manageSearchQuery}
                      onChange={e => setManageSearchQuery(e.target.value)}
                      placeholder="Search by name or email..."
                      className="w-full bg-transparent border-none outline-none text-gray-900 text-sm py-1"
                    />
                    {manageSearchQuery && (
                      <button onClick={() => { setManageSearchQuery(''); setManageSearchResults([]); }} className="text-gray-400 hover:text-gray-600">
                        <X size={14} />
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col gap-1 max-h-[180px] overflow-y-auto custom-scrollbar">
                    {manageSearchResults.length === 0 && manageSearchQuery.length >= 2 && (
                      <p className="text-center text-sm text-gray-400 py-4">No users found</p>
                    )}
                    {manageSearchResults.map(u => (
                      <button
                        key={u.uid}
                        onClick={() => addMemberToGroup(u)}
                        className="w-full flex items-center gap-3 p-2 hover:bg-purple-50 rounded-xl transition-colors text-left group"
                      >
                        <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                          {u.photoURL ? <img src={u.photoURL} alt="" className="w-full h-full object-cover" /> : <UserIcon className="text-gray-400" size={16} />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-gray-900 truncate">{u.displayName}</p>
                          <p className="text-[11px] text-gray-400 truncate">{u.email}</p>
                        </div>
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Plus size={16} />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
    </div>
  );
};
export default App;
