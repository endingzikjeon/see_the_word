import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ScrollArea } from './ui/scroll-area';
import { useMeetingStore } from '../stores/meetingStore';
import { Card } from './ui/card';
import { cn } from './ui/utils';

export function TranscriptPanel() {
  const { transcripts, speakers } = useMeetingStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  
  // 최근 10개의 자막만 표시
  const recentTranscripts = transcripts.slice(-10);

  useEffect(() => {
    // Auto-scroll to bottom when new transcript is added
    if (scrollRef.current) {
      const scrollElement = scrollRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [recentTranscripts.length]);

  return (
    <Card className="flex flex-col h-full p-4">
      <div className="mb-4">
        <h3>실시간 자막</h3>
        <p className="text-sm text-muted-foreground">
          {transcripts.length}개의 발언
        </p>
      </div>

      <ScrollArea ref={scrollRef} className="flex-1">
        <div className="space-y-3 pr-4">
          <AnimatePresence initial={false}>
            {recentTranscripts.map((transcript, index) => {
              const speaker = speakers.find(s => s.id === transcript.speakerId);
              // 최신 자막일수록 더 진하게, 오래될수록 흐리게
              const isRecent = index >= recentTranscripts.length - 3;
              const speakerStyle = {
                "--speaker-color": speaker?.color || "#666",
              } as React.CSSProperties;
              
              return (
                <motion.div
                  key={transcript.id}
                  initial={{ opacity: 0, y: 20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                >
                  <div
                    className={cn("flex gap-3", isRecent ? "opacity-100" : "opacity-60")}
                    style={speakerStyle}
                  >
                    {/* Speaker indicator */}
                    <div
                      className="w-1 rounded-full flex-shrink-0 bg-[var(--speaker-color)]"
                    />
                    
                    <div className="flex-1 min-w-0">
                      {/* Speaker name and timestamp */}
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className="font-medium text-sm text-[var(--speaker-color)]"
                        >
                          {speaker?.name || 'Unknown'}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {transcript.timestamp.toLocaleTimeString('ko-KR', {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </span>
                      </div>
                      
                      {/* Transcript text */}
                      <p className="text-base break-words leading-relaxed">
                        {transcript.text}
                      </p>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>

          {transcripts.length === 0 && (
            <div className="flex items-center justify-center h-32 text-muted-foreground">
              <p className="text-sm">회의를 시작하면 자막이 표시됩니다</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </Card>
  );
}