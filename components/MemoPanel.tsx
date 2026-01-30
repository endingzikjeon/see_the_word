import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Trash2, Edit2, Save, X } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Textarea } from './ui/textarea';
import { ScrollArea } from './ui/scroll-area';
import { useMeetingStore } from '../stores/meetingStore';

export function MemoPanel() {
  const { memos, addMemo, updateMemo, removeMemo } = useMeetingStore();
  const [isAdding, setIsAdding] = useState(false);
  const [newMemoContent, setNewMemoContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');

  const handleAddMemo = () => {
    if (newMemoContent.trim()) {
      addMemo(newMemoContent.trim());
      setNewMemoContent('');
      setIsAdding(false);
    }
  };

  const handleStartEdit = (id: string, content: string) => {
    setEditingId(id);
    setEditContent(content);
  };

  const handleSaveEdit = () => {
    if (editingId && editContent.trim()) {
      updateMemo(editingId, editContent.trim());
      setEditingId(null);
      setEditContent('');
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditContent('');
  };

  return (
    <Card className="flex flex-col h-full p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3>메모</h3>
          <p className="text-sm text-muted-foreground">
            {memos.length}개의 메모
          </p>
        </div>

        {!isAdding && (
          <Button size="sm" onClick={() => setIsAdding(true)}>
            <Plus className="w-4 h-4 mr-2" />
            추가
          </Button>
        )}
      </div>

      <ScrollArea className="flex-1">
        <div className="space-y-3 pr-4">
          {/* Add new memo form */}
          <AnimatePresence>
            {isAdding && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="overflow-hidden"
              >
                <Card className="p-3 border-primary">
                  <Textarea
                    placeholder="새 메모를 입력하세요..."
                    value={newMemoContent}
                    onChange={(e) => setNewMemoContent(e.target.value)}
                    className="min-h-[80px] mb-2"
                    autoFocus
                  />
                  <div className="flex gap-2 justify-end">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setIsAdding(false);
                        setNewMemoContent('');
                      }}
                    >
                      <X className="w-4 h-4 mr-1" />
                      취소
                    </Button>
                    <Button size="sm" onClick={handleAddMemo}>
                      <Save className="w-4 h-4 mr-1" />
                      저장
                    </Button>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Memo list */}
          <AnimatePresence>
            {memos.map((memo) => (
              <motion.div
                key={memo.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                layout
              >
                <Card className="p-3 hover:border-primary/50 transition-colors">
                  {editingId === memo.id ? (
                    <>
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="min-h-[80px] mb-2"
                        autoFocus
                      />
                      <div className="flex gap-2 justify-end">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCancelEdit}
                        >
                          <X className="w-4 h-4 mr-1" />
                          취소
                        </Button>
                        <Button size="sm" onClick={handleSaveEdit}>
                          <Save className="w-4 h-4 mr-1" />
                          저장
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-sm whitespace-pre-wrap mb-2">
                        {memo.content}
                      </p>
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>
                          {memo.timestamp.toLocaleTimeString('ko-KR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0"
                            onClick={() => handleStartEdit(memo.id, memo.content)}
                          >
                            <Edit2 className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 w-7 p-0 hover:text-destructive"
                            onClick={() => removeMemo(memo.id)}
                          >
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>

          {memos.length === 0 && !isAdding && (
            <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
              <Plus className="w-12 h-12 mb-3 opacity-50" />
              <p className="text-sm">메모를 추가하세요</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </Card>
  );
}
