# ml/ — 데이터 수집과 모델 학습

데이터 수집부터 기준 모델(선형회귀), `model.json` 내보내기와 재현 확인까지 끝났고 웹 계산기에도 연결됐어요. 다음은 MLP(4단계)예요. 남은 함수의 `TODO`를 채워 가며 완성합니다.

## 준비

```bash
cd ml
uv venv --python 3.12 --seed .venv    # 🚧 수업 밖: uv로 Python 3.12 환경 만들기
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env    # 인증키(Decoding 키) 채우기
```

## 실행 순서

```bash
python collect.py   # 1단계: API → data/apt_trades.csv (한 번만)
python train.py     # 2~6단계: 전처리 → 학습·평가 → ../web/public/model.json
python verify.py    # 6단계: model.json만으로 순전파 → 기대값과 비교
```

⚠️ 지금은 `train.py`를 실행하지 마세요. `model.json` 규격은 동을 담은 버전 2로 바뀌었는데 웹은 아직 버전 1만 읽어서, 실행하면 웹 빌드가 실패해요. 저장된 `model.json`은 아직 버전 1이라 `verify.py`도 지금은 실패합니다.

## 작업 TODO

**0. 준비**
- [x] Python 가상환경(venv) 만들기
- [x] `pip install -r requirements.txt ipykernel`
- [x] 공공데이터포털 "국토교통부_아파트 매매 실거래가 자료" 활용신청
- [x] `.env.example` → `.env` 복사 후 Decoding 키 넣기
- [x] VS Code 인터프리터를 `ml/.venv`로 선택, `scratch.ipynb` 만들기 (EDA와 모델 확인용, git에는 올리지 않음)

**1. 데이터 수집 (`collect.py`)**
- [x] `get_service_key()` — 키 읽기 (`len(key)`만 확인)
- [x] `fetch_month()` — 강남구(11680) 한 달, 1페이지만 호출해서 XML 눈으로 보기
- [x] `parse_items()` — `item` → dict 목록 → DataFrame 확인
- [x] `fetch_month()` 보완 — `resultCode` 확인, `totalCount`로 페이지 넘기기, `time.sleep`
- [x] `month_range()` — YYYYMM 목록
- [x] `collect()` — 구 2개 × 2개월로 시험 → 25개 구 × 36개월로 확장
- [x] `main()` — CSV 저장 후 다시 열어 행 수·열 이름 확인

결과: `data/apt_trades.csv` 204,466행 × 21열, 서울 25개 구, 2023년 11월 ~ 2026년 10월 (36개월)

**1-2. EDA**
- [x] area·floor·built_year 범위 (`describe()`) 메모 → 웹 폼 min/max
- [x] 구별 거래 수, price 분포 (오른쪽 꼬리 → log1p)
- [x] 마지막 1~2개월 거래 수 확인 (신고 지연)

해제 거래를 뺀 193,381건 기준이고, 그래프는 로컬 노트북 `scratch.ipynb`에 있어요 (git 제외).

| 질문 | 발견 | 결정 |
| --- | --- | --- |
| 최근 달 거래가 덜 모였나? | 2026년 8월 3,620건, 9월 3,498건, 10월 4,484건으로 10월이 직전 두 달보다 많음. 10월 계약의 신고 기한(30일)이 지난 12월 11일에 수집 | 기준 달은 2026년 10월 유지 |
| 가격이 치우쳐 있나? | 평균 12억 1,775만원 > 중앙값 9억 7,500만원. 왜도 3.96, `log1p`를 씌우면 -0.20 | 타깃은 `log1p(price)` 유지 |
| 거래가 적은 구라서 많이 틀리나? | 종로구 1,601건 ~ 노원구 16,596건. 오차가 가장 큰 서초구(7,869건)·양천구(8,121건)는 중간 수준 | 거래 수보다 동네 차이가 원인으로 보임 → `dong` 피처가 다음 개선 후보 |
| 웹 입력 범위가 맞나? | 면적 10.78~317.36㎡, 층 -2~68, 준공연도 1961~2026. 200㎡ 초과는 567건, 50층 초과는 72건뿐 | 웹 폼 범위로 사용. 끝쪽 값은 예측을 덜 믿기 |

**1-3. 동 EDA** (해제 거래를 뺀 193,381건, 로컬 `scratch.ipynb`)

| 질문 | 발견 | 결정 |
| --- | --- | --- |
| 동 이름이 겹치나? | 동 이름만 329개, 구+동 334개. 신사동(강남구·은평구)처럼 5개 이름이 두 구에 있음 | 구+동(`gu_dong`)으로 쓰기 |
| 거래가 적은 동이 있나? | 30건 미만이 71개 동, 거래는 합쳐서 626건(0.3%). 1건뿐인 동도 8개 | train에서 30건 미만인 동은 `구_기타`로 묶기 |
| 같은 구 안에서도 가격이 다른가? | 30건 이상인 동의 ㎡당 가격 중앙값이 서초구는 1,666만~4,209만원(2.5배), 노원구는 948만~1,055만원(1.1배) | 동을 피처로 넣기 |

**2. 전처리 (`preprocess.py`)**
- [x] `load_raw()`, `clean()` — 해제 거래 제거, 거래금액 쉼표 제거, 날짜·숫자 변환, 구 이름 → 193,381행 × 8열, 결측 0개
- [x] `add_features()` — year, month, age, gu_dong 추가 → 193,381행 × 12열, 결측 0개. 준공 전 거래 6건은 나이가 음수라 0으로 맞춤 (웹 전처리도 똑같이). `gu_dong`은 "강남구_역삼동"처럼 구와 동을 붙인 이름표
- [x] `split_by_date()` — 마지막 6개월 = 검증 → train 161,539행(2023-11 ~ 2026-04), valid 31,842행(2026-05 ~ 2026-10)
- [x] `fit_transform()` — get_dummies + reindex, StandardScaler는 train에만 fit, log1p, `FeatureSpec` 채우기 → X_train 161,539행 × 278열(숫자 5 + 동 묶음 273), 기준 달 2026-10. 동 묶음은 거래가 30건 이상인 동 260개와 `구_기타` 13개이고, 거래 수는 train에서만 셈

**3. 기준 모델**
- [x] `evaluate.py` `rmsle()` — log1p 값끼리의 RMSE, sklearn `mean_squared_error`의 제곱근과 같은 값 확인
- [x] 평균 예측 RMSLE 출력 (기준선) — train 평균으로만 예측 → 검증 RMSLE 0.6871
- [x] `models/linear.py` — LinearRegression. Ridge(alpha 0.1~1000)는 나아지지 않아 쓰지 않음
- [x] 선형회귀 검증 RMSLE **0.4168** (기준선 0.6871), 오차 중앙값 26.1%
- [x] 구별 오차 확인 — 서초구(45%)·양천구(42%)가 가장 크고 노원구(18%)가 가장 작음. 서초구는 반포동 −44%, 양재동 +101%처럼 같은 구 안의 동네 차이가 큼 → `dong` 피처가 다음 개선 후보
- [x] 동 피처 추가 — 구만 0.4168 → 구+동 **0.3622**

**4~5. MLP (🔜 PyTorch 배운 뒤)**
- [ ] `models/mlp.py` — fit / predict / export, 손실 곡선
- [ ] 과적합 잡기 — Dropout, weight_decay, 조기 종료 (하나씩 바꾸고 기록)

**6. 내보내기**
- [x] `export.py` `build_model_json()` — 전처리 정보, 가중치, 점수, 테스트를 `model.json` 하나로 조립
- [x] `train.py`에 테스트 입력 5개 + 기대값(log1p) — 웹이 거래 시점을 기준 달로 고정하므로 기준 달(2026-10) 거래에서만 뽑음
- [x] `verify.py` — `model.json`만 읽어 NumPy 순전파 → 테스트 5개 모두 학습 때 예측과 일치 (선형회귀)

**7. 동 피처를 웹까지 연결**
- [x] `model.json` 규격에 동 표 추가 (`schema_version` 2) — `preprocess.dong_groups`는 구 → 동 → 묶음 이름 (예: `종로구` → `옥인동` → `종로구_기타`). 25개 구, 334개 동
- [x] `train.py`·`verify.py`를 새 규격에 맞추기 — 테스트 입력에 `dong` 추가. 임시 파일로 확인: 테스트 5개 모두 일치
- [ ] 웹 동 선택 — 동 이름을 모두 보여 주고, 거래가 적은 동은 `구_기타`로 계산한 뒤 화면에 안내
- [ ] 새 `web/public/model.json` 만들기 (웹이 버전 2를 읽게 된 뒤)

## 파일과 역할

| 파일 | 역할 | 단계 |
| --- | --- | --- |
| `config.py` | 경로·구 코드·피처 열 이름 같은 상수 | — |
| `collect.py` | 실거래가 API 호출 → CSV 저장 (🚧 수업 밖) | 1 |
| `preprocess.py` | 정리·파생 피처·날짜순 분할·원핫·스케일링 → `FeatureSpec` | 2 |
| `models/base.py` | 모든 모델이 지킬 모양: `fit` · `predict` · `export` | — |
| `models/linear.py` | 선형회귀 / Ridge | 3 |
| `models/mlp.py` | MLP (PyTorch, 🔜 다음 토픽) | 4~5 |
| `evaluate.py` | RMSLE, 모든 모델 공통 평가 | 3~5 |
| `export.py` | `model.json` 조립·저장 | 6 |
| `verify.py` | NumPy 순전파로 재현 확인 | 6 |
| `train.py` | 위를 순서대로 엮는 실행 파일 | 2~6 |

## 모델 교체 규칙

새 모델은 `models/`에 파일 하나 추가하고 `fit`·`predict`·`export`만 맞추면 돼요.
`train.py`의 `models` 리스트에 넣으면 같은 전처리·평가·내보내기를 그대로 탑니다.
전처리나 평가 코드를 고쳐야 한다면 분리가 깨진 신호예요.
