"""6단계: 재현 테스트. model.json만 읽어서 NumPy로 순전파 → 학습 때 예측과 같은지 확인.

웹(JS)이 할 일을 Python으로 먼저 해 보는 것. 여기서 맞으면 웹은 같은 계산만 옮기면 된다.
실행: python verify.py
"""

import json

import numpy as np

from config import MODEL_JSON


def build_vector(raw_input: dict, preprocess: dict) -> np.ndarray:
    """입력 {gu, dong, area, floor, built_year} → features 순서대로 벡터 (원핫 + 스케일링)."""
    year, month = map(int, preprocess["reference_ym"].split("-"))

    values = {
        "area": raw_input["area"],
        "floor": raw_input["floor"],
        "age": max(0, year - raw_input["built_year"]),
        "year": year,
        "month": month,
        f"dong_group_{preprocess['dong_groups'][raw_input['gu']][raw_input['dong']]}": 1.0,
    }

    scaler = preprocess["scaler"]
    for col, mean, scale in zip(scaler["cols"], scaler["mean"], scaler["scale"]):
        values[col] = (values[col] - mean) / scale

    return np.array([values.get(name, 0.0) for name in preprocess["features"]])


def forward(x: np.ndarray, model: dict, model_type: str) -> float:
    """type별 순전파. linear: coef·x + b / mlp: 층마다 W·x + b → ReLU (마지막 층은 활성화 없음)."""
    match model_type:
        case "linear":
            return float(np.dot(model["coef"], x) + model["intercept"])
        case "mlp":
            raise NotImplementedError
        case _:
            raise ValueError(f"unknown model type: {model_type}")


def main() -> None:
    data = json.loads(MODEL_JSON.read_text(encoding="utf-8"))
    for case in data["tests"]:
        x = build_vector(case["input"], data["preprocess"])
        for model_type, model in data["models"].items():
            got = forward(x, model, model_type)
            want = case["expected"][model_type]
            print(
                f"{model_type:>6} | {got:.6f} vs {want:.6f} | {'OK' if np.isclose(got, want) else 'MISMATCH'}"
            )


if __name__ == "__main__":
    main()
