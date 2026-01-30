import { Header } from "../Header";
import { MeetingHistoryPage } from "../MeetingHistoryPage";

export function HistoryLayout() {
  return (
    <div className="min-h-dvh flex flex-col bg-background">
      <Header />
      <main className="flex-1 min-h-0 overflow-hidden">
        <MeetingHistoryPage />
      </main>
    </div>
  );
}

