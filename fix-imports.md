# Import 수정 가이드

VSCode에서 실행하기 위해 다음 작업을 수행해야 합니다:

## 1. 패키지 재설치
```bash
npm install
```

## 2. 전역 검색 및 치환 (VSCode에서 수행)

**검색 및 치환 단축키: `Ctrl + Shift + H`**

다음 패턴들을 순서대로 치환하세요:

### sonner
- 검색: `from 'sonner@2.0.3'`
- 치환: `from 'sonner'`

### lucide-react  
- 검색: `from "lucide-react@0.487.0"`
- 치환: `from "lucide-react"`

### class-variance-authority
- 검색: `from "class-variance-authority@0.7.1"`
- 치환: `from "class-variance-authority"`

### next-themes
- 검색: `from "next-themes@0.4.6"`
- 치환: `from "next-themes"`

### Radix UI 컴포넌트들 (각각 치환)
- 검색: `from "@radix-ui/react-slot@1.1.2"`
- 치환: `from "@radix-ui/react-slot"`

- 검색: `from "@radix-ui/react-avatar@1.1.3"`
- 치환: `from "@radix-ui/react-avatar"`

- 검색: `from "@radix-ui/react-label@2.1.2"`
- 치환: `from "@radix-ui/react-label"`

- 검색: `from "@radix-ui/react-dialog@1.1.6"`
- 치환: `from "@radix-ui/react-dialog"`

- 검색: `from "@radix-ui/react-scroll-area@1.2.3"`
- 치환: `from "@radix-ui/react-scroll-area"`

- 검색: `from "@radix-ui/react-checkbox@1.1.4"`
- 치환: `from "@radix-ui/react-checkbox"`

- 검색: `from "@radix-ui/react-alert-dialog@1.1.6"`
- 치환: `from "@radix-ui/react-alert-dialog"`

- 검색: `from "@radix-ui/react-dropdown-menu@2.1.6"`
- 치환: `from "@radix-ui/react-dropdown-menu"`

- 검색: `from "@radix-ui/react-tabs@1.1.3"`
- 치환: `from "@radix-ui/react-tabs"`

- 검색: `from "@radix-ui/react-radio-group@1.2.3"`
- 치환: `from "@radix-ui/react-radio-group"`

- 검색: `from "@radix-ui/react-accordion@1.2.3"`
- 치환: `from "@radix-ui/react-accordion"`

- 검색: `from "@radix-ui/react-aspect-ratio@1.1.2"`
- 치환: `from "@radix-ui/react-aspect-ratio"`

- 검색: `from "@radix-ui/react-collapsible@1.1.3"`
- 치환: `from "@radix-ui/react-collapsible"`

- 검색: `from "@radix-ui/react-context-menu@2.2.6"`
- 치환: `from "@radix-ui/react-context-menu"`

- 검색: `from "@radix-ui/react-hover-card@1.1.6"`
- 치환: `from "@radix-ui/react-hover-card"`

- 검색: `from "@radix-ui/react-menubar@1.1.6"`
- 치환: `from "@radix-ui/react-menubar"`

- 검색: `from "@radix-ui/react-navigation-menu@1.2.5"`
- 치환: `from "@radix-ui/react-navigation-menu"`

- 검색: `from "@radix-ui/react-popover@1.1.6"`
- 치환: `from "@radix-ui/react-popover"`

- 검색: `from "@radix-ui/react-progress@1.1.2"`
- 치환: `from "@radix-ui/react-progress"`

- 검색: `from "@radix-ui/react-select@2.1.6"`
- 치환: `from "@radix-ui/react-select"`

- 검색: `from "@radix-ui/react-separator@1.1.2"`
- 치환: `from "@radix-ui/react-separator"`

- 검색: `from "@radix-ui/react-slider@1.2.3"`
- 치환: `from "@radix-ui/react-slider"`

- 검색: `from "@radix-ui/react-switch@1.1.4"`
- 치환: `from "@radix-ui/react-switch"`

- 검색: `from "@radix-ui/react-toast@1.2.6"`
- 치환: `from "@radix-ui/react-toast"`

- 검색: `from "@radix-ui/react-toggle@1.1.2"`
- 치환: `from "@radix-ui/react-toggle"`

- 검색: `from "@radix-ui/react-toggle-group@1.1.2"`
- 치환: `from "@radix-ui/react-toggle-group"`

- 검색: `from "@radix-ui/react-tooltip@1.1.8"`
- 치환: `from "@radix-ui/react-tooltip"`

### 기타 버전 명시된 import
- 검색: `from "cmdk@1.1.1"`
- 치환: `from "cmdk"`

- 검색: `from "react-day-picker@8.10.1"`
- 치환: `from "react-day-picker"`

- 검색: `from "embla-carousel-react@8.6.0"`
- 치환: `from "embla-carousel-react"`

- 검색: `from "input-otp@1.4.2"`
- 치환: `from "input-otp"`

- 검색: `from "react-resizable-panels@2.1.7"`
- 치환: `from "react-resizable-panels"`

- 검색: `from "vaul@1.1.3"`
- 치환: `from "vaul"`

## 3. 정규식을 사용한 일괄 치환 (더 빠른 방법)

VSCode 검색에서 **정규식 모드 활성화** (Alt + R):

```regex
from "([@\w-]+)@[\d.]+
```

치환:
```
from "$1
```

이렇게 하면 모든 버전 명시된 import를 한 번에 치환할 수 있습니다.

## 4. 개발 서버 재시작

```bash
npm run dev
```
