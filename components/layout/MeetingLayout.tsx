import { useState } from "react";
import { AlertCircle, CheckCircle, PanelLeft, Captions } from "lucide-react";
import { toast } from "sonner";

import { useMeetingStore } from "../../stores/meetingStore";
import { Header } from "../Header";
import { SpeakerManager } from "../SpeakerManager";
import { MeetingSpace } from "../MeetingSpace";
import { TranscriptPanel } from "../TranscriptPanel";
import { ControlBar } from "../ControlBar";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "../ui/sheet";

export function MeetingLayout() {
  const {
    meetingPhase,
    startMeeting,
    speakers,
    sttMode,
    setDrawingMode,
    isDrawingMode,
  } = useMeetingStore();

  const [isSpeakerSheetOpen, setIsSpeakerSheetOpen] = useState(false);
  const [isTranscriptSheetOpen, setIsTranscriptSheetOpen] = useState(false);

  const handleStartMeeting = () => {
    if (speakers.length === 0) {
      toast.error("화자를 최소 1명 이상 추가해주세요", {
        icon: <AlertCircle className="h-4 w-4" />,
      });
      return;
    }

    // 책상 그리기 모드가 활성화되어 있으면 종료
    if (isDrawingMode) {
      setDrawingMode(false);
    }

    // Show info based on STT mode
    if (sttMode === "webspeech") {
      toast.info("Web Speech API 모드입니다. 마이크 권한을 허용해주세요.", {
        duration: 4000,
      });
    } else if (sttMode === "external") {
      toast.info("외부 STT API 모드입니다. API 키가 설정되어 있는지 확인하세요.", {
        duration: 4000,
      });
    }

    startMeeting();
    toast.success("회의가 시작되었습니다", {
      icon: <CheckCircle className="h-4 w-4" />,
    });
  };

  return (
    <div className="min-h-dvh flex flex-col bg-background">
      <Header />

      <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
        <div className="relative flex h-full min-h-0 flex-1">
          {/* Desktop: Left sidebar */}
          <aside className="hidden lg:block w-80 shrink-0 border-r p-4 overflow-hidden">
            <SpeakerManager />
          </aside>

          {/* Center */}
          <main className="flex-1 min-w-0 p-4 flex flex-col gap-4">
            {/* Mobile: quick actions */}
            <div className="flex items-center gap-2 lg:hidden">
              <Sheet open={isSpeakerSheetOpen} onOpenChange={setIsSpeakerSheetOpen}>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => setIsSpeakerSheetOpen(true)}
                >
                  <PanelLeft className="h-4 w-4" />
                  화자
                </Button>
                <SheetContent side="left" className="p-4">
                  <SheetHeader>
                    <SheetTitle>화자 관리</SheetTitle>
                  </SheetHeader>
                  <div className="h-[calc(100%-3.5rem)]">
                    <SpeakerManager />
                  </div>
                </SheetContent>
              </Sheet>

              {meetingPhase === "active" && (
                <Sheet open={isTranscriptSheetOpen} onOpenChange={setIsTranscriptSheetOpen}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => setIsTranscriptSheetOpen(true)}
                  >
                    <Captions className="h-4 w-4" />
                    자막
                  </Button>
                  <SheetContent side="right" className="p-4">
                    <SheetHeader>
                      <SheetTitle>실시간 자막</SheetTitle>
                    </SheetHeader>
                    <div className="h-[calc(100%-3.5rem)]">
                      <TranscriptPanel />
                    </div>
                  </SheetContent>
                </Sheet>
              )}
            </div>

            <div className="flex-1 min-h-0">
              <MeetingSpace />
            </div>

            {meetingPhase === "setup" && (
              <div className="flex justify-center pt-2">
                <Button size="lg" onClick={handleStartMeeting} className="px-8">
                  <CheckCircle className="h-5 w-5 mr-2" />
                  회의 시작 확정
                </Button>
              </div>
            )}
          </main>

          {/* Desktop: Right sidebar */}
          <aside className="hidden xl:block w-96 shrink-0 border-l p-4 overflow-hidden">
            {meetingPhase === "active" ? (
              <TranscriptPanel />
            ) : (
              <div className="h-full rounded-lg border bg-muted/20 flex items-center justify-center text-sm text-muted-foreground">
                회의 시작 후 자막이 표시됩니다
              </div>
            )}
          </aside>
        </div>
      </div>

      {/* Bottom control bar */}
      {meetingPhase === "active" && (
        <div className="border-t bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4">
          <ControlBar />
        </div>
      )}
    </div>
  );
}

