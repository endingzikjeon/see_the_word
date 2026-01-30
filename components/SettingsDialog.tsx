import { useState } from 'react';
import { Settings, Info } from 'lucide-react';
import { Button } from './ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './ui/dialog';
import { Label } from './ui/label';
import { Input } from './ui/input';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { Alert, AlertDescription } from './ui/alert';
import { Card } from './ui/card';
import { useMeetingStore, STTMode } from '../stores/meetingStore';
import { toast } from 'sonner';

export function SettingsDialog() {
  const {
    sttMode,
    setSTTMode,
    returnZeroClientId,
    returnZeroClientSecret,
    returnZeroApiBaseUrl,
    returnZeroStreamingEndpoint,
    setReturnZeroConfig,
    deepgramApiKey,
    setDeepgramConfig,
  } = useMeetingStore();
  const [selectedMode, setSelectedMode] = useState<STTMode>(sttMode);
  const [isOpen, setIsOpen] = useState(false);
  const [clientId, setClientId] = useState(returnZeroClientId || import.meta.env.VITE_RETURNZERO_CLIENT_ID || '');
  const [clientSecret, setClientSecret] = useState(returnZeroClientSecret || import.meta.env.VITE_RETURNZERO_CLIENT_SECRET || '');
  const [apiBaseUrl, setApiBaseUrl] = useState(returnZeroApiBaseUrl || import.meta.env.VITE_RETURNZERO_API_BASE_URL || 'https://openapi.vito.ai');
  const [streamingEndpoint, setStreamingEndpoint] = useState(returnZeroStreamingEndpoint || import.meta.env.VITE_RETURNZERO_STREAMING_ENDPOINT || 'wss://openapi.vito.ai/v1/stream');
  const [apiKey, setApiKey] = useState(deepgramApiKey || import.meta.env.VITE_DEEPGRAM_API_KEY || '');

  const handleSave = () => {
    setSTTMode(selectedMode);

    // ReturnZero 설정 저장
    // ReturnZero 설정 저장
    if (selectedMode === 'external' || selectedMode === 'streaming') {
      setReturnZeroConfig({
        clientId: clientId.trim(),
        clientSecret: clientSecret.trim(),
        apiBaseUrl: apiBaseUrl.trim() || 'https://openapi.vito.ai',
        streamingEndpoint: streamingEndpoint.trim() || 'wss://openapi.vito.ai/v1/stream',
      });
    }

    if (selectedMode === 'deepgram') {
      setDeepgramConfig(apiKey.trim());
    }

    toast.success(`STT 모드가 ${getModeLabel(selectedMode)}로 변경되었습니다`);
    setIsOpen(false);
  };

  const getModeLabel = (mode: STTMode) => {
    switch (mode) {
      case 'webspeech':
        return 'Web Speech API';
      case 'external':
        return '외부 STT API (파일 전송)';
      case 'streaming':
        return 'Streaming API (실시간 베타)';
      case 'deepgram':
        return 'Deepgram (초고속/화자분리)';
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings className="w-4 h-4 mr-2" />
          설정
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>STT 설정</DialogTitle>
          <DialogDescription>
            음성 인식 방식을 선택하세요 (현재: {getModeLabel(sttMode)})
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          <RadioGroup value={selectedMode} onValueChange={(value) => setSelectedMode(value as STTMode)}>
            {/* Web Speech API */}
            <Card className="p-4 cursor-pointer hover:border-primary transition-colors">
              <div className="flex items-start gap-3">
                <RadioGroupItem value="webspeech" id="webspeech" className="mt-1" />
                <div className="flex-1">
                  <Label htmlFor="webspeech" className="cursor-pointer">
                    <div className="font-medium mb-1">
                      Web Speech API
                      {sttMode === 'webspeech' && <span className="ml-2 text-xs text-primary">(현재 사용 중)</span>}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      브라우저 내장 음성 인식 API를 사용합니다. Chrome/Edge 브라우저에서 지원됩니다.
                    </p>
                    <div className="text-xs text-muted-foreground">
                      ✅ 무료 · ✅ 설정 간단 · ⚠️ 정확도 낮음 · ⚠️ 화자 분리 미지원
                    </div>
                  </Label>

                  {selectedMode === 'webspeech' && (
                    <Alert className="mt-3">
                      <Info className="w-4 h-4" />
                      <AlertDescription className="text-xs">
                        <strong>주의사항:</strong> 마이크 권한을 허용해야 하며, HTTPS 환경에서만 동작합니다.
                        Chrome 또는 Edge 브라우저를 사용하세요.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </div>
            </Card>

            {/* External API */}
            <Card className="p-4 cursor-pointer hover:border-primary transition-colors">
              <div className="flex items-start gap-3">
                <RadioGroupItem value="external" id="external" className="mt-1" />
                <div className="flex-1">
                  <Label htmlFor="external" className="cursor-pointer">
                    <div className="font-medium mb-1">
                      외부 STT API
                      {sttMode === 'external' && <span className="ml-2 text-xs text-primary">(현재 사용 중)</span>}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      ReturnZero (Vito.ai) STT API를 사용합니다. 한국어 특화 고품질 음성 인식 서비스입니다.
                    </p>
                    <div className="text-xs text-muted-foreground">
                      ✅ 한국어 특화 · ✅ 고품질 · ✅ 화자 분리 지원 · ⚠️ API 키 필요
                    </div>
                  </Label>

                  {selectedMode === 'external' && (
                    <div className="mt-3 space-y-3">
                      <Alert>
                        <Info className="w-4 h-4" />
                        <AlertDescription className="text-xs space-y-2">
                          <div>
                            <strong>ReturnZero API 설정:</strong>
                          </div>
                          <ol className="list-decimal list-inside space-y-1 mt-2">
                            <li>ReturnZero (Vito.ai) 웹사이트에서 계정 생성</li>
                            <li>API 키 발급 (Client ID, Client Secret)</li>
                            <li>아래 필드에 입력 후 저장</li>
                          </ol>
                          <div className="mt-2 text-xs text-muted-foreground">
                            <strong>참고:</strong> <a href="https://www.vito.ai" target="_blank" rel="noopener noreferrer" className="text-primary underline">ReturnZero 공식 사이트</a>
                          </div>
                        </AlertDescription>
                      </Alert>

                      <div className="space-y-2">
                        <div>
                          <Label htmlFor="clientId" className="text-xs">Client ID</Label>
                          <Input
                            id="clientId"
                            type="text"
                            value={clientId}
                            onChange={(e) => setClientId(e.target.value)}
                            placeholder="ReturnZero Client ID"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="clientSecret" className="text-xs">Client Secret</Label>
                          <Input
                            id="clientSecret"
                            type="password"
                            value={clientSecret}
                            onChange={(e) => setClientSecret(e.target.value)}
                            placeholder="ReturnZero Client Secret"
                            className="mt-1"
                          />
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          <div>
                            <Label htmlFor="apiBaseUrl" className="text-xs">API Base URL (파일 전송용)</Label>
                            <Input
                              id="apiBaseUrl"
                              type="text"
                              value={apiBaseUrl}
                              onChange={(e) => setApiBaseUrl(e.target.value)}
                              placeholder="https://openapi.vito.ai"
                              className="mt-1"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Streaming API (Beta) */}
            <Card className="p-4 cursor-pointer hover:border-primary transition-colors">
              <div className="flex items-start gap-3">
                <RadioGroupItem value="streaming" id="streaming" className="mt-1" />
                <div className="flex-1">
                  <Label htmlFor="streaming" className="cursor-pointer">
                    <div className="font-medium mb-1">
                      ReturnZero Streaming API (Beta)
                      {sttMode === 'streaming' && <span className="ml-2 text-xs text-primary">(현재 사용 중)</span>}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      WebSocket을 사용하여 실시간으로 음성을 전송하고 분석 결과를 받습니다.
                    </p>
                    <div className="text-xs text-muted-foreground">
                      ✅ 초저지연(Real-time) · ✅ 한국어 특화 · ⚠️ 베타 기능
                    </div>
                  </Label>

                  {selectedMode === 'streaming' && (
                    <div className="mt-3 space-y-3">
                      <Alert>
                        <Info className="w-4 h-4" />
                        <AlertDescription className="text-xs">
                          <strong>Streaming 설정:</strong> 기존 Client ID/Secret을 그대로 사용합니다.
                        </AlertDescription>
                      </Alert>
                      <div className="space-y-2">
                        <div>
                          <Label htmlFor="streamingEndpoint" className="text-xs">WebSocket Endpoint</Label>
                          <Input
                            id="streamingEndpoint"
                            type="text"
                            value={streamingEndpoint}
                            onChange={(e) => setStreamingEndpoint(e.target.value)}
                            placeholder="wss://openapi.vito.ai/v1/stream"
                            className="mt-1"
                          />
                        </div>
                        {/* API Key inputs duplicated or shared? Shared for now */}
                        <div>
                          <Label htmlFor="clientIdStream" className="text-xs">Client ID</Label>
                          <Input
                            id="clientIdStream"
                            type="text"
                            value={clientId}
                            onChange={(e) => setClientId(e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label htmlFor="clientSecretStream" className="text-xs">Client Secret</Label>
                          <Input
                            id="clientSecretStream"
                            type="password"
                            value={clientSecret}
                            onChange={(e) => setClientSecret(e.target.value)}
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* Deepgram Streaming API */}
            <Card className="p-4 cursor-pointer hover:border-primary transition-colors">
              <div className="flex items-start gap-3">
                <RadioGroupItem value="deepgram" id="deepgram" className="mt-1" />
                <div className="flex-1">
                  <Label htmlFor="deepgram" className="cursor-pointer">
                    <div className="font-medium mb-1">
                      Deepgram Streaming API (추천)
                      {sttMode === 'deepgram' && <span className="ml-2 text-xs text-primary">(현재 사용 중)</span>}
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">
                      세계에서 가장 빠른 STT 엔진입니다. 한국어 및 화자 분리를 완벽하게 지원합니다.
                    </p>
                    <div className="text-xs text-muted-foreground">
                      ✅ 초고속(300ms) · ✅ 화자 분리(Nova-2) · ✅ 한국어 최적화
                    </div>
                  </Label>

                  {selectedMode === 'deepgram' && (
                    <div className="mt-3 space-y-3">
                      <div className="space-y-2">
                        <div>
                          <Label htmlFor="apiKey" className="text-xs">Deepgram API Key</Label>
                          <Input
                            id="apiKey"
                            type="password"
                            value={apiKey}
                            onChange={(e) => setApiKey(e.target.value)}
                            placeholder="Deepgram API Key 입력"
                            className="mt-1"
                          />
                          <p className="text-xs text-muted-foreground mt-1">
                            * .env 파일에 VITE_DEEPGRAM_API_KEY가 있으면 자동 로드됩니다.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          </RadioGroup>

          <Alert>
            <Info className="w-4 h-4" />
            <AlertDescription className="text-sm">
              <strong>화자 분리 안내:</strong> 현재 시스템은 화자별 색상 구분과 시각화를 지원합니다.
              실제 화자 분리(Speaker Diarization)를 위해서는 AssemblyAI와 같은 전문 STT 서비스를 사용하시거나,
              수동으로 화자를 지정해야 합니다.
            </AlertDescription>
          </Alert>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsOpen(false)}>
              취소
            </Button>
            <Button onClick={handleSave}>
              저장
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}