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

- 첫 화면(`/`)에 MVP **시세 계산** 화면을 연결했습니다. 서울 25개 자치구를 선택할 수 있고, 입력값이 유효할 때 **시세 계산하기**를 누르면 예시 거래가 두 개가 표시됩니다.
- `src/app/page.tsx`는 입력값과 제출 결과를 관리하고, `src/lib/demo-prices.ts`의 순수 함수가 입력값에서 예시 거래가를 계산합니다.
- 계산한 뒤 입력을 바꾸거나, 비우거나, 범위 밖 값을 넣으면 이전 가격을 지우고 안내 문구로 돌아갑니다 (`onChange`·`onInvalidInput`에서 결과 초기화, 브라우저에서 면적 칸으로 확인).
- 화면에 예시 값임을 표시합니다. 입력 범위는 데모용이며, 실제 모델과 기준월은 모델 연동 단계에서 연결합니다.
- 라이트 테마(`src/app/globals.css`, `src/app/layout.tsx`)에 확정 시안 색·모서리(`16px`)·글꼴(`Noto Sans KR` 본문, `Plus Jakarta Sans` 숫자)과 히어로 카드용 CSS 변수를 적용했습니다.
- 전체 ESLint·타입 검사·프로덕션 빌드가 통과했습니다.

## `src/components/price-calculator/` 컴포넌트 구성

모델 종류(`linear`, `mlp` 등)를 모르고 입력값과 예측가 props만 주고받도록 분리했습니다. 구 목록, 입력 범위(`min`/`max`), 기준 월은 하드코딩하지 않고 모두 props로 받습니다.

| 파일 | 역할 |
| --- | --- |
| `types.ts` | `AptInput`, `NumericRange`, `InputBounds`, `PredictionResult` 타입 정의 |
| `format-price.ts` | 만원 단위 숫자를 `"약 12억 3,400만원"` 형식으로 변환 (`formatPriceManwon`) |
| `price-input-form.tsx` | 자치구·전용면적·층수·준공연도 입력 폼 (빈칸·범위 초과 시 입력칸 아래 안내 및 계산 차단, 라벨·`aria-invalid`·`aria-describedby`·`role="alert"` 적용, 44px 이상 터치 영역) |
| `price-result-cards.tsx` | 대표 예측(`highlight: true` 또는 첫 번째 항목)을 큰 남색 히어로 카드에, 나머지를 비교 카드에 표시 (두 예측 차이 요약, 빈 상태 안내, `isDemo` 표시) |
| `price-calculator-view.tsx` | 헤더·예시 데이터 배지·탭 3개(시세 계산 활성, 예산 우선/조건 우선 비활성 준비 중)·2열 반응형 배치·출처/안내 푸터를 묶은 전체 뷰 |
| `index.ts` | 위 컴포넌트·포맷터·타입 barrel export (`@/components/price-calculator`) |

### `PriceCalculatorView` 주요 Props

- `guOptions`: 자치구 드롭다운 목록 (`readonly string[]`)
- `bounds`: 전용면적·층수·준공연도의 `{ min, max }` 범위 (`InputBounds`)
- `value` / `onChange`: 현재 입력값(`AptInput`)과 유효한 값 변경 콜백
- `onInvalidInput?`: 숫자 입력칸에 빈칸·범위 밖 등 유효하지 않은 값이 입력되어 `onChange`가 호출되지 않을 때 실행되는 콜백
- `onSubmit?`: 모든 입력이 유효할 때 실행되는 계산 제출 콜백
- `areaPresets?`: 전용면적 빠른 선택 버튼 목록 (`readonly number[]`)
- `predictions`: 결과 카드에 표시할 예측 결과 배열 (`readonly PredictionResult[]`)
- `isDemo?`: `true`이면 `"예시 값 (모델 연결 전)"` 배지 및 안내 표시
- `referenceMonth?`: 헤더 배지와 푸터 출처 옆에 표시할 기준 시점 문자열
- `disabled?` / `emptyMessage?`: 폼 비활성화 여부 / 결과가 비어 있을 때 안내 문구

> Client Component인 `page.tsx`가 상태와 콜백을 전달합니다.

## 추가한 shadcn/ui 컴포넌트 (`src/components/ui/`)

`card`, `button`, `input`, `label`, `select`, `badge`, `separator` (총 7종)

- `tabs`는 2번 탭 작업 시 추가할 예정입니다.

## 남은 일 (코덱 담당: `src/app/`, `src/lib/`)

- `src/lib/`에서 `model.json` 로드 및 전처리·순전파 추론 구현 후 `PredictionResult[]`로 연결
