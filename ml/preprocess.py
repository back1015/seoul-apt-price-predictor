"""2단계: 전처리. 모델과 독립된 모듈 (경계 1).

어떤 모델이든 여기서 만든 같은 X, y를 받는다.
웹도 같은 전처리를 해야 하므로, 전처리 정보는 FeatureSpec 하나에 모아 model.json으로 내보낸다.
"""

from dataclasses import dataclass, field

import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler

from config import CATEGORY_COLS, NUMERIC_COLS, SEOUL_LAWD_CODES, TARGET_COL, VALID_MONTHS


@dataclass
class FeatureSpec:
    """웹으로 가져갈 전처리 정보. model.json의 공통 영역이 된다."""

    features: list[str] = field(default_factory=list)       # 원핫 후 최종 열 순서
    scaler_cols: list[str] = field(default_factory=list)    # 스케일링한 열
    scaler_mean: list[float] = field(default_factory=list)
    scaler_scale: list[float] = field(default_factory=list)
    gu_list: list[str] = field(default_factory=list)        # 드롭다운용
    reference_ym: str = ""                                  # 웹 폼의 "거래 시점"으로 고정할 달 (YYYY-MM)


def load_raw(path) -> pd.DataFrame:
    """collect.py가 저장한 CSV를 읽는다."""
    raise NotImplementedError


def clean(raw: pd.DataFrame) -> pd.DataFrame:
    """API 원본 열 → date, gu, dong, area, floor, built_year, price 로 정리.

    TODO:
    - 해제된 거래(cdealType/cdealDay 값 있음) 제거
    - dealAmount "125,000" → 쉼표 빼고 정수 (단위: 만원)
    - dealYear/Month/Day → date
    - lawd_cd → SEOUL_LAWD_CODES로 gu 이름
    - excluUseAr, floor, buildYear → 숫자
    """
    raise NotImplementedError


def add_features(df: pd.DataFrame) -> pd.DataFrame:
    """date → year, month / 건물 나이 age = year - built_year 같은 파생 열 추가."""
    raise NotImplementedError


def split_by_date(df: pd.DataFrame, valid_months: int = VALID_MONTHS) -> tuple[pd.DataFrame, pd.DataFrame]:
    """무작위가 아니라 날짜순 분할: 마지막 valid_months 개월 = 검증."""
    raise NotImplementedError


def fit_transform(train: pd.DataFrame, valid: pd.DataFrame) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, FeatureSpec]:
    """train 기준으로 원핫·스케일러를 맞추고 train/valid 둘 다 변환한다.

    반환: X_train, y_train, X_valid, y_valid, spec

    TODO:
    - pd.get_dummies(CATEGORY_COLS) → valid는 .reindex(columns=train 열, fill_value=0)
    - StandardScaler는 **train에만 fit** (누수 방지), NUMERIC_COLS에만 적용
    - y = np.log1p(price)
    - spec에 열 순서, scaler mean_/scale_, gu 목록, 기준 달 채우기
    """
    raise NotImplementedError
