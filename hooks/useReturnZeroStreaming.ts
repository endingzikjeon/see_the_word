import { useEffect, useRef, useState } from 'react';
import { useMeetingStore } from '../stores/meetingStore';
import { toast } from 'sonner';

/**
 * ReturnZero Streaming STT Hook
 * WebSocket을 통해 실시간으로 오디오를 전송하고 전사 결과를 수신합니다.
 */
export function useReturnZeroStreaming() {
    const {
        addTranscript,
        speakers,
        isRecording,
        meetingPhase,
        sttMode,
        returnZeroClientId,
        returnZeroClientSecret,
        returnZeroStreamingEndpoint,
        user
    } = useMeetingStore();

    const websocketRef = useRef<WebSocket | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');

    // 토큰 발급 (기존 hook에서 재사용하거나 로직 복사 필요 - 여기서는 단순화하여 내부 구현)
    const getToken = async (): Promise<string> => {
        try {
            const formData = new FormData();
            formData.append('client_id', returnZeroClientId);
            formData.append('client_secret', returnZeroClientSecret);

            const proxyUrl = '/api/vito/v1/authenticate';
            const response = await fetch(proxyUrl, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) throw new Error('Auth failed');
            const data = await response.json();
            return data.access_token;
        } catch (error) {
            console.error('Token fetch error:', error);
            throw error;
        }
    };

    useEffect(() => {
        // Debugging logs
        console.log(`Streaming Hook Check: Mode=${sttMode}, Recording=${isRecording}, Phase=${meetingPhase}`);

        if (sttMode !== 'streaming' || !isRecording) {
            console.log('Streaming condition not met. Skipping.');
            // Clean up
            if (websocketRef.current) {
                console.log('Closing WebSocket');
                websocketRef.current.close();
                websocketRef.current = null;
            }
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                console.log('Stopping MediaRecorder');
                mediaRecorderRef.current.stop();
                mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
                mediaRecorderRef.current = null;
            }
            setConnectionStatus('disconnected');
            return;
        }

        const startStreaming = async () => {
            console.log('Starting Streaming Process...');
            try {
                setConnectionStatus('connecting');
                console.log('Fetching Token...');
                const token = await getToken();
                console.log('Token fetched successfully');

                // WebSocket URL 생성 (인증 토큰 포함)
                const wsUrl = `${returnZeroStreamingEndpoint}?jwt=${token}`;
                console.log('Connecting to WebSocket:', wsUrl);
                const ws = new WebSocket(wsUrl);

                ws.onopen = () => {
                    console.log('ReturnZero Streaming Connected');
                    setConnectionStatus('connected');

                    // 오디오 캡처 시작
                    console.log('Requesting Microphone Access...');
                    navigator.mediaDevices.getUserMedia({ audio: true }).then(stream => {
                        console.log('Microphone Permission Granted');
                        // 오디오 설정을 ReturnZero 권장사양(16kHz, Mono 등)에 맞추는 것이 좋음
                        const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
                        mediaRecorderRef.current = mediaRecorder;

                        mediaRecorder.ondataavailable = (event) => {
                            if (event.data.size > 0 && ws.readyState === WebSocket.OPEN) {
                                ws.send(event.data);
                            }
                        };

                        // 100ms ~ 500ms 단위로 청크 전송 (실시간성 확보)
                        mediaRecorder.start(200);
                        console.log('MediaRecorder Started');

                        // 초기 설정 메시지 전송 (필요한 경우)
                        const config = {
                            config: {
                                sampleRate: 48000,
                                encoding: "OPUS",
                                useItn: true,
                                useDiarization: true,
                                diarization: { spkCount: Math.max(speakers.length, 2) },
                                useDisfluencyFilter: true
                            }
                        };
                        ws.send(JSON.stringify(config));
                        console.log('UseConfig sent');
                    }).catch(err => {
                        console.error('Microphone Error:', err);
                        toast.error('마이크 접근에 실패했습니다.');
                        setConnectionStatus('disconnected');
                    });
                };

                ws.onmessage = (event) => {
                    try {
                        const data = JSON.parse(event.data);
                        console.log('WS Message:', data);

                        // 응답 포맷은 API 스펙에 따라 달라짐 (가정: { type: 'result', content: '...', final: boolean })
                        if (data.results && data.results.length > 0) {
                            data.results.forEach((result: any) => {
                                if (result.isFinal) { // 확정된 문장만 표시 (또는 interim도 표시 가능)
                                    const text = result.alternatives[0].transcript;
                                    console.log('Transcript received:', text);
                                    // 화자 식별 로직 (Diarization 결과가 포함된다면)
                                    // Streaming API는 보통 화자 분리가 더 어렵거나 나중에 옴.
                                    // 임시로 활성 화자 할당
                                    const activeSpeaker = speakers.find(s => s.isActive) || speakers[0];
                                    if (activeSpeaker && text.trim()) {
                                        addTranscript({
                                            speakerId: activeSpeaker.id,
                                            text: text
                                        });
                                    }
                                }
                            });
                        }
                    } catch (e) {
                        console.error('WebSocket message parse error:', e);
                    }
                };

                ws.onerror = (error) => {
                    console.error('WebSocket Error:', error);
                    setConnectionStatus('disconnected');
                };

                ws.onclose = () => {
                    console.log('WebSocket Closed');
                    setConnectionStatus('disconnected');
                };

                websocketRef.current = ws;

            } catch (error) {
                console.error('Streaming setup failed:', error);
                setConnectionStatus('disconnected');
                toast.error('Streaming 연결 실패: 설정이나 네트워크를 확인해주세요.');
            }
        };

        startStreaming();

        return () => {
            if (websocketRef.current) websocketRef.current.close();
            if (mediaRecorderRef.current) {
                if (mediaRecorderRef.current.state !== 'inactive') mediaRecorderRef.current.stop();
                mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
            }
        };
    }, [sttMode, isRecording, meetingPhase, returnZeroClientId, returnZeroClientSecret]);

    return { connectionStatus };
}
