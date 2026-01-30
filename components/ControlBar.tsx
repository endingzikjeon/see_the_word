import { useState } from 'react';
import { Mic, MicOff, Download, Trash2, X, StickyNote } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { useMeetingStore } from '../stores/meetingStore';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';
import { DraggableMemoWindow } from './DraggableMemoWindow';

export function ControlBar() {
  const { 
    isRecording, 
    startRecording, 
    stopRecording, 
    clearTranscripts,
    exportTranscripts,
    transcripts,
    endMeeting,
    memos,
  } = useMeetingStore();

  const [isMemoWindowOpen, setIsMemoWindowOpen] = useState(false);

  const handleExport = () => {
    const { transcripts: currentTranscripts, speakers, meetingStartTime, memos: currentMemos } = useMeetingStore.getState();
    
    let output = `회의록\n`;
    output += `날짜: ${meetingStartTime ? meetingStartTime.toLocaleString('ko-KR') : 'N/A'}\n`;
    output += `참석자: ${speakers.map(s => s.name).join(', ')}\n\n`;
    output += `${'='.repeat(50)}\n\n`;
    
    // Add transcripts
    output += `📝 회의 내용\n\n`;
    currentTranscripts.forEach((transcript) => {
      const speaker = speakers.find(s => s.id === transcript.speakerId);
      const time = transcript.timestamp.toLocaleTimeString('ko-KR');
      output += `[${time}] ${speaker?.name || 'Unknown'}: ${transcript.text}\n\n`;
    });
    
    // Add memos
    if (currentMemos.length > 0) {
      output += `\n${'='.repeat(50)}\n\n`;
      output += `📌 메모\n\n`;
      currentMemos.forEach((memo) => {
        const time = memo.timestamp.toLocaleTimeString('ko-KR');
        output += `[${time}] ${memo.content}\n\n`;
      });
    }
    
    const blob = new Blob([output], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `회의록_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleEndMeeting = () => {
    if (isRecording) {
      stopRecording();
    }
    endMeeting();
  };

  return (
    <Card className="p-4 relative">
      <div className="flex items-center justify-between gap-4">
        {/* Recording controls */}
        <div className="flex gap-2">
          {!isRecording ? (
            <Button onClick={startRecording} size="lg">
              <Mic className="w-5 h-5 mr-2" />
              녹음 시작
            </Button>
          ) : (
            <>
              <Button onClick={stopRecording} variant="destructive" size="lg">
                <MicOff className="w-5 h-5 mr-2" />
                녹음 중지
              </Button>
              <div className="flex items-center gap-2 text-xs text-destructive">
                <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
                녹음 진행 중
              </div>
            </>
          )}
        </div>

        {/* Export and control buttons */}
        <div className="flex gap-2">
          {/* Memo Popup Button */}
          <Button
            variant="outline"
            className="relative"
            onClick={() => setIsMemoWindowOpen(true)}
          >
            <StickyNote className="w-4 h-4" />
            {memos.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary text-primary-foreground text-xs rounded-full flex items-center justify-center">
                {memos.length}
              </span>
            )}
          </Button>

          <Button
            onClick={handleExport}
            variant="outline"
            disabled={transcripts.length === 0 && memos.length === 0}
          >
            <Download className="w-4 h-4 mr-2" />
            회의록 다운로드
          </Button>

          <Button
            onClick={clearTranscripts}
            variant="outline"
            disabled={transcripts.length === 0}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            기록 초기화
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <X className="w-4 h-4 mr-2" />
                회의 종료
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>회의를 종료하시겠습니까?</AlertDialogTitle>
                <AlertDialogDescription>
                  회의를 종료하면 회의 기록이 자동으로 저장되고 히스토리 화면으로 이동합니다.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>취소</AlertDialogCancel>
                <AlertDialogAction onClick={handleEndMeeting}>
                  종료 및 저장
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Draggable Memo Window */}
      <DraggableMemoWindow
        isOpen={isMemoWindowOpen}
        onClose={() => setIsMemoWindowOpen(false)}
      />
    </Card>
  );
}