"""3단계: 기준 모델 — 선형회귀 (T08). 웹에서는 가중합 한 번."""

from typing import Any

import numpy as np
from sklearn.linear_model import LinearRegression, Ridge


class LinearModel:
    type = "linear"

    def __init__(self, alpha: float | None = None) -> None:
        """alpha=None → LinearRegression, 값이 있으면 Ridge(alpha)."""
        self.alpha = alpha
        self.model = LinearRegression() if alpha is None else Ridge(alpha)

    def fit(self, X: np.ndarray, y: np.ndarray) -> None:
        self.model.fit(X, y)

    def predict(self, X: np.ndarray) -> np.ndarray:
        return self.model.predict(X)

    def export(self) -> dict[str, Any]:
        """웹 순전파용 가중치. coef 순서는 FeatureSpec.features와 같다."""
        return {"coef": self.model.coef_.tolist(), "intercept": float(self.model.intercept_)}
