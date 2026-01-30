import { useState } from 'react';
import { motion } from 'motion/react';
import { Plus, UserPlus, X, GripVertical, Star } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { ScrollArea } from './ui/scroll-area';
import { useMeetingStore } from '../stores/meetingStore';
import { DraggableSpeakerItem } from './DraggableSpeakerItem';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Checkbox } from './ui/checkbox';
import { cn } from './ui/utils';

const PRESET_COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b',
  '#8b5cf6', '#ec4899', '#06b6d4', '#f97316',
];

export function SpeakerManager() {
  const { 
    speakers, 
    addSpeaker, 
    removeSpeaker, 
    updateSpeakerName,
    favoriteContacts,
    addFavoriteContact,
    removeFavoriteContact,
    addSpeakerFromFavorite,
  } = useMeetingStore();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newSpeakerName, setNewSpeakerName] = useState('');
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);
  const [addToFavorites, setAddToFavorites] = useState(false);

  const handleAddSpeaker = () => {
    if (newSpeakerName.trim()) {
      // 기본 위치 (중앙)
      addSpeaker({
        name: newSpeakerName.trim(),
        color: selectedColor,
        position: { x: 200, y: 200 },
        seatIndex: null,
        isActive: false,
      });

      // 즐겨찾기에도 추가
      if (addToFavorites) {
        addFavoriteContact({
          name: newSpeakerName.trim(),
          color: selectedColor,
        });
      }

      setNewSpeakerName('');
      setSelectedColor(PRESET_COLORS[0]);
      setAddToFavorites(false);
      setIsDialogOpen(false);
    }
  };

  const handleToggleFavorite = (speakerId: string) => {
    const speaker = speakers.find(s => s.id === speakerId);
    if (!speaker || speaker.isCurrentUser) return;

    const isFavorited = favoriteContacts.some(f => f.name === speaker.name);
    
    if (isFavorited) {
      const favoriteToRemove = favoriteContacts.find(f => f.name === speaker.name);
      if (favoriteToRemove) {
        removeFavoriteContact(favoriteToRemove.id);
      }
    } else {
      addFavoriteContact({
        name: speaker.name,
        color: speaker.color,
      });
    }
  };

  const handleAddFromFavorite = (favoriteId: string) => {
    const favorite = favoriteContacts.find(f => f.id === favoriteId);
    if (!favorite) return;

    // 이미 참여 중인지 확인
    const alreadyAdded = speakers.some(s => s.name === favorite.name);
    if (alreadyAdded) return;

    addSpeakerFromFavorite(favoriteId);
  };

  return (
    <Card className="flex flex-col h-full p-4">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3>화자 관리</h3>
          <p className="text-sm text-muted-foreground">
            {speakers.length}명 참여 중
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm">
              <UserPlus className="w-4 h-4 mr-2" />
              추가
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>화자 추가</DialogTitle>
              <DialogDescription>
                회의에 참여하는 화자를 추가하세요
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="speaker-name">이름</Label>
                <Input
                  id="speaker-name"
                  placeholder="화자 이름을 입력하세요"
                  value={newSpeakerName}
                  onChange={(e) => setNewSpeakerName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleAddSpeaker();
                    }
                  }}
                />
              </div>

              <div className="space-y-2">
                <Label>색상 선택</Label>
                <div className="flex gap-2 flex-wrap">
                  {PRESET_COLORS.map((color) => (
                    <motion.button
                      key={color}
                      type="button"
                      style={{ "--swatch": color } as React.CSSProperties}
                      className={cn(
                        "size-10 rounded-full bg-[var(--swatch)] transition-opacity",
                        selectedColor === color
                          ? "opacity-100 ring-2 ring-[var(--swatch)] ring-offset-2"
                          : "opacity-60 hover:opacity-90",
                      )}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setSelectedColor(color)}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="add-to-favorites"
                  checked={addToFavorites}
                  onCheckedChange={(checked) => setAddToFavorites(checked as boolean)}
                />
                <Label htmlFor="add-to-favorites" className="cursor-pointer">
                  즐겨찾기에도 추가
                </Label>
              </div>

              <Button onClick={handleAddSpeaker} className="w-full">
                <Plus className="w-4 h-4 mr-2" />
                화자 추가
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {speakers.length > 0 && (
        <div className="mb-3 p-2 bg-muted/50 rounded text-xs text-muted-foreground">
          💡 드래그하여 회의 공간에 배치하세요
        </div>
      )}

      <Tabs defaultValue="active" className="flex-1 flex flex-col">
        <TabsList className="grid w-full grid-cols-2 mb-3">
          <TabsTrigger value="active">
            참여 중 ({speakers.length})
          </TabsTrigger>
          <TabsTrigger value="favorites">
            즐겨찾기 ({favoriteContacts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="flex-1 mt-0">
          <ScrollArea className="h-full">
            <div className="space-y-2 pr-4">
              {speakers.map((speaker) => (
                <DraggableSpeakerItem
                  key={speaker.id}
                  speaker={speaker}
                  onRemove={speaker.isCurrentUser ? undefined : () => removeSpeaker(speaker.id)}
                  onUpdateName={(newName) => updateSpeakerName(speaker.id, newName)}
                  onToggleFavorite={() => handleToggleFavorite(speaker.id)}
                  isFavorited={favoriteContacts.some(f => f.name === speaker.name)}
                />
              ))}

              {speakers.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <UserPlus className="w-12 h-12 mb-3 opacity-50" />
                  <p className="text-sm">화자를 추가하세요</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="favorites" className="flex-1 mt-0">
          <ScrollArea className="h-full">
            <div className="space-y-2 pr-4">
              {favoriteContacts.map((favorite) => {
                const isAlreadyAdded = speakers.some(s => s.name === favorite.name);
                
                return (
                  <motion.div
                    key={favorite.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    className="flex items-center gap-2 p-2 rounded-lg border bg-card"
                  >
                    <div
                      aria-hidden="true"
                      style={{ "--swatch": favorite.color } as React.CSSProperties}
                      className="w-3 h-3 rounded-full flex-shrink-0 bg-[var(--swatch)]"
                    />
                    <span className="flex-1 text-sm">{favorite.name}</span>
                    
                    {isAlreadyAdded ? (
                      <span className="text-xs text-muted-foreground">참여 중</span>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleAddFromFavorite(favorite.id)}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    )}
                    
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removeFavoriteContact(favorite.id)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </motion.div>
                );
              })}

              {favoriteContacts.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 text-muted-foreground">
                  <Star className="w-12 h-12 mb-3 opacity-50" />
                  <p className="text-sm text-center">즐겨찾기가 비어있습니다</p>
                  <p className="text-xs text-center mt-1">자주 함께하는 사람을 추가하세요</p>
                </div>
              )}
            </div>
          </ScrollArea>
        </TabsContent>
      </Tabs>
    </Card>
  );
}