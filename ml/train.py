"""전체 흐름: CSV → 전처리 → 모델들 학습·평가 → model.json.

모델을 바꾸거나 추가할 때는 models 리스트만 바꾼다. 전처리·평가·내보내기 코드는 그대로.
실행: python train.py
"""

import numpy as np

from config import MODEL_JSON, RANDOM_SEED, RAW_CSV
from evaluate import evaluate, rmsle
from export import build_model_json, save_model_json
from models.base import RegressionModel
from models.linear import LinearModel
from preprocess import add_features, clean, fit_transform, load_raw, split_by_date


def main() -> None:
    df = add_features(clean(load_raw(RAW_CSV)))
    train_df, valid_df = split_by_date(df)
    X_train, y_train, X_valid, y_valid, spec = fit_transform(train_df, valid_df)

    # 기준선: 모든 집을 train 평균으로 예측. 모델은 이 점수보다 낮아야 한다
    baseline_pred = np.full_like(y_valid, y_train.mean())
    print(f"baseline valid RMSLE: {rmsle(y_valid, baseline_pred):.4f}")

    models: list[RegressionModel] = [
        LinearModel(),
        # MLPModel(),   # 🔜 PyTorch 배운 뒤 추가
    ]

    scores: dict[str, float] = {}
    for model in models:
        model.fit(X_train, y_train)
        scores[model.type] = evaluate(model, X_valid, y_valid)
        print(f"{model.type:>6} valid RMSLE: {scores[model.type]:.4f}")

    # 웹과 같은 조건이 되도록 기준 달 거래에서만 테스트 입력을 뽑는다
    valid_df = valid_df.reset_index(drop=True)
    latest = valid_df[valid_df["date"].dt.strftime("%Y-%m") == spec.reference_ym]
    sample = latest.sample(5, random_state=RANDOM_SEED)
    inputs = sample[["gu", "dong", "area", "floor", "built_year"]].to_dict("records")

    tests = [
        {
            "input": row,
            "expected": {m.type: float(m.predict(X_valid[[i]])[0]) for m in models},
        }
        for i, row in zip(sample.index, inputs)
    ]

    save_model_json(build_model_json(spec, models, scores, tests), MODEL_JSON)
    print(f"saved → {MODEL_JSON}")


if __name__ == "__main__":
    main()
