import { motion, AnimatePresence } from 'motion/react';
import { AlertCircle, X } from 'lucide-react';
import { Speaker } from '../stores/meetingStore';
import { Avatar, AvatarFallback } from './ui/avatar';
import { cn } from './ui/utils';
import { useState, useEffect } from 'react';
import { Button } from './ui/button';

interface SpeakerAvatarProps {
  speaker: Speaker;
  onClearNewMessage: () => void;
  onClearMention: () => void;
  onPositionChange: (speakerId: string, position: { x: number; y: number }) => void;
  onRemove?: () => void;
  currentTranscript?: string;
}

export function SpeakerAvatar({ 
  speaker, 
  onClearNewMessage,
  onClearMention,
  onPositionChange,
  onRemove,
  currentTranscript
}: SpeakerAvatarProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showMention, setShowMention] = useState(false);

  // 이름 언급 시 알림 표시 후 1초 뒤 삭제
  useEffect(() => {
    if (speaker.mentionedInTranscript) {
      setShowMention(true);
      const timer = setTimeout(() => {
        setShowMention(false);
        onClearMention();
      }, 1000);
      return () => clearTimeout(timer);
    } else {
      setShowMention(false);
    }
  }, [speaker.mentionedInTranscript, onClearMention]);

  const speakerVars = {
    "--speaker-color": speaker.color,
    "--speaker-color-bg": `${speaker.color}20`,
    "--speaker-bubble-bg": `${speaker.color}15`,
  } as React.CSSProperties;

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('application/speaker-move', speaker.id);
    setIsDragging(true);
  };

  const handleDragEnd = () => {
    setIsDragging(false);
  };

  const initials = speaker.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <motion.div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      style={{
        left: speaker.position.x,
        top: speaker.position.y,
        cursor: isDragging ? 'grabbing' : 'grab',
        ...speakerVars,
      }}
      animate={{
        scale: isDragging ? 1.1 : 1,
        opacity: isDragging ? 0.8 : 1,
      }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="absolute z-10 group"
      onClick={() => {
        if (speaker.hasNewMessage) {
          onClearNewMessage();
        }
      }}
    >
      {/* Mention notification (When user name is called) */}
      <AnimatePresence>
        {showMention && (
          <motion.div
            initial={{ scale: 0, y: 5 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0, y: 5 }}
            className="absolute -top-12 left-1/2 -translate-x-1/2 z-30"
          >
            <motion.div 
              animate={{ y: [0, -3, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="bg-red-500 text-white rounded-full p-1 shadow-lg border border-white flex items-center gap-1 px-2 whitespace-nowrap"
            >
              <AlertCircle className="w-3 h-3" />
              <span className="text-[10px] font-bold">호명됨!</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New message notification (Standard) */}

      {/* Active speaker indicator */}
      {speaker.isActive && (
        <motion.div
          className="absolute inset-0 rounded-full"
          animate={{
            boxShadow: [
              `0 0 0 0px ${speaker.color}40`,
              `0 0 0 8px ${speaker.color}20`,
              `0 0 0 0px ${speaker.color}00`,
            ],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      )}

      <Avatar
        className={cn(
          'w-16 h-16 border-4 border-[var(--speaker-color)] transition-all',
          speaker.isActive ? 'border-opacity-100' : 'border-opacity-50'
        )}
      >
        <AvatarFallback
          className="bg-[var(--speaker-color-bg)] text-[var(--speaker-color)] flex items-center justify-center"
        >
          {initials}
        </AvatarFallback>
      </Avatar>

      {/* Speaker name */}
      <motion.div
        className="absolute top-full mt-2 left-1/2 -translate-x-1/2 whitespace-nowrap"
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div
          className="px-2 py-1 rounded text-xs font-medium text-white bg-[var(--speaker-color)]"
        >
          {speaker.name}
        </div>
      </motion.div>

      {/* Real-time transcript bubble */}
      {currentTranscript && speaker.isActive && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 10 }}
          className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 min-w-[200px] max-w-[500px] pointer-events-none"
        >
          <div className="relative">
            {/* Speech bubble */}
            <div
              className="px-5 py-3 rounded-2xl shadow-lg backdrop-blur-sm bg-[var(--speaker-bubble-bg)] border-l-4 [border-left-color:var(--speaker-color)]"
            >
              <p className="text-base font-medium leading-relaxed whitespace-nowrap text-[var(--speaker-color)]">
                {currentTranscript}
              </p>
            </div>
            {/* Triangle pointer */}
            <div
              className="absolute top-full left-1/2 -translate-x-1/2 h-0 w-0 border-x-[8px] border-x-transparent border-t-[8px] [border-top-color:var(--speaker-bubble-bg)]"
            />
          </div>
        </motion.div>
      )}

      {/* Remove button */}
      {onRemove && (
        <Button
          className="absolute -top-2 -right-2 z-20 opacity-0 group-hover:opacity-100 transition-opacity size-6"
          variant="destructive"
          onClick={onRemove}
        >
          <X className="w-3 h-3" />
        </Button>
      )}
    </motion.div>
  );
}