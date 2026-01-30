import { create } from 'zustand';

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
  seatIndex: number | null; // 좌석 인덱스 추가
  isActive: boolean;
  hasNewMessage: boolean;
  mentionedInTranscript?: boolean; // 대화에서 이름이 언급되었는지 여부
  isCurrentUser?: boolean; // 현재 로그인한 사용자인지 표시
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
  duration: number; // in seconds
  speakers: Speaker[];
  transcripts: Transcript[];
  memos: Memo[];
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
  returnZeroStreamingEndpoint: string; // Streaming API 엔드포인트 추가
  user: User | null;
  favoriteContacts: FavoriteContact[];

  // History
  history: MeetingRecord[];
  currentView: 'meeting' | 'history';
  selectedRecord: MeetingRecord | null;

  // Actions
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
  deepgramApiKey: string;
  setDeepgramConfig: (apiKey: string) => void;

  // Desk actions
  addDesk: (desk: Omit<Desk, 'id' | 'color'>) => void;
  updateDesk: (id: string, updates: Partial<Omit<Desk, 'id'>>) => void;
  removeDesk: (id: string) => void;
  setDrawingMode: (isDrawing: boolean) => void;

  // User actions
  setUser: (user: User) => void;
  logout: () => void;

  // Favorite contacts actions
  addFavoriteContact: (contact: Omit<FavoriteContact, 'id'>) => void;
  removeFavoriteContact: (id: string) => void;
  addSpeakerFromFavorite: (favoriteId: string) => void;

  // History actions
  setView: (view: 'meeting' | 'history') => void;
  selectRecord: (record: MeetingRecord | null) => void;
  deleteRecord: (id: string) => void;
  resetAndStartMeeting: () => void;
}

const SPEAKER_COLORS = [
  '#3b82f6', // blue
  '#ef4444', // red
  '#10b981', // green
  '#f59e0b', // amber
  '#8b5cf6', // purple
  '#ec4899', // pink
  '#06b6d4', // cyan
  '#f97316', // orange
];

const DESK_COLORS = [
  'from-amber-100/80 to-orange-100/80', // warm wood
  'from-sky-100/80 to-blue-100/80', // cool blue
  'from-emerald-100/80 to-teal-100/80', // fresh green
  'from-violet-100/80 to-purple-100/80', // soft purple
  'from-rose-100/80 to-pink-100/80', // gentle pink
  'from-slate-100/80 to-gray-100/80', // neutral gray
  'from-cyan-100/80 to-blue-100/80', // aqua
  'from-lime-100/80 to-green-100/80', // spring green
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

  // History initial state
  history: [],
  currentView: 'history',
  selectedRecord: null,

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
      speakers: state.speakers.map((speaker) =>
        speaker.id === id ? { ...speaker, position, seatIndex } : speaker
      ),
    }));
  },

  updateSpeakerName: (id, name) => {
    set((state) => ({
      speakers: state.speakers.map((speaker) =>
        speaker.id === id ? { ...speaker, name } : speaker
      ),
    }));
  },

  removeSpeaker: (id) => {
    set((state) => ({
      speakers: state.speakers.filter((speaker) => speaker.id !== id),
      transcripts: state.transcripts.filter((t) => t.speakerId !== id),
    }));
  },

  setActiveSpeaker: (id) => {
    set((state) => ({
      speakers: state.speakers.map((speaker) => ({
        ...speaker,
        isActive: speaker.id === id,
        hasNewMessage: speaker.id === id ? true : speaker.hasNewMessage,
      })),
    }));
  },

  clearNewMessage: (id) => {
    set((state) => ({
      speakers: state.speakers.map((speaker) =>
        speaker.id === id ? { ...speaker, hasNewMessage: false } : speaker
      ),
    }));
  },

  clearMention: (id) => {
    set((state) => ({
      speakers: state.speakers.map((speaker) =>
        speaker.id === id ? { ...speaker, mentionedInTranscript: false } : speaker
      ),
    }));
  },

  addTranscript: (transcript) => {
    const newTranscript: Transcript = {
      ...transcript,
      id: `transcript-${Date.now()}-${Math.random()}`,
      timestamp: new Date(),
    };

    set((state) => ({
      transcripts: [...state.transcripts, newTranscript],
    }));

    // Set active speaker and show notification
    set((state) => ({
      speakers: state.speakers.map((speaker) => {
        const normalizedName = speaker.name?.trim();
        const isMentioned = normalizedName ? transcript.text.includes(normalizedName) : false;
        return {
          ...speaker,
          isActive: speaker.id === transcript.speakerId,
          hasNewMessage: speaker.id === transcript.speakerId ? true : speaker.hasNewMessage,
          mentionedInTranscript: isMentioned ? true : speaker.mentionedInTranscript,
        };
      }),
    }));
  },

  startRecording: () => {
    set({ isRecording: true, meetingStartTime: new Date() });
  },

  stopRecording: () => {
    set({ isRecording: false });
  },

  clearTranscripts: () => {
    set({ transcripts: [], meetingStartTime: null });
  },

  exportTranscripts: () => {
    const { transcripts, speakers, meetingStartTime, memos } = get();

    let output = `회의록\n`;
    output += `날짜: ${meetingStartTime ? meetingStartTime.toLocaleString('ko-KR') : 'N/A'}\n`;
    output += `참석자: ${speakers.map(s => s.name).join(', ')}\n`;
    output += `총 발언 수: ${transcripts.length}개\n\n`;
    output += `${'='.repeat(50)}\n\n`;

    // Speaker statistics
    output += `📊 화자별 발언 통계\n\n`;
    speakers.forEach((speaker) => {
      const speakerTranscripts = transcripts.filter(t => t.speakerId === speaker.id);
      const percentage = transcripts.length > 0
        ? ((speakerTranscripts.length / transcripts.length) * 100).toFixed(1)
        : 0;
      output += `${speaker.name}: ${speakerTranscripts.length}회 (${percentage}%)\n`;
    });
    output += `\n${'='.repeat(50)}\n\n`;

    // Transcripts
    output += `📝 회의 내용\n\n`;
    transcripts.forEach((transcript) => {
      const speaker = speakers.find(s => s.id === transcript.speakerId);
      const time = transcript.timestamp.toLocaleTimeString('ko-KR');
      output += `[${time}] ${speaker?.name || 'Unknown'}: ${transcript.text}\n\n`;
    });

    // Memos
    if (memos.length > 0) {
      output += `\n${'='.repeat(50)}\n\n`;
      output += `📌 메모 (${memos.length}개)\n\n`;
      memos.forEach((memo) => {
        const time = memo.timestamp.toLocaleTimeString('ko-KR');
        output += `[${time}]\n${memo.content}\n\n`;
      });
    }

    return output;
  },

  // Meeting phase actions
  startMeeting: () => {
    set({ meetingPhase: 'active', meetingStartTime: new Date() });
  },

  endMeeting: () => {
    const { transcripts, speakers, memos, meetingStartTime } = get();

    // Save to history if there is data
    if (transcripts.length > 0 || memos.length > 0) {
      const startTime = meetingStartTime || new Date();
      const endTime = new Date();
      const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

      const newRecord: MeetingRecord = {
        id: `meeting-${Date.now()}`,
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
        currentView: 'history', // Go to history view after ending
        // Reset current meeting data
        transcripts: [],
        memos: [],
        meetingStartTime: null,
        isRecording: false,
      }));
    } else {
      set({ meetingPhase: 'setup', currentView: 'history' });
    }
  },

  // Memo actions
  addMemo: (content) => {
    const newMemo: Memo = {
      id: `memo-${Date.now()}-${Math.random()}`,
      content,
      timestamp: new Date(),
    };
    set((state) => ({
      memos: [...state.memos, newMemo],
    }));
  },

  updateMemo: (id, content) => {
    set((state) => ({
      memos: state.memos.map((memo) =>
        memo.id === id ? { ...memo, content } : memo
      ),
    }));
  },

  removeMemo: (id) => {
    set((state) => ({
      memos: state.memos.filter((memo) => memo.id !== id),
    }));
  },

  // Desk actions
  addDesk: (desk) => {
    const desks = get().desks;
    const colorIndex = desks.length % DESK_COLORS.length;
    const newDesk: Desk = {
      ...desk,
      id: `desk-${Date.now()}-${Math.random()}`,
      color: desk.color || DESK_COLORS[colorIndex],
    };
    set((state) => ({
      desks: [...state.desks, newDesk],
    }));
  },

  updateDesk: (id, updates) => {
    set((state) => ({
      desks: state.desks.map((desk) =>
        desk.id === id ? { ...desk, ...updates } : desk
      ),
    }));
  },

  removeDesk: (id) => {
    set((state) => ({
      desks: state.desks.filter((desk) => desk.id !== id),
    }));
  },

  setDrawingMode: (isDrawing) => {
    set({ isDrawingMode: isDrawing });
  },

  setSTTMode: (mode) => {
    set({ sttMode: mode });
  },

  setReturnZeroConfig: ({ clientId, clientSecret, apiBaseUrl, streamingEndpoint }) => {
    set({
      returnZeroClientId: clientId,
      returnZeroClientSecret: clientSecret,
      returnZeroApiBaseUrl: apiBaseUrl,
      returnZeroStreamingEndpoint: streamingEndpoint,
    });
  },

  setDeepgramConfig: (apiKey) => {
    set({ deepgramApiKey: apiKey });
  },

  // User actions
  setUser: (user) => {
    // 사용자를 화자로 자동 추가
    const userSpeaker: Speaker = {
      id: `speaker-user-${Date.now()}`,
      name: user.name,
      color: SPEAKER_COLORS[0], // 첫 번째 색상 사용
      position: { x: 0, y: 0 }, // 초기 위치는 MeetingSpace에서 조정
      seatIndex: null,
      isActive: false,
      hasNewMessage: false,
      isCurrentUser: true,
    };

    set({ user, speakers: [userSpeaker] });
  },

  logout: () => {
    // 로그아웃 시 모든 데이터 초기화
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
    });
  },

  // Favorite contacts actions
  addFavoriteContact: (contact) => {
    const favoriteContacts = get().favoriteContacts;
    const colorIndex = favoriteContacts.length % SPEAKER_COLORS.length;
    const newFavoriteContact: FavoriteContact = {
      ...contact,
      id: `favorite-${Date.now()}-${Math.random()}`,
      color: contact.color || SPEAKER_COLORS[colorIndex],
    };
    set((state) => ({
      favoriteContacts: [...state.favoriteContacts, newFavoriteContact],
    }));
  },

  removeFavoriteContact: (id) => {
    set((state) => ({
      favoriteContacts: state.favoriteContacts.filter((contact) => contact.id !== id),
    }));
  },

  addSpeakerFromFavorite: (favoriteId) => {
    const favoriteContact = get().favoriteContacts.find((contact) => contact.id === favoriteId);
    if (favoriteContact) {
      const newSpeaker: Speaker = {
        id: `speaker-${Date.now()}-${Math.random()}`,
        name: favoriteContact.name,
        color: favoriteContact.color,
        position: { x: 0, y: 0 }, // 초기 위치는 MeetingSpace에서 조정
        seatIndex: null,
        isActive: false,
        hasNewMessage: false,
      };
      set((state) => ({
        speakers: [...state.speakers, newSpeaker],
      }));
    }
  },

  // History actions
  setView: (view) => set({ currentView: view }),

  selectRecord: (record) => set({ selectedRecord: record }),

  deleteRecord: (id) => {
    set((state) => ({
      history: state.history.filter((record) => record.id !== id),
      selectedRecord: state.selectedRecord?.id === id ? null : state.selectedRecord,
    }));
  },

  resetAndStartMeeting: () => {
    const user = get().user;
    let initialSpeakers: Speaker[] = [];

    if (user) {
      initialSpeakers = [{
        id: `speaker-user-${Date.now()}`,
        name: user.name,
        color: SPEAKER_COLORS[0],
        position: { x: 0, y: 0 },
        seatIndex: null,
        isActive: false,
        hasNewMessage: false,
        isCurrentUser: true,
      }];
    }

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
      selectedRecord: null
    });
  },
}));