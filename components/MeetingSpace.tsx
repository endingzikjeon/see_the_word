import { useRef, useState, useEffect } from 'react';
import { SpeakerAvatar } from './SpeakerAvatar';
import { DeskDrawing } from './DeskDrawing';
import { DeskItem } from './DeskItem';
import { useMeetingStore, Speaker } from '../stores/meetingStore';
import { Button } from './ui/button';
import { Square, CheckSquare, HelpCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export function MeetingSpace() {
  const {
    speakers,
    desks,
    updateSpeakerPosition,
    clearNewMessage,
    clearMention,
    removeSpeaker,
    isDrawingMode,
    setDrawingMode,
    meetingPhase,
    transcripts,
  } = useMeetingStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDragOver, setIsDragOver] = useState(false);

  // Get the latest transcript for each speaker
  const getLatestTranscript = (speakerId: string) => {
    const speakerTranscripts = transcripts
      .filter(t => t.speakerId === speakerId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    return speakerTranscripts[0]?.text || '';
  };

  // Unknown speaker handling
  const lastTranscript = transcripts[transcripts.length - 1];
  const isUnknownSpeakerActive = lastTranscript?.speakerId === 'unknown-speaker';
  const unknownTranscriptText = isUnknownSpeakerActive ? lastTranscript.text : '';

  // 현재 사용자를 하단 중앙에 자동 배치
  useEffect(() => {
    if (!containerRef.current) return;
    
    const currentUserSpeaker = speakers.find(s => s.isCurrentUser);
    if (currentUserSpeaker && currentUserSpeaker.position.x === 0 && currentUserSpeaker.position.y === 0) {
      const rect = containerRef.current.getBoundingClientRect();
      const centerX = rect.width / 2 - 32; // 32 = avatar size / 2
      const bottomY = rect.height - 80; // 하단에서 80px 위
      
      updateSpeakerPosition(currentUserSpeaker.id, { x: centerX, y: bottomY }, null);
    }
  }, [speakers, updateSpeakerPosition]);

  const handleDragOver = (e: React.DragEvent) => {
    // 책상 그리기 모드일 때 드롭 비활성화
    if (isDrawingMode) return;
    
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    if (isDrawingMode) return;
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    // 책상 그리기 모드일 때는 드롭 비활성화
    if (isDrawingMode) return;
    
    e.preventDefault();
    setIsDragOver(false);

    if (!containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - 32; // 32 = avatar size / 2
    const y = e.clientY - rect.top - 32;

    // Check if it's a new speaker from the list
    const speakerData = e.dataTransfer.getData('application/speaker');
    if (speakerData) {
      try {
        const speaker: Speaker = JSON.parse(speakerData);
        updateSpeakerPosition(speaker.id, { x, y }, null);
      } catch (error) {
        console.error('Failed to parse speaker data:', error);
      }
    }

    // Check if it's an existing speaker being moved
    const speakerId = e.dataTransfer.getData('application/speaker-move');
    if (speakerId) {
      updateSpeakerPosition(speakerId, { x, y }, null);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Setup phase controls - 회의 준비 단계에서만 표시 */}
      {meetingPhase === 'setup' && (
        <div className="mb-4 flex gap-2">
          <Button
            onClick={() => setDrawingMode(!isDrawingMode)}
            className={isDrawingMode 
              ? "bg-red-500 hover:bg-red-600 text-white" 
              : "bg-green-500 hover:bg-green-600 text-white"
            }
          >
            {isDrawingMode ? (
              <>
                <CheckSquare className="w-4 h-4 mr-2" />
                그리기 완료
              </>
            ) : (
              <>
                <Square className="w-4 h-4 mr-2" />
                책상 그리기
              </>
            )}
          </Button>
          <div className="text-sm text-muted-foreground flex items-center">
            {isDrawingMode 
              ? '드래그하여 책상을 그리세요' 
              : '책상을 그린 후 왼쪽에서 화자를 드래그하여 배치하세요'}
          </div>
        </div>
      )}

      <div 
        ref={containerRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative w-full flex-1 bg-muted/30 rounded-lg overflow-hidden transition-colors ${
          isDragOver ? 'bg-primary/10 ring-2 ring-primary' : ''
        }`}
      >
        {/* Desks */}
        {desks.map((desk) => (
          <DeskItem key={desk.id} desk={desk} />
        ))}

        {/* Desk Drawing Mode */}
        <DeskDrawing containerRef={containerRef} />

        {/* Speakers */}
        {speakers.map((speaker) => (
          <SpeakerAvatar
            key={speaker.id}
            speaker={speaker}
            onClearNewMessage={() => clearNewMessage(speaker.id)}
            onClearMention={() => clearMention(speaker.id)}
            onPositionChange={(speakerId, position) => updateSpeakerPosition(speakerId, position, null)}
            onRemove={() => removeSpeaker(speaker.id)}
            currentTranscript={speaker.isActive ? getLatestTranscript(speaker.id) : undefined}
          />
        ))}

        {/* Unknown Speaker Indicator */}
        <AnimatePresence>
          {isUnknownSpeakerActive && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute top-6 right-6 flex flex-col items-end z-30 pointer-events-none"
            >
              <div className="flex items-start gap-3 flex-row-reverse">
                {/* Avatar */}
                <div className="w-14 h-14 rounded-full bg-gray-400 flex items-center justify-center shadow-lg border-4 border-white">
                  <HelpCircle className="w-8 h-8 text-white" />
                </div>
                
                {/* Speech Bubble */}
                <div className="bg-white px-4 py-3 rounded-2xl rounded-tr-none shadow-xl max-w-xs border border-gray-100 mr-2 relative">
                  <p className="text-gray-800 text-sm font-bold mb-1">알 수 없는 화자</p>
                  <p className="text-gray-700 text-sm leading-relaxed">{unknownTranscriptText}</p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state */}
        {speakers.length === 0 && desks.length === 0 && !isDrawingMode && meetingPhase === 'setup' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="text-lg">회의 공간을 설정하세요</p>
              <p className="text-sm mt-2">1. 상단의 '책상 그리기' 버튼으로 책상을 추가하거나</p>
              <p className="text-sm">2. 좌측 패널에서 화자를 드래그하여 자유롭게 배치하세요</p>
            </div>
          </div>
        )}

        {speakers.length === 0 && desks.length === 0 && !isDrawingMode && meetingPhase === 'active' && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-muted-foreground">
              <p className="text-lg">화자가 배치되지 않았습니다</p>
              <p className="text-sm mt-2">좌측 패널에서 화자를 드래그하여 배치하세요</p>
            </div>
          </div>
        )}

        {isDrawingMode && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg z-20">
            드래그하여 책상을 그리세요
          </div>
        )}

        {isDragOver && !isDrawingMode && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-2 rounded-lg shadow-lg z-20">
            여기에 화자를 놓으세요
          </div>
        )}
      </div>
    </div>
  );
}