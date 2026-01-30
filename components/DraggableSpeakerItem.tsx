import { motion } from 'motion/react';
import { X, GripVertical, MapPin, User, Star } from 'lucide-react';
import { Speaker } from '../stores/meetingStore';
import { Button } from './ui/button';

interface DraggableSpeakerItemProps {
  speaker: Speaker;
  onRemove?: () => void;
  onUpdateName: (name: string) => void;
  onToggleFavorite?: () => void;
  isFavorited?: boolean;
}

export function DraggableSpeakerItem({ 
  speaker, 
  onRemove, 
  onUpdateName,
  onToggleFavorite,
  isFavorited
}: DraggableSpeakerItemProps) {
  const speakerVars = {
    "--speaker-color": speaker.color,
    "--speaker-color-bg": `${speaker.color}20`,
  } as React.CSSProperties;

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('application/speaker', JSON.stringify(speaker));
  };

  // 화자가 배치되었는지 확인 (기본 위치가 아닌 경우)
  const isPlaced = speaker.position.x !== 200 || speaker.position.y !== 200;

  return (
    <motion.div
      className="group relative flex items-center gap-2 p-3 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300 }}
      style={speakerVars}
    >
      {/* Drag handle */}
      <div
        draggable
        onDragStart={handleDragStart}
        className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground transition-colors"
        title="드래그하여 회의 공간에 배치하세요"
      >
        <GripVertical className="w-4 h-4" />
      </div>

      {/* Color indicator */}
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-[10px] font-medium text-white bg-[var(--speaker-color)] whitespace-nowrap shrink-0"
      >
        {speaker.name.slice(0, 2).toUpperCase()}
      </div>

      {/* Name */}
      <div className="flex-1 min-w-0">
        <input
          type="text"
          value={speaker.name}
          onChange={(e) => onUpdateName(e.target.value)}
          className="bg-transparent border-none outline-none w-full text-sm font-medium"
          disabled={speaker.isCurrentUser}
        />
      </div>

      {/* Badges container */}
      <div className="flex items-center gap-1.5 shrink-0">
        {/* Current user badge */}
        {speaker.isCurrentUser && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-primary/20 text-primary"
            title="현재 사용자"
          >
            <User className="w-3 h-3" />
            나
          </motion.div>
        )}

        {/* Placement indicator */}
        {isPlaced && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1 px-2 py-0.5 rounded text-xs bg-green-500/20 text-green-700 dark:text-green-400"
            title="회의 공간에 배치됨"
          >
            <MapPin className="w-3 h-3" />
            배치됨
          </motion.div>
        )}
      </div>

      {/* Status */}
      {speaker.isActive && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="px-2 py-1 rounded text-xs bg-[var(--speaker-color-bg)] text-[var(--speaker-color)]"
        >
          발언 중
        </motion.div>
      )}

      {/* Remove button */}
      {onRemove && (
        <Button
          size="sm"
          variant="ghost"
          className="opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={onRemove}
        >
          <X className="w-4 h-4" />
        </Button>
      )}

      {/* Favorite button */}
      {onToggleFavorite && (
        <Button
          size="sm"
          variant="ghost"
          className="opacity-0 group-hover:opacity-100 transition-opacity"
          onClick={onToggleFavorite}
        >
          <Star className="w-4 h-4" fill={isFavorited ? 'yellow' : 'none'} />
        </Button>
      )}
    </motion.div>
  );
}