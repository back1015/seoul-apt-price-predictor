"""6단계: model.json 만들기 (경계 2: Python ↔ 웹 규격).

{
  "schema_version": 2,
  "meta": {...},                                  # 모델별 검증 점수
  "preprocess": {features, scaler, gu_list, dong_groups, reference_ym},   # 공통 영역 (모델과 분리)
  "models": {"linear": {...}, "mlp": {...}},      # type별 가중치
  "tests": [{"input": {...}, "expected": {"linear": 0, "mlp": 0}}]
}
"""

import json
from pathlib import Path
from typing import Any

from config import SCHEMA_VERSION
from models.base import RegressionModel
from preprocess import FeatureSpec


def build_model_json(
    spec: FeatureSpec,
    models: list[RegressionModel],
    scores: dict[str, float],
    tests: list[dict[str, Any]],
) -> dict[str, Any]:
    """전처리 정보, 모델별 가중치·점수, 테스트를 위 구조의 dict 하나로 조립한다."""
    return {
        "schema_version": SCHEMA_VERSION,
        "meta": {"valid_rmsle": scores},
        "preprocess": {
            "features": spec.features,
            "scaler": {
                "cols": spec.scaler_cols,
                "mean": spec.scaler_mean,
                "scale": spec.scaler_scale,
            },
            "gu_list": spec.gu_list,
            "dong_groups": spec.dong_groups,
            "reference_ym": spec.reference_ym,
        },
        "models": {m.type: m.export() for m in models},
        "tests": tests,
    }


def save_model_json(data: dict[str, Any], path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
