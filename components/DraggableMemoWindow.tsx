import { useState, useRef, useEffect } from 'react';
import { X, GripVertical } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import { MemoPanel } from './MemoPanel';
import { motion } from 'motion/react';

interface DraggableMemoWindowProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DraggableMemoWindow({ isOpen, onClose }: DraggableMemoWindowProps) {
  const [position, setPosition] = useState({ x: 100, y: 100 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const windowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPosition({
          x: e.clientX - dragOffset.x,
          y: e.clientY - dragOffset.y,
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (windowRef.current) {
      const rect = windowRef.current.getBoundingClientRect();
      setDragOffset({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
      setIsDragging(true);
    }
  };

  if (!isOpen) return null;

  return (
    <motion.div
      ref={windowRef}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="fixed z-50 w-[600px] max-w-[90vw]"
      style={{
        left: position.x,
        top: position.y,
      }}
    >
      <Card className="shadow-2xl border-2">
        {/* Draggable Header */}
        <div
          className="flex items-center justify-between p-3 border-b bg-muted/50 cursor-move select-none"
          onMouseDown={handleMouseDown}
        >
          <div className="flex items-center gap-2">
            <GripVertical className="w-5 h-5 text-muted-foreground" />
            <h3 className="font-semibold">메모</h3>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Memo Panel Content */}
        <div className="h-[500px] p-4">
          <MemoPanel />
        </div>
      </Card>
    </motion.div>
  );
}
