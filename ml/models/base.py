"""모든 모델이 지킬 공통 모양 (경계 1).

학습(fit) → 예측(predict) → 내보내기(export).
export()가 돌려주는 dict가 model.json의 models[type] 자리에 그대로 들어간다.
새 모델 = 이 모양을 지키는 파일 하나 추가.
"""

from typing import Any, Protocol

import numpy as np


class RegressionModel(Protocol):
    type: str   # model.json에 들어갈 이름. 예: "linear", "mlp"

    def fit(self, X: np.ndarray, y: np.ndarray) -> None: ...

    def predict(self, X: np.ndarray) -> np.ndarray:
        """log1p 스케일 예측값을 돌려준다."""
        ...

    def export(self) -> dict[str, Any]:
        """웹 순전파에 필요한 가중치만 JSON으로 바꿀 수 있는 형태(list, float)로."""
        ...
