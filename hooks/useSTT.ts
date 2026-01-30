import { useEffect, useRef } from 'react';
import { useMeetingStore } from '../stores/meetingStore';

// Web Speech API를 사용한 실제 STT (브라우저 지원 필요)
export function useWebSpeechSTT() {
  const { addTranscript, speakers, isRecording, meetingPhase, sttMode } = useMeetingStore();
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // external 또는 streaming 또는 deepgram 모드일 때는 Web Speech API 비활성화
    if (sttMode === 'external' || sttMode === 'streaming' || sttMode === 'deepgram') {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      return;
    }

    // Check if browser supports Web Speech API
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

    if (!SpeechRecognition) {
      console.warn('Web Speech API is not supported in this browser');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'ko-KR'; // 한국어 설정

    recognition.onresult = (event: any) => {
      const last = event.results.length - 1;
      const text = event.results[last][0].transcript;

      // 현재 활성화된 화자 또는 랜덤 화자에게 할당
      const activeSpeaker = speakers.find(s => s.isActive);
      const targetSpeaker = activeSpeaker || speakers[0];

      if (targetSpeaker) {
        addTranscript({
          speakerId: targetSpeaker.id,
          text: text.trim(),
        });
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [speakers, addTranscript, sttMode]);

  useEffect(() => {
    // external 또는 streaming 모드일 때는 Web Speech API 비활성화
    if (sttMode === 'external' || sttMode === 'streaming') {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      return;
    }

    if (isRecording && meetingPhase === 'active' && recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (error) {
        console.error('Failed to start speech recognition:', error);
      }
    } else if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (error) {
        // Already stopped
      }
    }
  }, [isRecording, meetingPhase, sttMode]);
}

// STT utilities - 실제 환경에서는 Web Speech API나 외부 STT API를 사용
export function useSTTSimulation() {
  const { addTranscript, speakers, isRecording, meetingPhase, user } = useMeetingStore();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const mockSentences = [
    '안녕하세요, 오늘 회의를 시작하겠습니다.',
    '네, 좋습니다. 오늘 안건은 무엇인가요?',
    '첫 번째로 프로젝트 진행 상황을 공유하겠습니다.',
    '현재 프론트엔드 개발은 80% 정도 완료되었습니다.',
    '백엔드 API 통합은 어떻게 진행되고 있나요?',
    '백엔드는 다 주까지 완료될 예정입니다.',
    '테스트 일정은 언제로 잡을까요?',
    '다음 주 금요일에 QA 테스트를 시작하면 좋겠습니다.',
    '그럼 배포 일정은 다다음 주로 예정하면 되겠네요.',
    '네, 동의합니다. 추가 논의할 사항이 있나요?',
  ];

  useEffect(() => {
    if (isRecording && speakers.length > 0 && meetingPhase === 'active') {
      let sentenceIndex = 0;

      intervalRef.current = setInterval(() => {
        // 30% chance to simulate an unknown speaker (unsaved 3rd party)
        const isUnknown = Math.random() < 0.3;

        // 20% chance to mention the user's name if logged in
        const shouldMentionUser = user && Math.random() < 0.2;

        let speakerId;
        let sentence = mockSentences[sentenceIndex % mockSentences.length];

        if (isUnknown) {
          speakerId = 'unknown-speaker';
        } else {
          const randomSpeaker = speakers[Math.floor(Math.random() * speakers.length)];
          speakerId = randomSpeaker.id;
        }

        if (shouldMentionUser && user) {
          sentence = `${user.name}님, ` + sentence;
        }

        addTranscript({
          speakerId: speakerId,
          text: sentence,
        });

        sentenceIndex++;
      }, 3000); // 3초마다 새로운 발언 추가
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRecording, speakers.length, addTranscript, meetingPhase, user]);
}

/**
 * ReturnZero (Vito.ai) STT API 연동
 * 일반 STT API를 사용하여 음성 파일을 텍스트로 변환
 */
export function useReturnZeroSTT() {
  const {
    addTranscript,
    speakers,
    isRecording,
    meetingPhase,
    sttMode,
    returnZeroClientId,
    returnZeroClientSecret,
    returnZeroApiBaseUrl,
  } = useMeetingStore();

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const tokenRef = useRef<string | null>(null);
  const tokenExpireRef = useRef<number>(0);
  const pollingIntervalsRef = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());

  // JWT 토큰 발급
  const getToken = async (): Promise<string> => {
    // 토큰이 있고 만료 시간이 30분 이상 남았으면 재사용
    if (tokenRef.current && tokenExpireRef.current > Date.now() + 1800000) {
      return tokenRef.current;
    }

    try {
      const formData = new FormData();
      formData.append('client_id', returnZeroClientId);
      formData.append('client_secret', returnZeroClientSecret);

      // 프록시를 통해 API 호출 (CORS 우회)
      const proxyUrl = '/api/vito/v1/authenticate';
      const response = await fetch(proxyUrl, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Authentication failed: ${response.status}`);
      }

      const data = await response.json();
      tokenRef.current = data.access_token;
      tokenExpireRef.current = data.expire_at * 1000; // 밀리초로 변환

      return tokenRef.current;
    } catch (error) {
      console.error('ReturnZero authentication error:', error);
      throw error;
    }
  };

  // 전사 요청
  const transcribeFile = async (audioBlob: Blob): Promise<string | null> => {
    try {
      const token = await getToken();

      const formData = new FormData();
      formData.append('file', audioBlob, 'audio.wav');

      const config = {
        model_name: 'sommers',
        language: 'ko',
        use_diarization: true, // 항상 화자 분리 활성화
        diarization: {
          spk_count: Math.max(speakers.length, 2), // 최소 2명으로 설정하여 분리 유도
        },
        use_itn: true,
        use_disfluency_filter: true,
        use_profanity_filter: false,
        use_paragraph_splitter: true,
        paragraph_splitter: {
          max: 50,
        },
        domain: 'GENERAL',
      };

      formData.append('config', JSON.stringify(config));

      // 프록시를 통해 API 호출 (CORS 우회)
      const proxyUrl = '/api/vito/v1/transcribe';
      const response = await fetch(proxyUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Transcription request failed: ${response.status} - ${errorData.msg || 'Unknown error'}`);
      }

      const data = await response.json();
      return data.id;
    } catch (error) {
      console.error('ReturnZero transcription error:', error);
      return null;
    }
  };

  // 전사 결과 조회 (Polling)
  const pollTranscriptionResult = async (transcribeId: string) => {
    // Polling 시작 전 즉시 1회 실행을 위해 로직 분리 가능하나, Interval 1초로 충분
    const pollInterval = setInterval(async () => {
      try {
        const token = await getToken();

        // 프록시를 통해 API 호출 (CORS 우회)
        const proxyUrl = `/api/vito/v1/transcribe/${transcribeId}`;
        const response = await fetch(proxyUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Failed to get transcription result: ${response.status}`);
        }

        const data = await response.json();

        if (data.status === 'completed') {
          clearInterval(pollInterval);
          pollingIntervalsRef.current.delete(transcribeId);

          // 결과 처리
          if (data.results?.utterances) {
            data.results.utterances.forEach((utterance: any) => {
              const text = utterance.msg?.trim();
              if (!text) return;

              // 화자 분리 사용 시
              if (utterance.spk !== undefined) {
                const speakerIndex = utterance.spk;
                let targetSpeaker = speakers[speakerIndex];

                // 해당 인덱스의 화자가 없으면 자동 생성
                if (!targetSpeaker) {
                  // Zustand 스토어 액션 직접 호출 필요 (훅 내부에서는 상태가 최신이 아닐 수 있음)
                  // 여기서는 useMeetingStore()에서 가져온 addSpeaker를 사용하지만, 
                  // speakers 배열이 갱신되지 않았을 수 있으므로 체크

                  const currentSpeakers = useMeetingStore.getState().speakers;
                  targetSpeaker = currentSpeakers[speakerIndex]; // 다시 확인

                  if (!targetSpeaker) {
                    const newSpeakerName = `참석자 ${speakerIndex + 1}`;
                    useMeetingStore.getState().addSpeaker({
                      name: newSpeakerName,
                      position: { x: Math.random() * 400, y: Math.random() * 400 },
                      seatIndex: null,
                      isActive: false
                    });
                    // 방금 추가한 화자 다시 가져오기
                    const updatedSpeakers = useMeetingStore.getState().speakers;
                    targetSpeaker = updatedSpeakers[updatedSpeakers.length - 1];
                  }
                }

                if (targetSpeaker) {
                  addTranscript({
                    speakerId: targetSpeaker.id,
                    text: text,
                  });
                }
              } else {
                // 화자 분리 미사용 시 - 활성 화자 또는 첫 번째 화자
                const activeSpeaker = speakers.find(s => s.isActive);
                const targetSpeaker = activeSpeaker || speakers[0];

                if (targetSpeaker) {
                  addTranscript({
                    speakerId: targetSpeaker.id,
                    text: text,
                  });
                }
              }
            });
          }
        } else if (data.status === 'failed') {
          clearInterval(pollInterval);
          pollingIntervalsRef.current.delete(transcribeId);
          console.error('Transcription failed:', data.error);
        }
        // status가 'transcribing'이면 계속 Polling
      } catch (error) {
        console.error('Error polling transcription result:', error);
        clearInterval(pollInterval);
        pollingIntervalsRef.current.delete(transcribeId);
      }
    }, 1000); // 1초마다 Polling (속도 개선)

    pollingIntervalsRef.current.set(transcribeId, pollInterval);
  };

  useEffect(() => {
    // external 모드가 아니면 실행하지 않음
    if (sttMode !== 'external') {
      return;
    }

    if (!returnZeroClientId || !returnZeroClientSecret) {
      console.warn('ReturnZero credentials are not provided. Set client_id and client_secret in settings.');
      return;
    }

    // WebRTC를 사용하여 오디오 캡처
    if (isRecording && meetingPhase === 'active') {
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
          const mediaRecorder = new MediaRecorder(stream, {
            mimeType: 'audio/webm;codecs=opus',
          });
          mediaRecorderRef.current = mediaRecorder;
          audioChunksRef.current = [];

          mediaRecorder.ondataavailable = (event) => {
            if (event.data.size > 0) {
              audioChunksRef.current.push(event.data);
            }
          };

          const sendToReturnZero = async () => {
            if (audioChunksRef.current.length === 0) return;

            const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
            audioChunksRef.current = []; // 청크 초기화

            try {
              const transcribeId = await transcribeFile(audioBlob);
              if (transcribeId) {
                await pollTranscriptionResult(transcribeId);
              }
            } catch (error) {
              console.error('Failed to send audio to ReturnZero:', error);
            }
          };

          mediaRecorder.onstop = async () => {
            await sendToReturnZero();
          };

          // 5초마다 오디오 청크 전송
          mediaRecorder.start();
          intervalRef.current = setInterval(() => {
            if (mediaRecorder.state === 'recording') {
              mediaRecorder.stop();
              // 새로운 녹음 시작
              setTimeout(() => {
                if (mediaRecorder.state === 'inactive' && isRecording && meetingPhase === 'active') {
                  audioChunksRef.current = [];
                  mediaRecorder.start();
                }
              }, 100);
            }
          }, 5000);

          return () => {
            if (intervalRef.current) {
              clearInterval(intervalRef.current);
              intervalRef.current = null;
            }
            if (mediaRecorder.state !== 'inactive') {
              mediaRecorder.stop();
            }
            stream.getTracks().forEach(track => track.stop());
          };
        })
        .catch((error) => {
          console.error('Failed to access microphone:', error);
        });
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      // 모든 Polling 인터벌 정리
      pollingIntervalsRef.current.forEach(interval => clearInterval(interval));
      pollingIntervalsRef.current.clear();
    }
  }, [isRecording, meetingPhase, sttMode, returnZeroClientId, returnZeroClientSecret, returnZeroApiBaseUrl, speakers, addTranscript]);
}