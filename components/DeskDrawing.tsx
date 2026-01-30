import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import { Desk, useMeetingStore } from '../stores/meetingStore';

interface DrawingDeskProps {
  containerRef: React.RefObject<HTMLDivElement>;
}

export function DeskDrawing({ containerRef }: DrawingDeskProps) {
  const { desks, addDesk, isDrawingMode } = useMeetingStore();
  const [isDragging, setIsDragging] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [currentPos, setCurrentPos] = useState<{ x: number; y: number } | null>(null);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!isDrawingMode || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setIsDragging(true);
    setStartPos({ x, y });
    setCurrentPos({ x, y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !startPos || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCurrentPos({ x, y });
  };

  const handleMouseUp = () => {
    if (!isDragging || !startPos || !currentPos) return;

    const width = Math.abs(currentPos.x - startPos.x);
    const height = Math.abs(currentPos.y - startPos.y);

    // 최소 크기 체크
    if (width > 50 && height > 50) {
      const x = Math.min(startPos.x, currentPos.x);
      const y = Math.min(startPos.y, currentPos.y);

      addDesk({
        x,
        y,
        width,
        height,
        label: `책상 ${desks.length + 1}`,
      });
    }

    setIsDragging(false);
    setStartPos(null);
    setCurrentPos(null);
  };

  // 현재 그리는 중인 책상의 스타일 계산
  const getPreviewStyle = () => {
    if (!startPos || !currentPos) return {};

    const x = Math.min(startPos.x, currentPos.x);
    const y = Math.min(startPos.y, currentPos.y);
    const width = Math.abs(currentPos.x - startPos.x);
    const height = Math.abs(currentPos.y - startPos.y);

    return { x, y, width, height };
  };

  return (
    <>
      {/* Drawing overlay */}
      {isDrawingMode && (
        <div
          className="absolute inset-0 z-10 cursor-crosshair"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Preview rectangle while drawing */}
          {isDragging && startPos && currentPos && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute border-2 border-primary border-dashed bg-primary/10 rounded-lg"
              style={{
                left: getPreviewStyle().x,
                top: getPreviewStyle().y,
                width: getPreviewStyle().width,
                height: getPreviewStyle().height,
              }}
            />
          )}
        </div>
      )}
    </>
  );
}
