# 🚀 VSCode에서 실행하기 가이드

청각장애인을 위한 실시간 회의 자막 애플리케이션을 VSCode에서 실행하는 방법입니다.

## 📋 필수 조건

- Node.js 18.0.0 이상
- npm 9.0.0 이상

## 🛠️ 설정 단계

### 1단계: Import 문 자동 수정

Figma Make 전용 버전 명시 import를 일반 import로 변환합니다.

```bash
node fix-imports.js
```

또는 **VSCode 검색 및 치환** (Ctrl + Shift + H)을 사용:

**정규식 모드 활성화** (Alt + R) 후:
- **검색:** `from "([@\w/-]+)@[\d.]+"`
- **치환:** `from "$1"`

### 2단계: 패키지 설치

```bash
npm install
```

### 3단계: 개발 서버 실행

```bash
npm run dev
```

서버가 시작되면 자동으로 브라우저가 열립니다 (http://localhost:5173)

## 🎯 주요 기능

### ✅ 1단계: 회의 준비
- 화자 추가/관리 (드래그 앤 드롭으로 자유 배치)
- 회의 공간 커스터마이징
- 화자별 색상 자동 지정

### ✅ 2단계: 실시간 회의
- 실시간 음성 → 텍스트 변환
- 화자별 색상 구분 표시
- 새로운 발언자 느낌표 알림
- 실시간 자막 패널
- 메모 기능

### ✅ 회의 종료 후
- 회의록 자동 생성
- 다운로드 (TXT, JSON)
- 회의 기록 관리
- 데이터 초기화

## 🔧 주요 설정 파일

| 파일 | 설명 |
|------|------|
| `vite.config.ts` | Vite 설정 (포트: 5173) |
| `tsconfig.json` | TypeScript 설정 |
| `postcss.config.js` | Tailwind CSS PostCSS 설정 |
| `package.json` | 의존성 및 스크립트 |
| `index.html` | HTML 엔트리 포인트 |
| `src/main.tsx` | React 앱 마운트 |

## 📦 빌드

프로덕션 빌드를 생성하려면:

```bash
npm run build
```

빌드된 파일은 `dist` 디렉토리에 생성됩니다.

미리보기:

```bash
npm run preview
```

## 🔍 문제 해결

### ❌ PostCSS 에러
```
[postcss] It looks like you're trying to use `tailwindcss` directly...
```

**해결:** `@tailwindcss/postcss` 패키지가 설치되었는지 확인
```bash
npm install @tailwindcss/postcss --save-dev
```

### ❌ Import 에러
```
Failed to resolve import "sonner@2.0.3"
```

**해결:** `fix-imports.js` 스크립트를 실행하거나 수동으로 버전 제거

### ❌ 패키지 에러

**해결:** node_modules 삭제 후 재설치
```bash
rm -rf node_modules package-lock.json
npm install
```

## 🎨 STT 모드 설정

### 1. 시뮬레이션 모드 (기본값)
- 별도 설정 불필요
- 자동으로 더미 데이터 생성

### 2. Web Speech API 모드
`hooks/useSTT.ts`에서 활성화:
```typescript
useWebSpeechSTT();
```

### 3. 외부 STT API 모드 (ReturnZero)

`.env` 파일 생성:
```
VITE_STT_API_KEY=your_api_key_here
```

`App.tsx`에서 활성화:
```typescript
const apiKey = import.meta.env.VITE_STT_API_KEY;
if (sttMode === 'external' && apiKey) {
  useExternalSTT(apiKey);
}
```

## 📚 참고 문서

- [STT API 가이드](./STT_API_GUIDE.md)
- [개발 가이드라인](./guidelines/Guidelines.md)
- [Vite 공식 문서](https://vitejs.dev/)
- [React 공식 문서](https://react.dev/)

## 💡 개발 팁

### Hot Module Replacement (HMR)
파일 저장 시 자동으로 브라우저가 업데이트됩니다.

### TypeScript 타입 체크
```bash
npm run build
```

### ESLint
```bash
npm run lint
```

## 🎉 완료!

이제 VSCode에서 애플리케이션을 실행할 준비가 완료되었습니다!

문제가 발생하면 [fix-imports.md](./fix-imports.md)를 참고하세요.
