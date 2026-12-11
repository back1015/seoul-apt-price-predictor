# ml/ — 데이터 수집과 모델 학습

뼈대만 있어요. 각 함수의 `TODO`를 채워 가며 완성합니다.

## 준비

```bash
cd ml
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env    # 인증키(Decoding 키) 채우기
```

## 실행 순서

```bash
python collect.py   # 1단계: API → data/apt_trades.csv (한 번만)
python train.py     # 2~6단계: 전처리 → 학습·평가 → ../web/public/model.json
python verify.py    # 6단계: model.json만으로 순전파 → 기대값과 비교
```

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
