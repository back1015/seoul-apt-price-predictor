"""평가는 공통 코드 하나로 모든 모델에 똑같이 적용한다 (경계 1). 그래야 비교가 공정하다."""

import numpy as np

from models.base import RegressionModel


def rmsle(y_true_log: np.ndarray, y_pred_log: np.ndarray) -> float:
    """log1p 타깃에서의 RMSE = RMSLE.

    TODO: 평균 제곱 오차의 제곱근 (sklearn mean_squared_error ** 0.5 도 OK)
    """
    raise NotImplementedError


def evaluate(model: RegressionModel, X_valid: np.ndarray, y_valid: np.ndarray) -> float:
    """모델 종류와 상관없이 같은 방식으로 검증 RMSLE를 낸다."""
    return rmsle(y_valid, model.predict(X_valid))
