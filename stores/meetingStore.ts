import { create } from 'zustand';
import { meetingApi } from '../lib/api';

export interface Desk {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  color: string;
}

export interface Speaker {
  id: string;
  name: string;
  color: string;
  position: { x: number; y: number };
  seatIndex: number | null;
  isActive: boolean;
  hasNewMessage: boolean;
  mentionedInTranscript?: boolean;
  isCurrentUser?: boolean;
}

export interface Transcript {
  id: string;
  speakerId: string;
  text: string;
  timestamp: Date;
}

export interface Memo {
  id: string;
  content: string;
  timestamp: Date;
}

export interface User {
  id?: number;
  name: string;
  email: string;
  organization: string;
}

export interface FavoriteContact {
  id: string;
  name: string;
  color: string;
}

export interface MeetingRecord {
  id: string;
  title: string;
  date: Date;
  duration: number;
  speakers: Speaker[];
  transcripts: Transcript[];
  memos: Memo[];
  summary?: string;
}

export type MeetingPhase = 'setup' | 'active';
export type STTMode = 'webspeech' | 'external' | 'streaming' | 'deepgram';

interface MeetingState {
  speakers: Speaker[];
  transcripts: Transcript[];
  memos: Memo[];
  isRecording: boolean;
  meetingStartTime: Date | null;
  desks: Desk[];
  isDrawingMode: boolean;
  meetingPhase: MeetingPhase;
  sttMode: STTMode;
  returnZeroClientId: string;
  returnZeroClientSecret: string;
  returnZeroApiBaseUrl: string;
  returnZeroStreamingEndpoint: string;
  user: User | null;
  favoriteContacts: FavoriteContact[];
  history: MeetingRecord[];
  currentView: 'meeting' | 'history';
  selectedRecord: MeetingRecord | null;
  deepgramApiKey: string;
  currentMeetingId: number | null;

  addSpeaker: (speaker: Omit<Speaker, 'id' | 'hasNewMessage'>) => void;
  updateSpeakerPosition: (id: string, position: { x: number; y: number }, seatIndex: number | null) => void;
  updateSpeakerName: (id: string, name: string) => void;
  removeSpeaker: (id: string) => void;
  setActiveSpeaker: (id: string) => void;
  clearNewMessage: (id: string) => void;
  clearMention: (id: string) => void;
  addTranscript: (transcript: Omit<Transcript, 'id' | 'timestamp'>) => void;
  startRecording: () => void;
  stopRecording: () => void;
  clearTranscripts: () => void;
  exportTranscripts: () => string;
  startMeeting: () => void;
  endMeeting: () => void;
  addMemo: (content: string) => void;
  updateMemo: (id: string, content: string) => void;
  removeMemo: (id: string) => void;
  setSTTMode: (mode: STTMode) => void;
  setReturnZeroConfig: (config: {
    clientId: string;
    clientSecret: string;
    apiBaseUrl: string;
    streamingEndpoint: string;
  }) => void;
  setDeepgramConfig: (apiKey: string) => void;
  addDesk: (desk: Omit<Desk, 'id' | 'color'>) => void;
  updateDesk: (id: string, updates: Partial<Omit<Desk, 'id'>>) => void;
  removeDesk: (id: string) => void;
  setDrawingMode: (isDrawing: boolean) => void;
  setUser: (user: User) => void;
  logout: () => void;
  addFavoriteContact: (contact: Omit<FavoriteContact, 'id'>) => void;
  removeFavoriteContact: (id: string) => void;
  addSpeakerFromFavorite: (favoriteId: string) => void;
  setView: (view: 'meeting' | 'history') => void;
  selectRecord: (record: MeetingRecord | null) => void;
  deleteRecord: (id: string) => void;
  resetAndStartMeeting: () => void;
  loadHistory: () => void;
  generateSummary: (meetingId: number) => Promise<string>;
}

const SPEAKER_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b',
  '#8b5cf6', '#ec4899', '#06b6d4', '#f97316',
];

const DESK_COLORS = [
  'from-amber-100/80 to-orange-100/80',
  'from-sky-100/80 to-blue-100/80',
  'from-emerald-100/80 to-teal-100/80',
  'from-violet-100/80 to-purple-100/80',
  'from-rose-100/80 to-pink-100/80',
  'from-slate-100/80 to-gray-100/80',
  'from-cyan-100/80 to-blue-100/80',
  'from-lime-100/80 to-green-100/80',
];

export const useMeetingStore = create<MeetingState>((set, get) => ({
  speakers: [],
  transcripts: [],
  memos: [],
  isRecording: false,
  meetingStartTime: null,
  desks: [],
  isDrawingMode: false,
  meetingPhase: 'setup',
  sttMode: 'webspeech',
  returnZeroClientId: import.meta.env.VITE_RETURNZERO_CLIENT_ID || '',
  returnZeroClientSecret: import.meta.env.VITE_RETURNZERO_CLIENT_SECRET || '',
  returnZeroApiBaseUrl: import.meta.env.VITE_RETURNZERO_API_BASE_URL || 'https://openapi.vito.ai',
  returnZeroStreamingEndpoint: import.meta.env.VITE_RETURNZERO_STREAMING_ENDPOINT || 'wss://openapi.vito.ai/v1/stream',
  deepgramApiKey: import.meta.env.VITE_DEEPGRAM_API_KEY || '',
  user: null,
  favoriteContacts: [],
  history: [],
  currentView: 'history',
  selectedRecord: null,
  currentMeetingId: null,

  addSpeaker: (speaker) => {
    const speakers = get().speakers;
    const colorIndex = speakers.length % SPEAKER_COLORS.length;
    const newSpeaker: Speaker = {
      ...speaker,
      id: `speaker-${Date.now()}-${Math.random()}`,
      color: speaker.color || SPEAKER_COLORS[colorIndex],
      hasNewMessage: false,
    };
    set({ speakers: [...speakers, newSpeaker] });
  },

  updateSpeakerPosition: (id, position, seatIndex) => {
    set((state) => ({
      speakers: state.speakers.map((s) =>
        s.id === id ? { ...s, position, seatIndex } : s
      ),
    }));
  },

  updateSpeakerName: (id, name) => {
    set((state) => ({
      speakers: state.speakers.map((s) => s.id === id ? { ...s, name } : s),
    }));
  },

  removeSpeaker: (id) => {
    set((state) => ({
      speakers: state.speakers.filter((s) => s.id !== id),
      transcripts: state.transcripts.filter((t) => t.speakerId !== id),
    }));
  },

  setActiveSpeaker: (id) => {
    set((state) => ({
      speakers: state.speakers.map((s) => ({
        ...s,
        isActive: s.id === id,
        hasNewMessage: s.id === id ? true : s.hasNewMessage,
      })),
    }));
  },

  clearNewMessage: (id) => {
    set((state) => ({
      speakers: state.speakers.map((s) =>
        s.id === id ? { ...s, hasNewMessage: false } : s
      ),
    }));
  },

  clearMention: (id) => {
    set((state) => ({
      speakers: state.speakers.map((s) =>
        s.id === id ? { ...s, mentionedInTranscript: false } : s
      ),
    }));
  },

  addTranscript: (transcript) => {
    const newTranscript: Transcript = {
      ...transcript,
      id: `transcript-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
    };
    set((state) => ({ transcripts: [...state.transcripts, newTranscript] }));
    set((state) => ({
      speakers: state.speakers.map((s) => {
        const isMentioned = s.name?.trim() ? transcript.text.includes(s.name.trim()) : false;
        return {
          ...s,
          isActive: s.id === transcript.speakerId,
          hasNewMessage: s.id === transcript.speakerId ? true : s.hasNewMessage,
          mentionedInTranscript: isMentioned ? true : s.mentionedInTranscript,
        };
      }),
    }));

    // 백엔드에 자막 저장 (fire and forget)
    const { currentMeetingId, speakers } = get();
    if (currentMeetingId) {
      const speaker = speakers.find((s) => s.id === transcript.speakerId);
      meetingApi.addTranscript(currentMeetingId, {
        text: transcript.text,
        speaker_id: speaker ? Number(speaker.id.split('-')[1]) : undefined,
      }).catch(() => {});
    }
  },

  startRecording: () => set({ isRecording: true, meetingStartTime: new Date() }),
  stopRecording: () => set({ isRecording: false }),
  clearTranscripts: () => set({ transcripts: [], meetingStartTime: null }),

  exportTranscripts: () => {
    const { transcripts, speakers, meetingStartTime, memos } = get();
    let output = `회의록\n`;
    output += `날짜: ${meetingStartTime ? meetingStartTime.toLocaleString('ko-KR') : 'N/A'}\n`;
    output += `참석자: ${speakers.map(s => s.name).join(', ')}\n`;
    output += `총 발언 수: ${transcripts.length}개\n\n`;
    output += `${'='.repeat(50)}\n\n`;
    output += `📊 화자별 발언 통계\n\n`;
    speakers.forEach((s) => {
      const cnt = transcripts.filter(t => t.speakerId === s.id).length;
      const pct = transcripts.length > 0 ? ((cnt / transcripts.length) * 100).toFixed(1) : 0;
      output += `${s.name}: ${cnt}회 (${pct}%)\n`;
    });
    output += `\n${'='.repeat(50)}\n\n📝 회의 내용\n\n`;
    transcripts.forEach((t) => {
      const s = speakers.find(sp => sp.id === t.speakerId);
      output += `[${t.timestamp.toLocaleTimeString('ko-KR')}] ${s?.name || 'Unknown'}: ${t.text}\n\n`;
    });
    if (memos.length > 0) {
      output += `\n${'='.repeat(50)}\n\n📌 메모 (${memos.length}개)\n\n`;
      memos.forEach((m) => {
        output += `[${m.timestamp.toLocaleTimeString('ko-KR')}]\n${m.content}\n\n`;
      });
    }
    return output;
  },

  startMeeting: () => {
    set({ meetingPhase: 'active', meetingStartTime: new Date() });
    // 백엔드에 회의 생성
    meetingApi.create().then((meeting) => {
      set({ currentMeetingId: meeting.id });
    }).catch(() => {});
  },

  endMeeting: () => {
    const { transcripts, speakers, memos, meetingStartTime, currentMeetingId } = get();

    if (transcripts.length > 0 || memos.length > 0) {
      const startTime = meetingStartTime || new Date();
      const duration = Math.floor((new Date().getTime() - startTime.getTime()) / 1000);
      const newRecord: MeetingRecord = {
        id: currentMeetingId ? String(currentMeetingId) : `meeting-${Date.now()}`,
        title: `회의 기록 ${startTime.toLocaleDateString()} ${startTime.toLocaleTimeString()}`,
        date: startTime,
        duration,
        speakers: [...speakers],
        transcripts: [...transcripts],
        memos: [...memos],
      };
      set((state) => ({
        history: [newRecord, ...state.history],
        meetingPhase: 'setup',
        currentView: 'history',
        transcripts: [],
        memos: [],
        meetingStartTime: null,
        isRecording: false,
        currentMeetingId: null,
      }));
    } else {
      set({ meetingPhase: 'setup', currentView: 'history', currentMeetingId: null });
    }

    // 백엔드에 회의 종료 알림
    if (currentMeetingId) {
      meetingApi.end(currentMeetingId).catch(() => {});
    }
  },

  addMemo: (content) => {
    const newMemo: Memo = {
      id: `memo-${Date.now()}-${Math.random()}`,
      content,
      timestamp: new Date(),
    };
    set((state) => ({ memos: [...state.memos, newMemo] }));

    // 백엔드에 메모 저장
    const { currentMeetingId } = get();
    if (currentMeetingId) {
      meetingApi.addMemo(currentMeetingId, content).catch(() => {});
    }
  },

  updateMemo: (id, content) => {
    set((state) => ({
      memos: state.memos.map((m) => m.id === id ? { ...m, content } : m),
    }));
  },

  removeMemo: (id) => {
    set((state) => ({ memos: state.memos.filter((m) => m.id !== id) }));
  },

  addDesk: (desk) => {
    const desks = get().desks;
    const colorIndex = desks.length % DESK_COLORS.length;
    const newDesk: Desk = {
      ...desk,
      id: `desk-${Date.now()}-${Math.random()}`,
      color: desk.color || DESK_COLORS[colorIndex],
    };
    set((state) => ({ desks: [...state.desks, newDesk] }));
  },

  updateDesk: (id, updates) => {
    set((state) => ({
      desks: state.desks.map((d) => d.id === id ? { ...d, ...updates } : d),
    }));
  },

  removeDesk: (id) => {
    set((state) => ({ desks: state.desks.filter((d) => d.id !== id) }));
  },

  setDrawingMode: (isDrawing) => set({ isDrawingMode: isDrawing }),
  setSTTMode: (mode) => set({ sttMode: mode }),

  setReturnZeroConfig: ({ clientId, clientSecret, apiBaseUrl, streamingEndpoint }) => {
    set({
      returnZeroClientId: clientId,
      returnZeroClientSecret: clientSecret,
      returnZeroApiBaseUrl: apiBaseUrl,
      returnZeroStreamingEndpoint: streamingEndpoint,
    });
  },

  setDeepgramConfig: (apiKey) => set({ deepgramApiKey: apiKey }),

  setUser: (user) => {
    const userSpeaker: Speaker = {
      id: `speaker-user-${Date.now()}`,
      name: user.name,
      color: SPEAKER_COLORS[0],
      position: { x: 0, y: 0 },
      seatIndex: null,
      isActive: false,
      hasNewMessage: false,
      isCurrentUser: true,
    };
    set({ user, speakers: [userSpeaker] });
  },

  logout: () => {
    localStorage.removeItem('token');
    set({
      user: null,
      speakers: [],
      transcripts: [],
      memos: [],
      isRecording: false,
      meetingStartTime: null,
      desks: [],
      isDrawingMode: false,
      meetingPhase: 'setup',
      currentMeetingId: null,
      history: [],
    });
  },

  addFavoriteContact: (contact) => {
    const favoriteContacts = get().favoriteContacts;
    const colorIndex = favoriteContacts.length % SPEAKER_COLORS.length;
    const newFavoriteContact: FavoriteContact = {
      ...contact,
      id: `favorite-${Date.now()}-${Math.random()}`,
      color: contact.color || SPEAKER_COLORS[colorIndex],
    };
    set((state) => ({ favoriteContacts: [...state.favoriteContacts, newFavoriteContact] }));
  },

  removeFavoriteContact: (id) => {
    set((state) => ({
      favoriteContacts: state.favoriteContacts.filter((c) => c.id !== id),
    }));
  },

  addSpeakerFromFavorite: (favoriteId) => {
    const favorite = get().favoriteContacts.find((c) => c.id === favoriteId);
    if (favorite) {
      const newSpeaker: Speaker = {
        id: `speaker-${Date.now()}-${Math.random()}`,
        name: favorite.name,
        color: favorite.color,
        position: { x: 0, y: 0 },
        seatIndex: null,
        isActive: false,
        hasNewMessage: false,
      };
      set((state) => ({ speakers: [...state.speakers, newSpeaker] }));
    }
  },

  setView: (view) => set({ currentView: view }),
  selectRecord: (record) => set({ selectedRecord: record }),

  deleteRecord: (id) => {
    set((state) => ({
      history: state.history.filter((r) => r.id !== id),
      selectedRecord: state.selectedRecord?.id === id ? null : state.selectedRecord,
    }));
    // 백엔드에서도 삭제
    meetingApi.delete(Number(id)).catch(() => {});
  },

  resetAndStartMeeting: () => {
    const user = get().user;
    const initialSpeakers: Speaker[] = user ? [{
      id: `speaker-user-${Date.now()}`,
      name: user.name,
      color: SPEAKER_COLORS[0],
      position: { x: 0, y: 0 },
      seatIndex: null,
      isActive: false,
      hasNewMessage: false,
      isCurrentUser: true,
    }] : [];

    set({
      speakers: initialSpeakers,
      desks: [],
      transcripts: [],
      memos: [],
      isRecording: false,
      meetingStartTime: null,
      isDrawingMode: false,
      meetingPhase: 'setup',
      currentView: 'meeting',
      selectedRecord: null,
      currentMeetingId: null,
    });
  },

  loadHistory: () => {
    meetingApi.list().then((meetings) => {
      const records: MeetingRecord[] = meetings.map((m) => ({
        id: String(m.id),
        title: m.title,
        date: new Date(m.started_at),
        duration: m.ended_at
          ? Math.floor((new Date(m.ended_at).getTime() - new Date(m.started_at).getTime()) / 1000)
          : 0,
        speakers: m.speakers.map((s) => ({
          id: String(s.id),
          name: s.name,
          color: s.color,
          position: { x: 0, y: 0 },
          seatIndex: null,
          isActive: false,
          hasNewMessage: false,
        })),
        transcripts: m.transcripts.map((t) => ({
          id: String(t.id),
          speakerId: String(t.speaker_id),
          text: t.text,
          timestamp: new Date(t.timestamp),
        })),
        memos: m.memos.map((memo) => ({
          id: String(memo.id),
          content: memo.content,
          timestamp: new Date(memo.created_at),
        })),
        summary: m.summary ?? undefined,
      }));
      set({ history: records });
    }).catch(() => {});
  },

  generateSummary: async (meetingId: number) => {
    const res = await meetingApi.generateSummary(meetingId);
    set((state) => ({
      history: state.history.map((r) =>
        r.id === String(meetingId) ? { ...r, summary: res.summary } : r
      ),
    }));
    return res.summary;
  },
}));