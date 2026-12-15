"""1단계: 실거래가 API → CSV 저장. 🚧 수업 밖(requests, XML 파싱)

학습 코드는 이 파일을 부르지 않는다. 한 번 모아서 CSV로 저장해 두고 학습은 CSV만 읽는다.

실행:
    python collect.py            # 서울 25개 구 × 최근 완료 36개월 (약 900번 호출)
    python collect.py --sample   # 시험: 구 2개 × 2개월만
"""

import argparse
import os
import time
import xml.etree.ElementTree as ET

import pandas as pd
import requests
from dotenv import load_dotenv

from config import API_URL, ML_DIR, RAW_CSV, SEOUL_LAWD_CODES

ENV_KEY_NAME = "DATA_GO_KR_SERVICE_KEY"
ROWS_PER_PAGE = 1000  # 한 번에 받을 최대 행 수
CALL_INTERVAL = 0.2  # 호출 사이 쉬는 시간(초). 초당 호출 제한 방지
MAX_RETRIES = 3  # 네트워크 오류·초당 호출 초과 시 재시도 횟수
REPORT_LAG_MONTHS = 2  # 신고 지연(30일) 때문에 빼는 최근 개월 수
COLLECT_MONTHS = 36  # 모을 기간(개월)

OK_CODES = {"000", "00"}  # 정상 resultCode (API 버전에 따라 두 형태)
DAILY_LIMIT_CODE = "22"  # 하루 호출 한도 초과
RATE_LIMIT_CODE = "23"  # 초당 호출 초과


class DailyLimitExceeded(Exception):
    """하루 호출 한도 초과(resultCode 22). 더 호출해도 소용없으니 멈춘다."""


def get_service_key() -> str:
    """환경변수(.env)에서 인증키를 읽는다. 코드에 키를 직접 쓰지 않는다."""
    load_dotenv(ML_DIR / ".env")
    if not (key := os.environ.get(ENV_KEY_NAME, "").strip()):
        raise RuntimeError(f"ml/.env에 {ENV_KEY_NAME}가 없어요. .env.example을 참고해 Decoding 키를 넣으세요.")
    return key


def _mask(text: str, secret: str) -> str:
    """에러 메시지에 인증키가 섞여 나오지 않도록 가린다. (요청 URL에 키가 들어 있음)"""
    return text.replace(secret, "***")


def parse_header(xml_text: str) -> tuple[str, str, int]:
    """응답 XML에서 (resultCode, resultMsg, totalCount)를 꺼낸다.

    정상 응답: <response><header><resultCode>…  /  게이트웨이 에러: <cmmMsgHeader><returnReasonCode>…
    """
    try:
        root = ET.fromstring(xml_text)
    except ET.ParseError:
        return "PARSE_ERROR", xml_text[:200].strip(), 0

    code = root.findtext(".//resultCode") or root.findtext(".//returnReasonCode") or "UNKNOWN"
    msg = root.findtext(".//resultMsg") or root.findtext(".//returnAuthMsg") or ""
    total = int(root.findtext(".//totalCount") or 0)
    return code.strip(), msg.strip(), total


def parse_items(xml_text: str) -> list[dict]:
    """응답 XML에서 <item> 들을 꺼내 {태그: 값} dict 목록으로 만든다.

    값은 문자열 그대로 두고 앞뒤 공백만 정리한다. 숫자 변환·쉼표 제거는 preprocess.clean()의 몫.
    """
    root = ET.fromstring(xml_text)
    return [
        {child.tag: (child.text or "").strip() for child in item}
        for item in root.iter("item")
    ]


def _request_page(params: dict, service_key: str) -> str:
    """한 페이지 호출. 네트워크 오류·초당 호출 초과는 잠깐 쉬고 다시 시도한다."""
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            response = requests.get(API_URL, params=params, timeout=15)
            response.raise_for_status()
        except requests.RequestException as error:
            if attempt == MAX_RETRIES:
                raise RuntimeError(f"API 호출 실패: {_mask(str(error), service_key)}") from None
            time.sleep(2 * attempt)
            continue

        code, _, _ = parse_header(response.text)
        if code == RATE_LIMIT_CODE and attempt < MAX_RETRIES:
            time.sleep(2 * attempt)
            continue
        return response.text

    raise RuntimeError("API 호출 재시도 횟수를 넘었어요.")


def fetch_month(lawd_cd: str, deal_ymd: str, service_key: str) -> list[dict]:
    """구 하나 × 한 달 치 거래를 모두 받아 dict 목록으로 돌려준다."""
    rows: list[dict] = []
    page = 1
    while True:
        params = {
            "serviceKey": service_key,  # Decoding 키. requests가 알아서 인코딩한다
            "LAWD_CD": lawd_cd,
            "DEAL_YMD": deal_ymd,
            "pageNo": page,
            "numOfRows": ROWS_PER_PAGE,
        }
        xml_text = _request_page(params, service_key)

        code, msg, total = parse_header(xml_text)
        if code == DAILY_LIMIT_CODE:
            raise DailyLimitExceeded(msg)
        if code not in OK_CODES:
            raise RuntimeError(f"API 에러 (resultCode={code}): {_mask(msg, service_key)}")

        rows += parse_items(xml_text)
        time.sleep(CALL_INTERVAL)

        if len(rows) >= total or page * ROWS_PER_PAGE >= total:
            return rows
        page += 1


def month_range(start_ym: str, end_ym: str) -> list[str]:
    """'202401' ~ '202512' 처럼 YYYYMM 목록을 만든다."""
    return [p.strftime("%Y%m") for p in pd.period_range(start_ym, end_ym, freq="M")]


def default_period(today: pd.Timestamp = None) -> tuple[str, str]:
    """신고 지연 개월을 뺀 '최근 완료 COLLECT_MONTHS개월'의 (시작, 끝) YYYYMM."""
    end = pd.Period(today or pd.Timestamp.today(), freq="M") - REPORT_LAG_MONTHS
    start = end - (COLLECT_MONTHS - 1)
    return start.strftime("%Y%m"), end.strftime("%Y%m")


def collect(start_ym: str, end_ym: str, lawd_codes: dict = None) -> pd.DataFrame:
    """모든 구 × 모든 달을 돌며 받아서 DataFrame 하나로 합친다.

    하루 한도(22)에 걸리면 그때까지 모은 것만 돌려준다.
    """
    lawd_codes = lawd_codes or SEOUL_LAWD_CODES
    service_key = get_service_key()
    months = month_range(start_ym, end_ym)
    jobs = [(code, gu, ym) for code, gu in lawd_codes.items() for ym in months]

    rows: list[dict] = []
    for i, (lawd_cd, gu, deal_ymd) in enumerate(jobs, start=1):
        try:
            items = fetch_month(lawd_cd, deal_ymd, service_key)
        except DailyLimitExceeded:
            print(f"⚠️  하루 호출 한도 초과 — 여기까지({i - 1}/{len(jobs)}) 모은 것만 저장해요.")
            break
        rows += [{**item, "lawd_cd": lawd_cd} for item in items]  # 응답엔 구 정보가 없어 붙여 둔다
        print(f"[{i}/{len(jobs)}] {gu} {deal_ymd} → {len(items):,}건 (누적 {len(rows):,})")

    return pd.DataFrame(rows)


def main() -> None:
    parser = argparse.ArgumentParser(description="실거래가 API → CSV")
    parser.add_argument("--sample", action="store_true", help="구 2개 × 2개월만 시험 수집")
    args = parser.parse_args()

    start_ym, end_ym = default_period()
    lawd_codes = None
    out_path = RAW_CSV
    if args.sample:
        start_ym = (pd.Period(end_ym, freq="M") - 1).strftime("%Y%m")
        lawd_codes = {code: SEOUL_LAWD_CODES[code] for code in ("11680", "11110")}  # 강남구, 종로구
        out_path = RAW_CSV.with_name(f"{RAW_CSV.stem}_sample.csv")

    print(f"기간 {start_ym} ~ {end_ym}, 구 {len(lawd_codes or SEOUL_LAWD_CODES)}개")
    df = collect(start_ym, end_ym, lawd_codes)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(out_path, index=False)
    print(f"saved {len(df):,} rows → {out_path}")


if __name__ == "__main__":
    main()
