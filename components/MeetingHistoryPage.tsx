import { useState } from 'react';
import { useMeetingStore, MeetingRecord } from '../stores/meetingStore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from './ui/card';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import { Calendar, Clock, Users, FileText, Trash2, ArrowLeft, Download, Plus, Sparkles } from 'lucide-react';
import { toast } from 'sonner';

export function MeetingHistoryPage() {
  const { history, selectedRecord, selectRecord, deleteRecord, resetAndStartMeeting } = useMeetingStore();

  if (selectedRecord) {
    return <MeetingDetail record={selectedRecord} onBack={() => selectRecord(null)} />;
  }

  return (
    <div className="flex flex-col h-full bg-background p-4 sm:p-6 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 sm:mb-8 shrink-0">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">회의 기록</h1>
          <p className="text-gray-500 mt-1">지난 회의 기록을 확인하고 관리하세요.</p>
        </div>
        <Button onClick={resetAndStartMeeting} className="bg-blue-600 hover:bg-blue-700 shadow-sm">
          <Plus className="w-5 h-5 mr-2" />
          새 회의 시작
        </Button>
      </div>

      <ScrollArea className="flex-1 -mx-4 px-4 sm:-mx-6 sm:px-6">
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-gray-400">
            <div className="bg-white p-6 rounded-full shadow-sm mb-4">
              <FileText className="w-12 h-12 text-gray-300" />
            </div>
            <p className="text-lg font-medium text-gray-600">저장된 회의 기록이 없습니다.</p>
            <p className="text-sm mb-6">새로운 회의를 시작하고 기록을 남겨보세요.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pb-10">
            {history.map((record) => (
              <MeetingRecordCard
                key={record.id}
                record={record}
                onClick={() => selectRecord(record)}
                onDelete={(e) => {
                  e.stopPropagation();
                  if (confirm('정말 이 회의 기록을 삭제하시겠습니까?')) deleteRecord(record.id);
                }}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}

function MeetingRecordCard({ record, onClick, onDelete }: {
  record: MeetingRecord;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
}) {
  const dateStr = new Date(record.date).toLocaleDateString('ko-KR', {
    year: 'numeric', month: 'long', day: 'numeric', weekday: 'short',
  });
  const timeStr = new Date(record.date).toLocaleTimeString('ko-KR', {
    hour: '2-digit', minute: '2-digit',
  });
  const durationStr = `${Math.floor(record.duration / 60)}분 ${record.duration % 60}초`;

  return (
    <Card className="cursor-pointer hover:shadow-lg transition-all duration-200 group border-gray-200 hover:border-blue-300" onClick={onClick}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="bg-blue-50 text-blue-700 px-2 py-1 rounded text-xs font-medium flex items-center">
            <Calendar className="w-3 h-3 mr-1" />
            {dateStr}
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={onDelete}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
        <CardTitle className="text-lg mt-2 line-clamp-1">{record.title}</CardTitle>
        <CardDescription className="flex items-center mt-1">
          <Clock className="w-3 h-3 mr-1" /> {timeStr} • {durationStr}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex items-center">
            <Users className="w-4 h-4 mr-2 text-gray-400" />
            <span>참석자 {record.speakers.length}명</span>
          </div>
          <div className="flex items-center">
            <FileText className="w-4 h-4 mr-2 text-gray-400" />
            <span>발언 {record.transcripts.length}개</span>
          </div>
        </div>
      </CardContent>
      <CardFooter className="pt-2 border-t bg-gray-50/50">
        <div className="w-full flex items-center justify-between text-xs text-gray-500">
          <span>{record.memos.length > 0 ? `메모 ${record.memos.length}개` : '메모 없음'}</span>
          <span className="text-blue-600 font-medium group-hover:underline">상세보기 →</span>
        </div>
      </CardFooter>
    </Card>
  );
}

function MeetingDetail({ record, onBack }: { record: MeetingRecord; onBack: () => void }) {
  const { generateSummary } = useMeetingStore();
  const [summary, setSummary] = useState<string | null>(record.summary ?? null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  const dateStr = new Date(record.date).toLocaleString('ko-KR', {
    dateStyle: 'full', timeStyle: 'short',
  });

  const handleGenerateSummary = async () => {
    setLoadingSummary(true);
    try {
      const result = await generateSummary(Number(record.id));
      setSummary(result);
      toast.success('AI 회의록이 생성되었습니다!');
    } catch {
      toast.error('회의록 생성에 실패했습니다.');
    } finally {
      setLoadingSummary(false);
    }
  };

  const handleDownload = () => {
    let content = `회의록: ${record.title}\n일시: ${dateStr}\n\n`;
    content += `참석자: ${record.speakers.map(s => s.name).join(', ')}\n\n`;
    if (summary) content += `\nAI 요약:\n${summary}\n\n`;
    content += `내용:\n`;
    record.transcripts.forEach(t => {
      const speaker = record.speakers.find(s => s.id === t.speakerId);
      content += `[${new Date(t.timestamp).toLocaleTimeString()}] ${speaker?.name || 'Unknown'}: ${t.text}\n`;
    });
    if (record.memos.length > 0) {
      content += `\n\n메모:\n`;
      record.memos.forEach(m => {
        content += `- ${m.content} (${new Date(m.timestamp).toLocaleTimeString()})\n`;
      });
    }
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${record.title}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <div className="border-b px-4 sm:px-6 py-4 flex items-center justify-between sticky top-0 bg-background z-10">
        <div className="flex items-center">
          <Button variant="ghost" size="icon" onClick={onBack} className="mr-4">
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div>
            <h2 className="text-xl font-bold">{record.title}</h2>
            <p className="text-sm text-gray-500">{dateStr}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleGenerateSummary}
            disabled={loadingSummary}
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {loadingSummary ? 'AI 생성 중...' : 'AI 회의록'}
          </Button>
          <Button variant="outline" onClick={handleDownload}>
            <Download className="w-4 h-4 mr-2" />
            다운로드
          </Button>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-hidden flex flex-col lg:flex-row">
        <div className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 lg:p-8 bg-muted/30">
          <div className="max-w-3xl mx-auto space-y-6">
            {/* AI 요약 */}
            {summary && (
              <div className="bg-white border border-blue-200 rounded-xl p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-3 text-blue-600 font-semibold">
                  <Sparkles className="w-4 h-4" />
                  AI 회의록 요약
                </div>
                <div className="text-sm text-gray-700 whitespace-pre-wrap">{summary}</div>
              </div>
            )}

            {record.transcripts.length === 0 ? (
              <div className="text-center text-gray-500 py-10">기록된 대화 내용이 없습니다.</div>
            ) : (
              record.transcripts.map((t) => {
                const speaker = record.speakers.find(s => s.id === t.speakerId);
                const style = { '--speaker-color': speaker?.color || '#ccc' } as React.CSSProperties;
                return (
                  <div key={t.id} className="flex gap-4">
                    <div
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white shrink-0 font-bold bg-[var(--speaker-color)]"
                      style={style}
                    >
                      {speaker?.name.substring(0, 1)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center mb-1">
                        <span className="font-semibold mr-2">{speaker?.name}</span>
                        <span className="text-xs text-gray-400">
                          {new Date(t.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <div className="bg-white p-3 rounded-lg border shadow-sm">{t.text}</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="w-full lg:w-80 lg:shrink-0 border-t lg:border-t-0 lg:border-l bg-background flex flex-col min-h-0">
          <div className="p-4 border-b">
            <h3 className="font-semibold mb-2 flex items-center">
              <Users className="w-4 h-4 mr-2" />
              참석자 ({record.speakers.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {record.speakers.map((s) => (
                <span
                  key={s.id}
                  className="px-2 py-1 rounded text-xs text-white"
                  style={{ backgroundColor: s.color }}
                >
                  {s.name}
                </span>
              ))}
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto p-4">
            <h3 className="font-semibold mb-3 flex items-center">
              <FileText className="w-4 h-4 mr-2" />
              메모 ({record.memos.length})
            </h3>
            <div className="space-y-3">
              {record.memos.map(memo => (
                <div key={memo.id} className="bg-yellow-50 border border-yellow-200 p-3 rounded text-sm">
                  <p className="whitespace-pre-wrap">{memo.content}</p>
                  <p className="text-xs text-gray-400 mt-2 text-right">
                    {new Date(memo.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              ))}
              {record.memos.length === 0 && (
                <p className="text-sm text-gray-400">작성된 메모가 없습니다.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}