"""6단계: model.json 만들기 (경계 2: Python ↔ 웹 규격).

{
  "schema_version": 1,
  "meta": {...},                                  # 데이터 기준 달, 검증 점수 등
  "preprocess": {features, scaler, gu_list, reference_ym},   # 공통 영역 (모델과 분리)
  "models": {"linear": {...}, "mlp": {...}},      # type별 가중치
  "tests": [{"input": {...}, "expected": {"linear": 0, "mlp": 0}}]
}
"""

import json
from dataclasses import asdict
from pathlib import Path
from typing import Any

from config import SCHEMA_VERSION
from models.base import RegressionModel
from preprocess import FeatureSpec


def build_model_json(spec: FeatureSpec, models: list[RegressionModel], scores: dict[str, float],
                     tests: list[dict[str, Any]]) -> dict[str, Any]:
    """TODO: 위 구조대로 dict 조립. models는 {m.type: m.export() for m in models}"""
    raise NotImplementedError


def save_model_json(data: dict[str, Any], path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
