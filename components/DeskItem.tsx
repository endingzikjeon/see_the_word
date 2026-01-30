import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Trash2, Move, Edit2 } from 'lucide-react';
import { Desk, useMeetingStore } from '../stores/meetingStore';
import { Button } from './ui/button';
import { Input } from './ui/input';

interface DeskItemProps {
  desk: Desk;
}

export function DeskItem({ desk }: DeskItemProps) {
  const { updateDesk, removeDesk, isDrawingMode, meetingPhase } = useMeetingStore();
  const [isEditing, setIsEditing] = useState(false);
  const [label, setLabel] = useState(desk.label);
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeDir, setResizeDir] = useState<string>('');
  const dragStart = useRef<{ x: number; y: number; deskX: number; deskY: number } | null>(null);
  const resizeStart = useRef<{ x: number; y: number; width: number; height: number; deskX: number; deskY: number } | null>(null);

  // 회의 준비 단계에서만 편집 가능
  const canEdit = meetingPhase === 'setup';

  const handleLabelSubmit = () => {
    if (label.trim()) {
      updateDesk(desk.id, { label: label.trim() });
    }
    setIsEditing(false);
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isDrawingMode || isEditing || !canEdit) return;
    e.stopPropagation();
    setIsDragging(true);
    dragStart.current = {
      x: e.clientX,
      y: e.clientY,
      deskX: desk.x,
      deskY: desk.y,
    };
  };

  const handleResizeMouseDown = (e: React.MouseEvent, direction: string) => {
    if (isDrawingMode || !canEdit) return;
    e.stopPropagation();
    setIsResizing(true);
    setResizeDir(direction);
    resizeStart.current = {
      x: e.clientX,
      y: e.clientY,
      width: desk.width,
      height: desk.height,
      deskX: desk.x,
      deskY: desk.y,
    };
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (isDragging && dragStart.current) {
      const deltaX = e.clientX - dragStart.current.x;
      const deltaY = e.clientY - dragStart.current.y;
      updateDesk(desk.id, {
        x: dragStart.current.deskX + deltaX,
        y: dragStart.current.deskY + deltaY,
      });
    } else if (isResizing && resizeStart.current) {
      const deltaX = e.clientX - resizeStart.current.x;
      const deltaY = e.clientY - resizeStart.current.y;

      let newWidth = resizeStart.current.width;
      let newHeight = resizeStart.current.height;
      let newX = resizeStart.current.deskX;
      let newY = resizeStart.current.deskY;

      if (resizeDir.includes('e')) {
        newWidth = Math.max(100, resizeStart.current.width + deltaX);
      }
      if (resizeDir.includes('s')) {
        newHeight = Math.max(100, resizeStart.current.height + deltaY);
      }
      if (resizeDir.includes('w')) {
        newWidth = Math.max(100, resizeStart.current.width - deltaX);
        newX = resizeStart.current.deskX + (resizeStart.current.width - newWidth);
      }
      if (resizeDir.includes('n')) {
        newHeight = Math.max(100, resizeStart.current.height - deltaY);
        newY = resizeStart.current.deskY + (resizeStart.current.height - newHeight);
      }

      updateDesk(desk.id, {
        x: newX,
        y: newY,
        width: newWidth,
        height: newHeight,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
    setIsResizing(false);
    setResizeDir('');
    dragStart.current = null;
    resizeStart.current = null;
  };

  // Global mouse handlers
  if (typeof window !== 'undefined' && (isDragging || isResizing)) {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
  }

  // Cleanup
  if (typeof window !== 'undefined') {
    const cleanup = () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
    if (!isDragging && !isResizing) {
      cleanup();
    }
  }

  return (
    <motion.div
      className="absolute group"
      style={{
        left: desk.x,
        top: desk.y,
        width: desk.width,
        height: desk.height,
      }}
      whileHover={{ scale: isDrawingMode || !canEdit ? 1 : 1.02 }}
      transition={{ type: 'spring', stiffness: 300 }}
    >
      <div
        className={`w-full h-full bg-gradient-to-br ${desk.color} backdrop-blur-sm rounded-2xl border-2 border-border shadow-lg relative ${
          canEdit ? 'cursor-move' : 'cursor-default'
        }`}
        onMouseDown={handleMouseDown}
      >
        {/* Label */}
        <div className="absolute inset-0 flex items-center justify-center p-4 pointer-events-none">
          {isEditing ? (
            <Input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              onBlur={handleLabelSubmit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleLabelSubmit();
                if (e.key === 'Escape') {
                  setLabel(desk.label);
                  setIsEditing(false);
                }
              }}
              className="text-center pointer-events-auto"
              autoFocus
            />
          ) : (
            <div
              className={`text-lg opacity-30 transition-opacity pointer-events-auto ${
                canEdit ? 'cursor-pointer hover:opacity-50' : 'cursor-default'
              }`}
              onClick={() => canEdit && setIsEditing(true)}
            >
              {desk.label}
            </div>
          )}
        </div>

        {/* Controls - 회의 준비 단계에서만 표시 */}
        {!isDrawingMode && canEdit && (
          <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-auto">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
            >
              <Edit2 className="h-4 w-4" />
              <span className="sr-only">이름 변경</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-destructive"
              onClick={(e) => {
                e.stopPropagation();
                removeDesk(desk.id);
              }}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">삭제</span>
            </Button>
          </div>
        )}

        {/* Resize indicator - 회의 준비 단계에서만 표시 */}
        {!isDrawingMode && canEdit && (
          <div className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-50 transition-opacity pointer-events-none">
            <Move className="h-4 w-4 text-muted-foreground" />
          </div>
        )}

        {/* Resize handles - 회의 준비 단계에서만 표시 */}
        {!isDrawingMode && canEdit && (
          <>
            {/* Corners */}
            <div
              className="absolute -top-1 -left-1 w-3 h-3 bg-primary rounded-full cursor-nw-resize opacity-0 group-hover:opacity-100 transition-opacity"
              onMouseDown={(e) => handleResizeMouseDown(e, 'nw')}
            />
            <div
              className="absolute -top-1 -right-1 w-3 h-3 bg-primary rounded-full cursor-ne-resize opacity-0 group-hover:opacity-100 transition-opacity"
              onMouseDown={(e) => handleResizeMouseDown(e, 'ne')}
            />
            <div
              className="absolute -bottom-1 -left-1 w-3 h-3 bg-primary rounded-full cursor-sw-resize opacity-0 group-hover:opacity-100 transition-opacity"
              onMouseDown={(e) => handleResizeMouseDown(e, 'sw')}
            />
            <div
              className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary rounded-full cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity"
              onMouseDown={(e) => handleResizeMouseDown(e, 'se')}
            />
            {/* Edges */}
            <div
              className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-2 bg-primary/50 rounded cursor-n-resize opacity-0 group-hover:opacity-100 transition-opacity"
              onMouseDown={(e) => handleResizeMouseDown(e, 'n')}
            />
            <div
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-2 bg-primary/50 rounded cursor-s-resize opacity-0 group-hover:opacity-100 transition-opacity"
              onMouseDown={(e) => handleResizeMouseDown(e, 's')}
            />
            <div
              className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-8 bg-primary/50 rounded cursor-w-resize opacity-0 group-hover:opacity-100 transition-opacity"
              onMouseDown={(e) => handleResizeMouseDown(e, 'w')}
            />
            <div
              className="absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-8 bg-primary/50 rounded cursor-e-resize opacity-0 group-hover:opacity-100 transition-opacity"
              onMouseDown={(e) => handleResizeMouseDown(e, 'e')}
            />
          </>
        )}
      </div>
    </motion.div>
  );
}