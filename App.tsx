import { useState, type ReactNode } from 'react';
import { useMeetingStore } from './stores/meetingStore';
import { useWebSpeechSTT, useReturnZeroSTT } from './hooks/useSTT';
import { useReturnZeroStreaming } from './hooks/useReturnZeroStreaming';
import { useDeepgramStreaming } from './hooks/useDeepgramStreaming';
import { LoginPage } from './components/LoginPage';
import { SignUpPage } from './components/SignUpPage';
import { MeetingLayout } from './components/layout/MeetingLayout';
import { HistoryLayout } from './components/layout/HistoryLayout';
import { Toaster } from './components/ui/sonner';

export default function App() {
  const { user, currentView } = useMeetingStore();
  const [authView, setAuthView] = useState<"login" | "signup">(
    "login",
  );

  // STT 모드에 따라 적절한 훅 사용
  useWebSpeechSTT(); // Web Speech API (sttMode에 따라 내부에서 제어)
  useReturnZeroSTT(); // ReturnZero API (sttMode에 따라 내부에서 제어)
  useReturnZeroStreaming(); // Streaming API (sttMode에 따라 내부에서 제어)
  useDeepgramStreaming(); // Deepgram API

  let content: ReactNode;

  if (!user) {
    content =
      authView === "login" ? (
        <LoginPage onSwitchToSignUp={() => setAuthView("signup")} />
      ) : (
        <SignUpPage onBackToLogin={() => setAuthView("login")} />
      );
  } else if (currentView === "history") {
    content = <HistoryLayout />;
  } else {
    content = <MeetingLayout />;
  }

  return (
    <>
      {content}
      <Toaster />
    </>
  );
}