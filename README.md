# 아파트 시세 예측 계산기

국토교통부 아파트 매매 실거래가 데이터로 학습한 모델이, 브라우저에서 바로 아파트 예상 거래가를 계산해 주는 웹 계산기입니다. 서울 25개 구부터 시작해서 전국으로 넓혀 갈 예정이에요.

> 🚧 **개발 초기 단계**입니다. 웹 프로젝트 기본 세팅까지 끝났고, 다음은 데이터 수집(1단계)이에요.

## 무엇을 하나요?

구, 전용면적, 층, 준공연도를 넣으면 예상 거래가를 보여 줍니다. 선형회귀와 MLP(신경망) 두 모델의 예측을 나란히 비교할 수 있어요.

| 탭 | 대상 | 내용 |
| --- | --- | --- |
| 시세 계산 | 모두 | 조건 입력 → 예상 거래가 (선형회귀 vs MLP) |
| 예산 우선 | 청년층 | 예산 안에서 예측가보다 싸게 거래된 저평가 단지 찾기 |
| 조건 우선 | 여유층 | 원하는 조건 → 구·동별 예상 시세 |

## 어떻게 동작하나요?

```
실거래가 API ─▶ Python 수집·전처리 ─▶ 모델 학습 ─▶ model.json ─▶ 브라우저 JS 순전파 ─▶ 예상 거래가
```

- 학습(역전파)은 Python에서, 추론(순전파)은 브라우저 JavaScript에서 직접 계산합니다.
- Next.js로 만들고 Vercel에 배포합니다. 지역별 페이지는 미리 만들어 두는 정적 생성(SSG)으로 검색 노출을 노려요.
- 브라우저는 API를 직접 부르지 않고, 학습이 끝난 `model.json`만 읽습니다.
- 전처리, 모델, 화면을 분리해 두어서 지금의 머신러닝 모델을 나중에 딥러닝 모델로 바꿔도 화면과 전처리 코드는 그대로 씁니다. 둘 사이 규격은 `model.json` 하나예요.

## 기술 스택

| 영역 | 사용 기술 | 상태 |
| --- | --- | --- |
| Framework | Next.js 16 (App Router) | ✅ 세팅 완료 |
| Library | React 19, TypeScript | ✅ 세팅 완료 |
| UI | Tailwind CSS v4, shadcn/ui (neutral 테마, lucide 아이콘) | ✅ 세팅 완료 |
| Lint | ESLint (eslint-config-next) | ✅ 세팅 완료 |
| 차트 | Recharts (shadcn Chart) | 예정 |
| ML | Python, pandas, scikit-learn, PyTorch | 예정 |
| 배포 | Vercel | 예정 |

순전파(추론)는 라이브러리 없이 직접 계산합니다.

## 폴더 구조

```
ml/                      # 데이터 수집·전처리·학습·model.json 내보내기 (예정)
web/                     # 프론트엔드 웹 계산기 (Next.js)
  components.json        # shadcn/ui 설정
  next.config.ts         # Next.js 설정
  src/
    app/
      layout.tsx         # 공통 레이아웃 (제목, 폰트)
      page.tsx           # 시작 화면
      globals.css        # Tailwind + 테마 색 변수 (라이트/다크)
    lib/utils.ts         # cn() 클래스 합치기 유틸
    components/ui/       # shadcn 컴포넌트 (추가하면 생김)
```

`@/`는 `web/src/`를 가리키는 경로 별칭이에요 (예: `import { cn } from '@/lib/utils'`).

## 웹 실행하기

```bash
cd web
npm install
npm run dev      # 개발 서버
npm run build    # 배포용 빌드 (web/.next)
npm run start    # 빌드 결과 실행
npm run lint     # ESLint 검사
```

shadcn/ui 컴포넌트 추가:

```bash
cd web
npx shadcn@latest add button card tabs select slider
```

## 작업 규칙

- `main`은 보호되어 있어요. 삭제·force push 금지, 다른 사람은 PR로만 머지할 수 있어요.
- 작업은 브랜치에서 하고 PR로 올린 뒤, 머지가 끝나면 브랜치를 지워요.
- API 인증키(`.env`)와 원본 CSV는 커밋하지 않아요 (`.gitignore`에 등록됨).

## 진행 상황

- [x] 웹 프로젝트 세팅 (Next.js + React + TS, Tailwind + shadcn/ui)
- [ ] 0. 목표·범위 정하기
- [ ] 1. 데이터 수집(실거래가 API) + EDA
- [ ] 2. 피처·전처리 설계
- [ ] 3. 기준 모델(선형회귀)
- [ ] 4. MLP 회귀 모델
- [ ] 5. 과적합 잡기
- [ ] 6. model.json 내보내기 + 재현 테스트
- [ ] 7. 웹 계산기 MVP
- [ ] 8. 비교·시각화 확장
- [ ] 9. 배포
- [ ] 10. README·회고
- [ ] 11. (선택) 매달 자동 재학습

## 변경 기록

- 2026-12-11: 저장소 생성, README·`.gitignore` 추가, Vite + React + TypeScript 세팅, Tailwind CSS v4 + shadcn/ui 세팅, 서비스 이름을 "아파트 시세 예측 계산기"로 변경 (전국 확장 예정), 전국 지역 페이지·서버 기능을 위해 Vite에서 Next.js로 전환

## 데이터 출처

자료: 국토교통부 실거래가 공개시스템 ([공공데이터포털](https://www.data.go.kr/data/15126469/openapi.do))

API 인증키는 `.env`에 보관하며 저장소에 올리지 않습니다.
