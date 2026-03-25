import { useEffect } from 'react';
import { Header } from "../Header";
import { MeetingHistoryPage } from "../MeetingHistoryPage";
import { useMeetingStore } from "../../stores/meetingStore";

export function HistoryLayout() {
  const { loadHistory } = useMeetingStore();

  useEffect(() => {
    loadHistory();
  }, []);

  return (
    <div className="min-h-dvh flex flex-col bg-background">
      <Header />
      <main className="flex-1 min-h-0 overflow-hidden">
        <MeetingHistoryPage />
      </main>
    </div>
  );
}