"""4~5단계: MLP 회귀 (T12). 🔜 PyTorch는 다음 토픽에서 배우고 채운다.

구조 예: 입력 → 64 → 32 → 1, 은닉층 ReLU, 출력층 활성화 없음.
Dropout은 학습 때만 → 웹 순전파에는 필요 없음. BatchNorm은 MVP에서 쓰지 않는다.
"""

from typing import Any

import numpy as np


class MLPModel:
    type = "mlp"

    def __init__(self, hidden: tuple[int, ...] = (64, 32), lr: float = 1e-3, batch_size: int = 256,
                 epochs: int = 100, weight_decay: float = 0.0, dropout: float = 0.0) -> None:
        self.hidden = hidden
        self.lr = lr
        self.batch_size = batch_size
        self.epochs = epochs
        self.weight_decay = weight_decay
        self.dropout = dropout
        self.history: dict[str, list[float]] = {"train_loss": [], "valid_loss": []}   # 손실 곡선용

    def fit(self, X: np.ndarray, y: np.ndarray, X_valid: np.ndarray | None = None, y_valid: np.ndarray | None = None) -> None:
        """TODO: nn.Sequential(nn.Linear, nn.ReLU, ...), nn.MSELoss, optim.Adam, DataLoader,
        epoch마다 train/valid 손실 기록, (선택) 검증 손실이 가장 낮았던 가중치 저장(조기 종료)
        """
        raise NotImplementedError

    def predict(self, X: np.ndarray) -> np.ndarray:
        """TODO: model.eval() + torch.no_grad(), float32 텐서"""
        raise NotImplementedError

    def export(self) -> dict[str, Any]:
        """TODO: Linear 층마다 {"W": weight.tolist(), "b": bias.tolist(), "activation": "relu" 또는 None}
        weight 모양은 (출력 수, 입력 수)
        """
        raise NotImplementedError
