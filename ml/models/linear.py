"""3단계: 기준 모델 — 선형회귀 (T08). 웹에서는 가중합 한 번."""

from typing import Any

import numpy as np


class LinearModel:
    type = "linear"

    def __init__(self, alpha: float | None = None) -> None:
        """alpha=None → LinearRegression, 값이 있으면 Ridge(alpha)."""
        self.alpha = alpha
        self.model = None   # TODO: sklearn 모델 만들기

    def fit(self, X: np.ndarray, y: np.ndarray) -> None:
        raise NotImplementedError

    def predict(self, X: np.ndarray) -> np.ndarray:
        raise NotImplementedError

    def export(self) -> dict[str, Any]:
        """TODO: {"coef": coef_.tolist(), "intercept": float(intercept_)}"""
        raise NotImplementedError
