"""평가는 공통 코드 하나로 모든 모델에 똑같이 적용한다 (경계 1). 그래야 비교가 공정하다."""

import numpy as np

from models.base import RegressionModel


def rmsle(y_true_log: np.ndarray, y_pred_log: np.ndarray) -> float:
    """log1p 타깃에서의 RMSE = RMSLE. 작을수록 좋다."""
    assert y_true_log.shape == y_pred_log.shape
    error = y_pred_log - y_true_log
    rmse = np.sqrt(np.mean((error) ** 2))
    return float(rmse)


def evaluate(model: RegressionModel, X_valid: np.ndarray, y_valid: np.ndarray) -> float:
    """모델 종류와 상관없이 같은 방식으로 검증 RMSLE를 낸다."""
    return rmsle(y_valid, model.predict(X_valid))
