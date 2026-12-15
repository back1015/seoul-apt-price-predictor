# web — 아파트 시세 예측 계산기 프론트엔드

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui 기반 웹 화면입니다.

## 실행·검사 명령 (`web/`에서 실행)

```bash
npm install                              # 의존성 설치
npm run dev                              # 개발 서버 실행
npm run lint                             # ESLint 검사
npx next typegen && npx tsc --noEmit     # Next.js 라우트 타입 생성 후 타입 검사
npm run build                            # 프로덕션 빌드
npm run format                           # Prettier 포맷 정리 (들여쓰기 4칸)
```

## 현재 상태

- MVP 1번 탭 **'시세 계산'** UI 컴포넌트 구현 완료 (lint·타입 검사·빌드 통과)
- 아직 `src/app/page.tsx`에 연결하지 않아 브라우저 화면에는 표시되지 않습니다.
- `model.json` 연동 전이므로 결과 카드는 `isDemo={true}`일 때 가짜 예시 값 안내를 함께 표시하도록 구성되어 있습니다.

## `src/components/price-calculator/` 컴포넌트 구성

모델 종류(`linear`, `mlp` 등)를 모르고 입력값과 예측가 props만 주고받도록 분리했습니다. 구 목록, 입력 범위(`min`/`max`), 기준 월은 하드코딩하지 않고 모두 props로 받습니다.

| 파일 | 역할 |
| --- | --- |
| `types.ts` | `AptInput`, `NumericRange`, `InputBounds`, `PredictionResult` 타입 정의 |
| `format-price.ts` | 만원 단위 숫자를 `"약 12억 3,400만원"` 형식으로 변환 (`formatPriceManwon`) |
| `price-input-form.tsx` | 자치구·전용면적·층수·준공연도 입력 폼 (빈칸·범위 초과 시 입력칸 아래 안내 및 계산 차단, 라벨·`aria-invalid`·`aria-describedby`·`role="alert"` 적용) |
| `price-result-cards.tsx` | 모델별 예상 거래가 비교 카드 (`PredictionResult[]` 나란히 표시, `isDemo` 예시 값 안내, 유효한 두 결과의 예측 차이 요약) |
| `price-calculator-view.tsx` | 헤더·2열 반응형 배치(입력 폼 + 결과 카드)·출처/기준월 푸터를 묶은 전체 뷰 |
| `index.ts` | 위 컴포넌트·포맷터·타입 barrel export (`@/components/price-calculator`) |

### `PriceCalculatorView` 주요 Props

- `guOptions`: 자치구 드롭다운 목록 (`readonly string[]`)
- `bounds`: 전용면적·층수·준공연도의 `{ min, max }` 범위 (`InputBounds`)
- `value` / `onChange`: 현재 입력값(`AptInput`)과 유효한 값 변경 콜백
- `onSubmit?`: 모든 입력이 유효할 때 실행되는 계산 제출 콜백
- `areaPresets?`: 전용면적 빠른 선택 버튼 목록 (`readonly number[]`)
- `predictions`: 결과 카드에 표시할 예측 결과 배열 (`readonly PredictionResult[]`)
- `isDemo?`: `true`이면 `"예시 값 (모델 연결 전)"` 배지 및 안내 표시
- `referenceMonth?`: 헤더 배지와 푸터 출처 옆에 표시할 기준 시점 문자열
- `disabled?` / `emptyMessage?`: 폼 비활성화 여부 / 결과가 비어 있을 때 안내 문구

> 콜백 props가 포함되어 있으므로 `page.tsx`에 연결할 때는 부모 Client Component에서 상태와 핸들러를 전달해야 합니다.

## 추가한 shadcn/ui 컴포넌트 (`src/components/ui/`)

`card`, `button`, `input`, `label`, `select`, `badge`, `separator` (총 7종)

- `tabs`는 2번 탭 작업 시 추가할 예정입니다.

## 남은 일 (코덱 담당: `src/app/`, `src/lib/`)

- `src/app/page.tsx`에 `PriceCalculatorView` 연결 (초기 상태·구 목록·입력 범위·임시 예시 값 전달)
- `src/lib/`에서 `model.json` 로드 및 전처리·순전파 추론 구현 후 `PredictionResult[]`로 연결
