# STT API 연동 가이드

청각장애인을 위한 화자 분리 시각화 회의 보조 애플리케이션의 STT(Speech-to-Text) 기능 연동 가이드입니다.

## 📋 목차

1. [STT 모드 선택](#stt-모드-선택)
2. [시뮬레이션 모드](#1-시뮬레이션-모드-기본값)
3. [Web Speech API](#2-web-speech-api)
4. [외부 STT API 연동](#3-외부-stt-api-연동)
5. [화자 분리 구현](#화자-분리-speaker-diarization)

---

## STT 모드 선택

애플리케이션은 3가지 STT 모드를 지원합니다:

| 모드 | 장점 | 단점 | 사용 케이스 |
|------|------|------|------------|
| **시뮬레이션** | 설정 불필요, 빠른 테스트 | 실제 음성 미지원 | 데모, 개발 테스트 |
| **Web Speech API** | 무료, 간단한 설정 | 정확도 낮음, 화자 분리 미지원 | 프로토타입, 간단한 사용 |
| **외부 API** | 고품질, 화자 분리 가능 | API 키 필요, 유료 | 프로덕션 환경 |

---

## 1. 시뮬레이션 모드 (기본값)

### 개요
- 현재 활성화된 기본 모드
- 3초마다 무작위 화자가 사전 정의된 문장을 발언하는 시뮬레이션

### 사용법
```typescript
// App.tsx
import { useSTTSimulation } from './hooks/useSTT';

export default function App() {
  useSTTSimulation(); // 이미 적용되어 있습니다
  // ...
}
```

### 커스터마이징
`/hooks/useSTT.ts` 파일에서 `mockSentences` 배열을 수정하여 시뮬레이션 문장을 변경할 수 있습니다.

---

## 2. Web Speech API

### 개요
- 브라우저 내장 음성 인식 API
- Chrome, Edge 브라우저에서 지원
- 무료로 사용 가능

### 브라우저 호환성
- ✅ Chrome (Desktop, Android)
- ✅ Edge
- ❌ Firefox
- ❌ Safari (일부 제한적 지원)

### 사용법

1. **App.tsx 수정**
```typescript
// 기존
import { useSTTSimulation } from './hooks/useSTT';

// 변경
import { useWebSpeechSTT } from './hooks/useSTT';

export default function App() {
  useWebSpeechSTT(); // Web Speech API 사용
  // ...
}
```

2. **마이크 권한 허용**
   - 브라우저에서 마이크 권한을 요청하면 "허용" 클릭

3. **HTTPS 환경 필요**
   - 로컬 개발: `localhost`는 HTTP에서도 동작
   - 배포 환경: 반드시 HTTPS 필요

### 한계사항
- 화자 분리(Speaker Diarization)를 지원하지 않음
- 모든 음성이 현재 활성화된 화자에게 할당됨
- 인터넷 연결 필요 (Google 서버로 전송)
- 정확도가 외부 API보다 낮음

---

## 3. 외부 STT API 연동

### 추천 서비스

#### 3.1 Google Cloud Speech-to-Text

**장점:**
- 높은 정확도
- 120개 이상 언어 지원
- 실시간 스트리밍 지원
- 화자 분리 지원 (Diarization)

**가격:**
- 처음 60분: 무료
- 이후: 분당 $0.006 ~ $0.024

**설정 방법:**

1. [Google Cloud Console](https://console.cloud.google.com/)에서 프로젝트 생성
2. Speech-to-Text API 활성화
3. API 키 또는 서비스 계정 생성
4. 환경 변수 설정:
   ```bash
   VITE_GOOGLE_STT_API_KEY=your_api_key_here
   ```

5. `hooks/useSTT.ts` 수정:
   ```typescript
   export function useGoogleCloudSTT() {
     const apiKey = import.meta.env.VITE_GOOGLE_STT_API_KEY;
     // useExternalSTT 템플릿 참고하여 구현
   }
   ```

**참고 문서:**
- [공식 문서](https://cloud.google.com/speech-to-text)
- [Node.js 클라이언트](https://github.com/googleapis/nodejs-speech)

---

#### 3.2 OpenAI Whisper API

**장점:**
- 매우 높은 정확도
- 다국어 지원 (98개 언어)
- 번역 기능 내장

**가격:**
- 분당 $0.006

**설정 방법:**

1. [OpenAI Platform](https://platform.openai.com/)에서 API 키 생성
2. 환경 변수 설정:
   ```bash
   VITE_OPENAI_API_KEY=your_api_key_here
   ```

3. API 호출 예시:
   ```typescript
   const formData = new FormData();
   formData.append('file', audioBlob, 'audio.wav');
   formData.append('model', 'whisper-1');
   formData.append('language', 'ko');

   const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
     method: 'POST',
     headers: {
       'Authorization': `Bearer ${apiKey}`,
     },
     body: formData,
   });

   const result = await response.json();
   const transcribedText = result.text;
   ```

**참고 문서:**
- [공식 문서](https://platform.openai.com/docs/guides/speech-to-text)

---

#### 3.3 AssemblyAI

**장점:**
- 실시간 화자 분리 (Speaker Diarization)
- 실시간 스트리밍 지원
- 한국어 지원

**가격:**
- 무료 플랜: 월 5시간
- Pro: 시간당 $0.65

**설정 방법:**

1. [AssemblyAI](https://www.assemblyai.com/)에서 회원가입 및 API 키 받기
2. 환경 변수 설정:
   ```bash
   VITE_ASSEMBLYAI_API_KEY=your_api_key_here
   ```

3. 실시간 스트리밍 예시:
   ```typescript
   const ws = new WebSocket('wss://api.assemblyai.com/v2/realtime/ws?sample_rate=16000', {
     headers: {
       Authorization: apiKey,
     },
   });

   ws.onopen = () => {
     // 오디오 스트림 전송
   };

   ws.onmessage = (event) => {
     const data = JSON.parse(event.data);
     if (data.message_type === 'FinalTranscript') {
       // 화자 정보 포함
       const speakerId = data.words[0]?.speaker;
       const text = data.text;
       
       // 화자 매칭 및 자막 추가
       addTranscript({ speakerId, text });
     }
   };
   ```

**참고 문서:**
- [공식 문서](https://www.assemblyai.com/docs)
- [실시간 전사 가이드](https://www.assemblyai.com/docs/walkthroughs#realtime-streaming-transcription)

---

### 외부 API 통합 템플릿

`/hooks/useSTT.ts`의 `useExternalSTT()` 함수를 참고하여 구현하세요:

```typescript
export function useExternalSTT(apiKey?: string) {
  const { addTranscript, speakers, isRecording, meetingPhase } = useMeetingStore();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  useEffect(() => {
    if (!apiKey) return;

    if (isRecording && meetingPhase === 'active') {
      // 1. 마이크 접근
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then((stream) => {
          const mediaRecorder = new MediaRecorder(stream);
          
          // 2. 오디오 녹음
          mediaRecorder.ondataavailable = (event) => {
            // 오디오 데이터 수집
          };

          mediaRecorder.onstop = async () => {
            // 3. STT API 호출
            const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
            
            // 4. API 요청 (서비스별로 다름)
            const response = await fetch(API_ENDPOINT, {
              method: 'POST',
              headers: {
                'Authorization': `Bearer ${apiKey}`,
              },
              body: formData,
            });

            const result = await response.json();
            
            // 5. 자막 추가
            addTranscript({
              speakerId: matchedSpeaker.id,
              text: result.text,
            });
          };

          mediaRecorder.start();
        });
    }
  }, [isRecording, meetingPhase, apiKey]);
}
```

---

## 화자 분리 (Speaker Diarization)

### 자동 화자 분리
AssemblyAI와 같은 서비스는 화자를 자동으로 분리합니다:

```typescript
// AssemblyAI 응답 예시
{
  "words": [
    {
      "text": "안녕하세요",
      "speaker": "A",
      "start": 0,
      "end": 1000
    },
    {
      "text": "네",
      "speaker": "B",
      "start": 1500,
      "end": 2000
    }
  ]
}
```

화자 매칭 로직:
```typescript
const speakerLabel = data.words[0]?.speaker; // "A", "B", "C" 등
const matchedSpeaker = speakers.find(s => s.label === speakerLabel);

if (matchedSpeaker) {
  addTranscript({
    speakerId: matchedSpeaker.id,
    text: data.text,
  });
}
```

### 수동 화자 지정
Web Speech API 같은 경우 화자 분리를 지원하지 않으므로:
1. 현재 활성화된 화자에게 자동 할당
2. 사용자가 UI에서 화자를 클릭하여 활성화
3. 해당 화자에게 음성이 할당됨

---

## 테스트 및 디버깅

### 로컬 테스트
```bash
# 개발 서버 시작
npm run dev

# 브라우저에서 https://localhost:5173 접속
# 마이크 권한 허용
# 녹음 시작 버튼 클릭
```

### 디버깅 팁
1. **브라우저 콘솔 확인**
   - STT 에러는 콘솔에 로그됩니다
   
2. **마이크 권한 확인**
   - Chrome: 주소창 왼쪽 자물쇠 아이콘 클릭
   - 마이크 권한이 "허용"으로 설정되어 있는지 확인

3. **네트워크 탭**
   - 외부 API 호출 시 Network 탭에서 요청/응답 확인

---

## 배포

### Vercel 배포 시 환경 변수 설정

1. Vercel 프로젝트 설정 → Environment Variables
2. 환경 변수 추가:
   ```
   VITE_GOOGLE_STT_API_KEY=your_key
   VITE_OPENAI_API_KEY=your_key
   VITE_ASSEMBLYAI_API_KEY=your_key
   ```

### HTTPS 필수
- 마이크 접근을 위해 HTTPS가 필수입니다
- Vercel은 자동으로 HTTPS를 제공합니다

---

## 트러블슈팅

### Q: Web Speech API가 동작하지 않아요
A: 
- Chrome/Edge 브라우저를 사용하고 있는지 확인
- HTTPS 환경인지 확인 (또는 localhost)
- 마이크 권한이 허용되었는지 확인

### Q: 화자 분리가 안 돼요
A:
- Web Speech API는 화자 분리를 지원하지 않습니다
- AssemblyAI 등 화자 분리 기능이 있는 서비스를 사용하세요

### Q: 정확도가 낮아요
A:
- 시뮬레이션 모드나 Web Speech API는 정확도가 낮습니다
- Google Cloud Speech-to-Text 또는 OpenAI Whisper 사용을 권장합니다
- 마이크 품질과 주변 소음도 영향을 줍니다

---

## 라이선스 및 비용 주의사항

- **Google Cloud**: 월 60분 무료, 이후 유료
- **OpenAI Whisper**: 전부 유료
- **AssemblyAI**: 월 5시간 무료, 이후 유료
- **Web Speech API**: 무료, 단 Google 서버 전송

---

## 문의 및 지원

STT 연동 관련 문의사항은 프로젝트 이슈 트래커를 이용해주세요.

**유용한 링크:**
- [Web Speech API MDN](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Google Cloud Speech-to-Text](https://cloud.google.com/speech-to-text)
- [OpenAI Whisper](https://platform.openai.com/docs/guides/speech-to-text)
- [AssemblyAI](https://www.assemblyai.com/docs)
