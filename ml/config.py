"""경로·상수 모음. 다른 파일은 여기 값만 가져다 쓴다."""

from pathlib import Path

ML_DIR = Path(__file__).resolve().parent
DATA_DIR = ML_DIR / "data"  # 원본 CSV (git 제외)
RAW_CSV = DATA_DIR / "apt_trades.csv"  # collect.py 결과
MODEL_JSON = ML_DIR.parent / "web" / "public" / "model.json"  # 웹이 읽는 파일

SCHEMA_VERSION = 2  # model.json 규격 버전. 규격이 바뀌면 올린다.

API_URL = "https://apis.data.go.kr/1613000/RTMSDataSvcAptTrade/getRTMSDataSvcAptTrade"

# 법정동코드 앞 5자리(LAWD_CD) → 구 이름. 전국 확장 시 여기에 시·군·구를 추가한다.
SEOUL_LAWD_CODES: dict[str, str] = {
    "11110": "종로구",
    "11140": "중구",
    "11170": "용산구",
    "11200": "성동구",
    "11215": "광진구",
    "11230": "동대문구",
    "11260": "중랑구",
    "11290": "성북구",
    "11305": "강북구",
    "11320": "도봉구",
    "11350": "노원구",
    "11380": "은평구",
    "11410": "서대문구",
    "11440": "마포구",
    "11470": "양천구",
    "11500": "강서구",
    "11530": "구로구",
    "11545": "금천구",
    "11560": "영등포구",
    "11590": "동작구",
    "11620": "관악구",
    "11650": "서초구",
    "11680": "강남구",
    "11710": "송파구",
    "11740": "강동구",
}

# 숫자 피처(StandardScaler 적용 대상)와 범주 피처(원핫 대상)
NUMERIC_COLS = ["area", "floor", "age", "year", "month"]
CATEGORY_COLS = ["dong_group"]
TARGET_COL = "price"

VALID_MONTHS = 6  # 날짜순 분할: 마지막 N개월을 검증용으로
RANDOM_SEED = 42
MIN_DONG_TRADES = 30
