import { useEffect, useRef, useState } from 'react';
import { useMeetingStore } from '../stores/meetingStore';
import { toast } from 'sonner';

/**
 * Deepgram Streaming STT Hook
 * Real-time Speech-to-Text using Deepgram WebSocket API
 */
export function useDeepgramStreaming() {
    const {
        addTranscript,
        speakers,
        isRecording,
        meetingPhase,
        sttMode,
        deepgramApiKey,
    } = useMeetingStore();

    // 이전 화자 추적 (연속성 향상)
    const previousSpeakerRef = useRef<number | null>(null);

    const socketRef = useRef<WebSocket | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const [connectionStatus, setConnectionStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');

    useEffect(() => {
        if (sttMode !== 'deepgram' || !isRecording) {
            // Cleanup
            if (socketRef.current) {
                socketRef.current.close();
                socketRef.current = null;
            }
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
                mediaRecorderRef.current.stop();
                mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
                mediaRecorderRef.current = null;
            }
            if (connectionStatus !== 'disconnected') {
                setConnectionStatus('disconnected');
            }
            return;
        }

        const startDeepgram = async () => {
            try {
                setConnectionStatus('connecting');
                console.log('Starting Deepgram Streaming...');

                // Ensure API Key exists
                const apiKey = deepgramApiKey || import.meta.env.VITE_DEEPGRAM_API_KEY;
                if (!apiKey) {
                    toast.error('Deepgram API Key가 없습니다. 설정에서 키를 입력해주세요.');
                    setConnectionStatus('disconnected');
                    return;
                }

                // 1. Get Microphone Access with enhanced audio settings
                const stream = await navigator.mediaDevices.getUserMedia({
                    audio: {
                        echoCancellation: true,
                        noiseSuppression: true,
                        autoGainControl: true,
                        sampleRate: 16000  // 16kHz - Deepgram 최적 샘플레이트
                    }
                });

                // 2. Open WebSocket to Deepgram
                // Nova-2 model with enhanced diarization parameters
                const params = new URLSearchParams({
                    // 모델 및 언어
                    'model': 'nova-2',                  // 최신 Nova-2 모델 (2024)
                    'language': 'ko',                   // 한국어
                    'detect_language': 'false',         // 언어 감지 비활성화 (한국어 고정)

                    // 화자분리 (Diarization)
                    'diarize': 'true',                  // 화자분리 활성화
                    'diarize_version': 'latest',        // 최신 화자분리 알고리즘
                    'multichannel': 'false',            // 단일 채널 (회의실 환경)
                    'channels': '1',                    // 1채널 모노 오디오

                    // 포맷팅 및 텍스트 처리
                    'smart_format': 'true',             // 스마트 포맷팅
                    'punctuate': 'true',                // 구두점 자동 추가
                    'paragraphs': 'true',               // 단락 구분
                    'utterances': 'true',               // 발화 단위 분리 (화자전환 감지)
                    'numerals': 'true',                 // 숫자 포맷팅

                    // 필터링
                    'filler_words': 'false',            // 필러워드 제거
                    'profanity_filter': 'false',        // 비속어 필터 비활성화
                    'redact': 'false',                  // 개인정보 수정 비활성화

                    // 음성 활동 감지
                    'vad_events': 'true',               // Voice Activity Detection
                    'endpointing': '150',               // 발화 종료 감지 150ms (매우 빠른 응답)

                    // 실시간 결과
                    'interim_results': 'true',          // 임시 결과 활성화

                    // 한국어 최적화 키워드 (선택적)
                    'keywords': '안녕하세요:안녕하세요,감사합니다:감사합니다,회의:회의',  // 일반적인 한국어 단어 강조
                });
                const dgUrl = `wss://api.deepgram.com/v1/listen?${params.toString()}`;
                const socket = new WebSocket(dgUrl, ['token', apiKey]);

                socket.onopen = () => {
                    console.log('Deepgram WebSocket Connected');
                    setConnectionStatus('connected');

                    // 3. Start MediaRecorder with enhanced audio quality
                    const mediaRecorder = new MediaRecorder(stream, {
                        mimeType: 'audio/webm;codecs=opus',
                        audioBitsPerSecond: 256000  // 256kbps - 최고 품질 (화자 구분 향상)
                    });
                    mediaRecorderRef.current = mediaRecorder;

                    mediaRecorder.addEventListener('dataavailable', (event) => {
                        if (event.data.size > 0 && socket.readyState === 1) {
                            socket.send(event.data);
                        }
                    });

                    mediaRecorder.start(100); // Send chunk every 100ms (최대 속도)
                };

                socket.onmessage = (message) => {
                    try {
                        const data = JSON.parse(message.data);

                        // Handle Metadata? (Usually just initialization confirmation)
                        if (data.type === 'Metadata') {
                            console.log('Deepgram Metadata received');
                            return;
                        }

                        // Handle Transcription
                        if (data.channel && data.channel.alternatives && data.channel.alternatives[0]) {
                            const result = data.channel.alternatives[0];
                            const transcript = result.transcript;
                            const isFinal = data.is_final;

                            if (transcript && transcript.trim().length > 0 && isFinal) {
                                // 최소 발화 길이 필터링 (노이즈 제거 강화)
                                const minUtteranceLength = 3; // 최소 3글자 이상 (강화)
                                if (transcript.trim().length < minUtteranceLength) {
                                    console.log(`⏭️  Skipped short utterance: "${transcript}"`);
                                    return;
                                }

                                console.log(`✅ Transcript: "${transcript}"`);

                                // 1. 고급 화자 식별 (Confidence + Time-weighted + Continuity)
                                let deepgramSpeakerId = 0;
                                let speakerConfidence = 0.0;

                                if (result.words && result.words.length > 0) {
                                    // 시간 가중치 + 신뢰도 계산
                                    const speakerWeights: Record<number, number> = {};
                                    const speakerWordCounts: Record<number, number> = {};

                                    result.words.forEach((word: any, index: number) => {
                                        if (word.speaker !== undefined) {
                                            // 끝절 단어일수록 높은 가중치
                                            const timeWeight = (index + 1) / result.words.length;
                                            const weight = 1 + timeWeight;

                                            speakerWeights[word.speaker] = (speakerWeights[word.speaker] || 0) + weight;
                                            speakerWordCounts[word.speaker] = (speakerWordCounts[word.speaker] || 0) + 1;
                                        }
                                    });

                                    // 가장 높은 가중치를 가진 화자 선택
                                    let maxWeight = 0;
                                    let totalWeight = 0;
                                    Object.values(speakerWeights).forEach(w => totalWeight += w);

                                    Object.entries(speakerWeights).forEach(([spkId, weight]) => {
                                        if (weight > maxWeight) {
                                            maxWeight = weight;
                                            deepgramSpeakerId = parseInt(spkId);
                                        }
                                    });

                                    // 신뢰도 계산: (최대 가중치 / 전체 가중치) * 100
                                    speakerConfidence = totalWeight > 0 ? (maxWeight / totalWeight) * 100 : 0;

                                    // 가중치 분산 계산 (화자 전환 불확실성 측정)
                                    const weights = Object.values(speakerWeights);
                                    const avgWeight = totalWeight / weights.length;
                                    const variance = weights.reduce((sum, w) => sum + Math.pow(w - avgWeight, 2), 0) / weights.length;
                                    const standardDev = Math.sqrt(variance);

                                    // 동적 임계값: 분산이 크면 임계값을 높임 (확실할 때만 화자 전환)
                                    // 범위: 0.2 ~ 0.4 (매우 민감 - 화자 전환 적극 감지)
                                    const dynamicThreshold = 0.15 + (standardDev / maxWeight) * 0.15;

                                    // 화자 연속성 체크 (새 화자 감지 포함)
                                    if (previousSpeakerRef.current !== null &&
                                        speakerWeights[previousSpeakerRef.current]) {

                                        const prevWeight = speakerWeights[previousSpeakerRef.current];
                                        const weightDiff = Math.abs(maxWeight - prevWeight) / maxWeight;

                                        // 여러 화자 감지 시 동적 임계값 조정
                                        const numSpeakers = Object.keys(speakerWeights).length;
                                        let threshold = 0.3; // 최대 민감도 

                                        if (numSpeakers > 1) {
                                            // 가중치가 비슷하면 새 화자로 전환 허용
                                            const allWeights = Object.values(speakerWeights) as number[];
                                            const minWeight = Math.min(...allWeights);
                                            const weightRange = (maxWeight - minWeight) / maxWeight;

                                            if (weightRange < 0.2) {
                                                threshold = 0.3;// 가중치가 비슷하다면 유지
                                                console.log(`👥 Multiple speakers detected (range: ${(weightRange * 100).toFixed(0)}%) - lowered threshold`);
                                            }
                                        }

                                        // 가중치 차이가 임계값 미만이면 이전 화자 유지
                                        if (weightDiff < threshold) {
                                            deepgramSpeakerId = previousSpeakerRef.current;
                                            speakerConfidence = Math.min(speakerConfidence + 12, 100);
                                            console.log(`🔄 Speaker continuity (diff: ${(weightDiff * 100).toFixed(0)}%, threshold: ${(threshold * 100).toFixed(0)}%)`);
                                        } else {
                                            console.log(`🔀 Speaker changed (diff: ${(weightDiff * 100).toFixed(0)}% > ${(threshold * 100).toFixed(0)}%)`);
                                        }
                                    }

                                    console.log(`🎤 Speaker ${deepgramSpeakerId} | Confidence: ${speakerConfidence.toFixed(1)}% | Weights:`, speakerWeights);
                                    console.log(`📊 All speakers detected in this utterance:`, Object.keys(speakerWeights).map(id => `Speaker ${id}`).join(', '));
                                }

                                // 신뢰도가 너무 낮으면 스킵 (35% 미만 - 매우 관대)
                                if (speakerConfidence < 35) {
                                    console.log(`⚠️  Low confidence (${speakerConfidence.toFixed(1)}%), using previous speaker or default`);
                                    if (previousSpeakerRef.current !== null) {
                                        deepgramSpeakerId = previousSpeakerRef.current;
                                    }
                                }

                                // 2. App Store의 화자 목록과 매핑
                                const state = useMeetingStore.getState();
                                const currentSpeakers = state.speakers;

                                // 새로운 화자 자동 추가 (최대 10명)
                                // Deepgram ID와 현재 리스트 사이에 gap이 있을 수 있으므로 모두 추가
                                while (deepgramSpeakerId >= currentSpeakers.length && currentSpeakers.length < 10) {
                                    const newSpeakerIndex = currentSpeakers.length;
                                    console.log(`➕ Adding new speaker (ID: ${newSpeakerIndex})`);

                                    state.addSpeaker({
                                        name: `참석자 ${newSpeakerIndex + 1}`,
                                        color: `hsl(${(newSpeakerIndex * 137) % 360}, 70%, 50%)`, // 색상 분산
                                        position: {
                                            x: 100 + (newSpeakerIndex * 100),
                                            y: 100
                                        },
                                        seatIndex: null,
                                        isActive: false
                                    });

                                    // 현재 speakers 갱신
                                    const updatedState = useMeetingStore.getState();
                                    currentSpeakers.length = updatedState.speakers.length;
                                }

                                // 화자 매핑
                                const updatedSpeakers = useMeetingStore.getState().speakers;
                                const targetSpeakerIndex = deepgramSpeakerId % Math.max(updatedSpeakers.length, 1);
                                const targetSpeaker = updatedSpeakers[targetSpeakerIndex] || updatedSpeakers[0];

                                console.log(`✅ ${targetSpeaker.name}: "${transcript}" (신뢰도: ${speakerConfidence.toFixed(0)}%)`);

                                if (targetSpeaker) {
                                    addTranscript({
                                        speakerId: targetSpeaker.id,
                                        text: transcript
                                    });

                                    previousSpeakerRef.current = deepgramSpeakerId;
                                }
                            }
                        }
                    } catch (err) {
                        console.error('Deepgram Message Parse Error', err);
                    }
                };

                socket.onclose = () => {
                    console.log('Deepgram WebSocket Closed');
                    setConnectionStatus('disconnected');
                };

                socket.onerror = (error) => {
                    console.error('Deepgram WebSocket Error', error);
                    setConnectionStatus('disconnected');
                };

                socketRef.current = socket;

            } catch (error) {
                console.error('Deepgram Setup Failed', error);
                setConnectionStatus('disconnected');
                toast.error('마이크 접근 또는 Deepgram 연결 실패');
            }
        };

        startDeepgram();

        return () => {
            if (socketRef.current) socketRef.current.close();
            if (mediaRecorderRef.current) {
                if (mediaRecorderRef.current.state !== 'inactive') mediaRecorderRef.current.stop();
                mediaRecorderRef.current.stream.getTracks().forEach(t => t.stop());
            }
        };

    }, [sttMode, isRecording, deepgramApiKey]);

    return { connectionStatus };
}
