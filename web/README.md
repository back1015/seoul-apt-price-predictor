# web — 아파트 시세 예측 계산기 프론트엔드

Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui 기반 웹 화면입니다.

첫 화면에서 서울 25개 구 중 하나와 전용면적, 층, 준공연도를 넣으면 **선형회귀 모델의 예상 거래가**와 면적별 가격 곡선을 보여 줍니다. 지금 모델의 기준 달은 2026년 10월입니다.

## 실행·검사 명령 (`web/`에서 실행)

Node.js 24에서 확인했습니다.

```bash
npm install                              # 의존성 설치
npm run dev                              # 개발 서버 실행
npm test                                 # Python과 같은 예측이 나오는지, 지도 데이터와 모드 저장값 처리가 맞는지 확인
npm run lint                             # ESLint 검사
npx next typegen && npx tsc --noEmit     # Next.js 라우트 타입 생성 후 타입 검사
npm run build                            # 프로덕션 빌드
npm run format                           # Prettier 포맷 정리 (들여쓰기 4칸)
```

## 모델에서 화면까지

```
public/model.json → 규격 검사 → 입력을 숫자 30개로 변환 → 가중합 + 절편 → expm1 → 만원 단위 가격
```

| 파일 | 역할 |
| --- | --- |
| `src/app/page.tsx` | 서버 컴포넌트. 빌드할 때 `model.json`을 읽고 검사 |
| `src/app/price-calculator.tsx` | 클라이언트 컴포넌트. 입력값과 계산 상태(`idle`·`live`·`invalid-area`) 관리. 가격과 곡선은 상태에 저장하지 않고 입력값에서 바로 계산 |
| `src/lib/model.ts` | `model.json` 타입과 규격 검사 (`schema_version`, 피처, 스케일러, 가중치 길이) |
| `src/lib/preprocess.ts` | 입력 → 피처 벡터. `ml/verify.py`의 `build_vector`와 같은 계산 |
| `src/lib/predict.ts` | 모델 종류별 실행기와 만원 단위 복원 |
| `src/lib/area-curve.ts` | `predict`를 재사용해 면적별 가격 곡선과 59·84·114㎡ 값 계산 |
| `src/lib/gu-map.ts` | 서울 25개 구 위치 지도 데이터 (SVG 경로와 위치 설명) |
| `src/lib/gu-map.test.mts` | 지도의 구 이름이 `gu_list`와 1:1로 맞는지, 경로에 허용된 문자만 있는지 검사 |
| `src/lib/theme.ts` | 밝은·어두운 모드 읽기, 전환, 저장. 기기 설정과 다른 탭의 변경도 반영 |
| `src/lib/theme.test.mts` | 저장값이 `light`·`dark`일 때만 쓰는지 검사 |
| `public/theme-init.js` | 첫 화면을 그리기 전에 모드를 정하는 작은 스크립트 |
| `src/lib/predict.test.mts` | `model.json`의 `tests`로 Python 예측과 비교, 면적별 곡선 검사 |

## 결정과 이유

| 결정 | 이유 |
| --- | --- |
| `model.json`을 브라우저가 아니라 빌드할 때 읽기 | 로딩 화면이 필요 없고, 규격이 틀리면 배포 전에 빌드가 실패함. 모델을 바꾸면 다시 빌드해야 함 |
| 모델 종류별 실행기 등록 | MLP를 추가할 때 화면과 전처리 코드를 그대로 쓰기 위해 |
| 거래 시점을 `reference_ym`으로 고정 | "오늘"을 넣으면 학습 데이터에 없는 시점을 추측하게 됨 |
| 건물 나이는 0 이상 | 학습 전처리와 똑같이 맞춤 |
| 입력 범위는 실제 거래 데이터의 최소·최대 | 면적 10.78~317.36㎡, 층 -2~68, 준공연도 1961~2026. 지금은 `price-calculator.tsx`의 상수 |
| 면적별 곡선은 30~150㎡만 표시 | 검증 데이터에서 60~85㎡는 절대 오차 중앙값이 22.5%로 가장 작지만, 30㎡ 이하와 150㎡ 초과는 실제보다 50% 넘게 비싸게 예측함 (중앙값). 전체 거래의 94%가 이 범위. 범위 밖 면적을 넣으면 가격은 보여 주고 그래프에 안내 문구 표시 |
| 첫 계산 뒤 면적만 바꾸면 바로 다시 계산 | 면적을 비교할 때마다 결과가 사라지고 버튼을 다시 눌러야 해서 불편했음. 구·층·준공연도를 바꾸면 결과를 비우고 다시 계산 버튼을 누르게 함 |
| 위치 지도는 지도 API 대신 SVG로 직접 그리기 | 구가 서울 어디쯤인지만 보여 주면 되므로 인증키, 요금, 외부 요청이 필요 없음 |
| 다크 모드는 기기 설정을 따르다가 버튼으로 고르면 그 값을 기억 | 브라우저 저장소에 `light`나 `dark`만 저장하고, 다른 값이 들어 있으면 무시함 |
| 모드를 정하는 스크립트를 HTML에 직접 넣지 않고 파일로 분리 | `dangerouslySetInnerHTML` 없이 첫 화면의 번쩍임을 막기 위해. 먼저 실행돼야 하므로 그 한 줄만 ESLint `no-sync-scripts` 예외 |

## 위치 지도 데이터

- 경계: [국가데이터처 SGIS 행정구역 통계 및 경계](https://www.data.go.kr/data/15129688/fileData.do)의 2025년 2분기 시군구 경계. 공공데이터포털 표기 "이용허락범위 제한 없음" (2026-12-16 확인)
- 가공: 서울 25개 구만 꺼내 360×297 크기의 좌표로 단순화 (약 20KB). 269MB 원본은 저장소에 넣지 않음
- 한강: 위치를 알아보기 쉽게 직접 그린 근사선

## 배포

Vercel에 배포했습니다: https://apt-price-calculator.vercel.app

| 설정 | 값 |
| --- | --- |
| Root Directory | `web` |
| Framework | Next.js (빌드 설정은 기본값) |
| 환경 변수 | 없음. 웹은 `model.json`만 읽고 공공데이터포털 인증키를 쓰지 않음 |
| 배포 시점 | GitHub 저장소와 연결되어 `main`에 머지하면 자동 배포 |

모델을 다시 학습하면 새 `model.json`을 `main`에 머지해야 사이트에 반영됩니다.

## 확인한 결과 (2026-12-16)

- `npm test` 15건 통과. Python 예측 5건과 log 값 차이가 모두 1e-9 이하
- 타입 검사, ESLint, 프로덕션 빌드 통과. 첫 화면은 정적 페이지로 생성
- 빌드한 화면을 크롬에서 조작해 확인
    - 마포구 10층 2010년 준공: 84㎡ 약 16억 661만원, 59㎡ 약 11억 8,722만원. Python 계산과 같은 값
    - 계산 뒤 입력 폼이나 그래프 아래에서 59·84·114㎡를 누르면 가격, 곡선의 현재 면적, 입력칸이 함께 바뀌고 차트는 다시 만들어지지 않음
    - 면적을 비우거나 범위 밖 값을 넣으면 결과를 숨기고, 올바른 면적을 넣으면 자동으로 다시 표시
    - 준공연도를 바꾸거나 층을 비우면 결과를 지우고, 다시 계산하기 전에는 면적을 바꿔도 표시하지 않음. 면적이 빈칸일 때 층을 같은 값(`10.0`)으로 다시 써도 이전 가격이 나오지 않음
    - 1200px와 390px 화면에서 곡선 표시, 가로 넘침 없음. 30·84·150㎡의 현재 면적 표시와 200㎡의 안내 문구 확인
- 개발 서버 화면에서 25개 구를 모두 선택해 지도 모양, 구 이름, 설명이 함께 바뀌는 것 확인. 390px에서 가로 넘침 없음
- 빌드한 화면에서 다크 모드 확인: 기기 설정 따라가기, 고른 모드 기억, 새로고침 때 번쩍임 없음, 모드를 바꿔도 입력값과 결과 유지
- 배포된 사이트에서도 같은 조작으로 같은 예측가 확인 (면적별 곡선 추가 전)

## `src/components/price-calculator/` 컴포넌트 구성

모델 종류(`linear`, `mlp` 등)를 모르고 입력값과 예측가 props만 주고받도록 분리했습니다. 구 목록, 입력 범위(`min`/`max`), 기준 월은 하드코딩하지 않고 모두 props로 받습니다.

| 파일 | 역할 |
| --- | --- |
| `types.ts` | `AptInput`, `NumericRange`, `InputBounds`, `PredictionResult` 타입 정의 |
| `format-price.ts` | 만원 단위 숫자를 `"약 12억 3,400만원"` 형식으로 변환 (`formatPriceManwon`) |
| `price-input-form.tsx` | 자치구·전용면적·층수·준공연도 입력 폼 (빈칸·범위 초과 시 입력칸 아래 안내 및 계산 차단, 라벨·`aria-invalid`·`aria-describedby`·`role="alert"` 적용, 44px 이상 터치 영역) |
| `gu-location-map.tsx` | 선택한 구를 강조하는 보기 전용 위치 지도. 구 이름과 위치 설명을 글로도 표시하고, 데이터에 없는 구면 그리지 않음 |
| `theme-toggle.tsx` | 밝은·어두운 모드 전환 버튼. 저장소를 직접 다루지 않고 콜백만 실행 |
| `price-result-cards.tsx` | 대표 예측(`highlight: true` 또는 첫 번째 항목)을 큰 남색 히어로 카드에, 나머지를 비교 카드에 표시 (두 예측 차이 요약, 빈 상태 안내, `isDemo` 표시) |
| `price-calculator-view.tsx` | 헤더·예시 데이터 배지·탭 3개(시세 계산 활성, 예산 우선/조건 우선 비활성 준비 중)·2열 반응형 배치·출처/안내 푸터를 묶은 전체 뷰 |
| `area-price-chart.tsx` | 면적별 가격 곡선(Recharts)과 주요 면적 요약 버튼(`onAreaSelect`가 있을 때만 누를 수 있음). 시리즈 수에 맞춰 선이 늘어나고, 현재 면적을 점선과 점으로 표시 |
| `index.ts` | 위 컴포넌트·포맷터·타입 barrel export (`@/components/price-calculator`) |

### `PriceCalculatorView` 주요 Props

- `guOptions`: 자치구 드롭다운 목록 (`readonly string[]`)
- `guMap?`: 위치 지도 데이터 (`GuMapData`). 없으면 지도를 표시하지 않음
- `bounds`: 전용면적·층수·준공연도의 `{ min, max }` 범위 (`InputBounds`)
- `value` / `onChange`: 현재 입력값(`AptInput`)과 유효한 값 변경 콜백. 바뀐 칸을 `"gu" | "area" | "floor" | "builtYear"`로 함께 전달
- `onInvalidInput?`: 숫자 입력칸에 빈칸·범위 밖 등 유효하지 않은 값이 입력되어 `onChange`가 호출되지 않을 때 실행되는 콜백. 어느 칸인지 `"area" | "floor" | "builtYear"`로 전달
- `onSubmit?`: 모든 입력이 유효할 때 실행되는 계산 제출 콜백
- `areaPresets?`: 전용면적 빠른 선택 버튼 목록 (`readonly number[]`)
- `predictions`: 결과 카드에 표시할 예측 결과 배열 (`readonly PredictionResult[]`)
- `areaCurve?`: 면적별 곡선 데이터 (`AreaCurveData`). 없으면 그래프를 표시하지 않음. 요약 버튼을 누르면 `onChange`에 새 면적을 전달
- `isDemo?`: `true`이면 예시 데이터 배지 및 안내 표시 (지금은 쓰지 않음)
- `referenceMonth?`: 헤더 배지와 푸터 출처 옆에 표시할 기준 시점 문자열
- `theme?` / `onThemeToggle?`: 현재 모드(`Theme`, 서버에서는 `undefined`)와 전환 콜백. 콜백이 없으면 버튼을 표시하지 않음
- `disabled?` / `emptyMessage?`: 폼 비활성화 여부 / 결과가 비어 있을 때 안내 문구

> Client Component인 `src/app/price-calculator.tsx`가 상태와 콜백을 전달합니다.

## 추가한 shadcn/ui 컴포넌트 (`src/components/ui/`)

`card`, `button`, `input`, `label`, `select`, `badge`, `separator`, `chart` (총 8종)

- `tabs`는 2번 탭 작업 시 추가할 예정입니다.

## 남은 일

- MLP를 내보낸 뒤 규격 검사와 실행기를 추가하고 선형회귀와 나란히 비교 (곡선에도 선 추가)
- 예산 우선, 조건 우선 탭
