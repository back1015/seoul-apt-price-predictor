"""2단계: 전처리. 모델과 독립된 모듈 (경계 1).

어떤 모델이든 여기서 만든 같은 X, y를 받는다.
웹도 같은 전처리를 해야 하므로, 전처리 정보는 FeatureSpec 하나에 모아 model.json으로 내보낸다.
"""

from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler

from config import (
    CATEGORY_COLS,
    MIN_DONG_TRADES,
    NUMERIC_COLS,
    RAW_CSV,
    SEOUL_LAWD_CODES,
    TARGET_COL,
    VALID_MONTHS,
)


@dataclass
class FeatureSpec:
    """웹으로 가져갈 전처리 정보. model.json의 공통 영역이 된다."""

    features: list[str] = field(default_factory=list)  # 원핫 후 최종 열 순서
    scaler_cols: list[str] = field(default_factory=list)  # 스케일링한 열
    scaler_mean: list[float] = field(default_factory=list)
    scaler_scale: list[float] = field(default_factory=list)
    gu_list: list[str] = field(default_factory=list)  # 드롭다운용
    dong_groups: dict[str, dict[str, str]] = field(default_factory=dict)  # {구: {동: 묶음 이름}}
    reference_ym: str = ""  # 웹 폼의 "거래 시점"으로 고정할 달 (YYYY-MM)


def load_raw(path: Path = RAW_CSV) -> pd.DataFrame:
    """collect.py가 저장한 CSV를 읽는다."""
    return pd.read_csv(path, dtype=str)


def clean(raw: pd.DataFrame) -> pd.DataFrame:
    """API 원본을 학습에 쓸 수 있는 표로 정리한다.

    - 해제된 거래(cdealType == "O")는 뺀다
    - 글자로 읽은 값을 숫자·날짜로 바꾼다
    - 열 이름을 프로젝트에서 쓰는 이름으로 맞춘다

    반환 열: date, gu, dong, apt_name, area, floor, built_year, price(만원)
    """
    df = raw.copy()  # 원본은 건드리지 말자

    # 해제된 거래 제거 (정상 거래는 cdealType이 비어 있음)
    df = df[df["cdealType"] != "O"]
    df["price"] = df["dealAmount"].str.replace(",", "").astype(int)
    df["area"] = df["excluUseAr"].astype(float)
    df["floor"] = df["floor"].astype(int)
    df["built_year"] = df["buildYear"].astype(int)

    # date 열 만들기
    df["date"] = pd.to_datetime(
        df["dealYear"] + "-" + df["dealMonth"] + "-" + df["dealDay"],
        format="%Y-%m-%d",
    )

    df["gu"] = df["lawd_cd"].map(SEOUL_LAWD_CODES)
    assert df["gu"].notna().all(), "SEOUL_LAWD_CODES에 없는 구 코드가 있어요"

    # 열 이름을 맞추고 필요한 8개 열만 남기기
    df = df.rename(columns={"umdNm": "dong", "aptNm": "apt_name"})[
        ["date", "gu", "dong", "apt_name", "area", "floor", "built_year", "price"]
    ]

    return df


def add_features(df: pd.DataFrame) -> pd.DataFrame:
    """date → year, month / 건물 나이 age = year - built_year 같은 파생 열 추가. / gu_dong = gu + dong 파생 열 추가"""
    df = df.copy()
    df["year"] = df["date"].dt.year
    df["month"] = df["date"].dt.month
    df["age"] = (df["year"] - df["built_year"]).clip(lower=0)
    df["gu_dong"] = df["gu"] + "_" + df["dong"]

    return df


def split_by_date(
    df: pd.DataFrame, valid_months: int = VALID_MONTHS
) -> tuple[pd.DataFrame, pd.DataFrame]:
    """무작위가 아니라 날짜순 분할: 마지막 valid_months 개월 = 검증."""
    ym = df["date"].dt.to_period("M")
    last_train_ym = ym.max() - valid_months

    train = df[ym <= last_train_ym].copy()
    valid = df[ym > last_train_ym].copy()

    return train, valid


def fit_transform(
    train: pd.DataFrame, valid: pd.DataFrame
) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, FeatureSpec]:
    """train 기준으로 원핫·스케일러를 맞추고 train/valid 둘 다 변환한다.

    반환: X_train, y_train, X_valid, y_valid, spec

    - 거래가 적은 동은 "구_기타"로 묶어 원핫으로 바꾸고, valid 열은 train 열 순서에 맞춘다
    - 스케일러는 train에만 fit하고 숫자 열에만 적용한다 (누수 방지)
    - y는 log1p(price)
    - spec에는 웹이 같은 전처리를 하는 데 필요한 값을 담는다
    """

    # 거래가 적은 동은 "구_기타"로 묶는다. 기준은 train에서만 센다 (누수 방지)
    train, valid = train.copy(), valid.copy()
    dong_count = train.groupby("gu_dong").size()
    big_dongs = dong_count[dong_count >= MIN_DONG_TRADES].index

    for part in (train, valid):
        part["dong_group"] = part["gu_dong"].where(
            part["gu_dong"].isin(big_dongs), part["gu"] + "_기타"
        )
    unseen = set(valid["dong_group"]) - set(train["dong_group"])
    assert not unseen, f"train에 없는 동 묶음이 있어요: {unseen}"

    # 웹 드롭다운용: 구 → 동 → 묶음 이름. valid에만 있는 동도 고를 수 있게 둘 다 모은다
    both = pd.concat([train, valid])
    dong_groups = {
        str(gu): dict(zip(part["dong"], part["dong_group"])) for gu, part in both.groupby("gu")
    }

    feature_cols = NUMERIC_COLS + CATEGORY_COLS
    X_train = pd.get_dummies(train[feature_cols], columns=CATEGORY_COLS, dtype=float)
    X_valid = pd.get_dummies(valid[feature_cols], columns=CATEGORY_COLS, dtype=float).reindex(
        columns=X_train.columns, fill_value=0
    )

    scaler = StandardScaler()
    X_train[NUMERIC_COLS] = scaler.fit_transform(X_train[NUMERIC_COLS])
    X_valid[NUMERIC_COLS] = scaler.transform(X_valid[NUMERIC_COLS])

    # price log1p 적용
    y_train = np.log1p(train[TARGET_COL].to_numpy())
    y_valid = np.log1p(valid[TARGET_COL].to_numpy())

    spec = FeatureSpec(
        features=X_train.columns.to_list(),
        scaler_cols=NUMERIC_COLS,
        scaler_mean=scaler.mean_.tolist(),  # type: ignore
        scaler_scale=scaler.scale_.tolist(),  # type: ignore
        gu_list=sorted(train["gu"].unique()),
        dong_groups=dong_groups,
        reference_ym=valid["date"].max().strftime("%Y-%m"),
    )

    return X_train.to_numpy(), y_train, X_valid.to_numpy(), y_valid, spec
