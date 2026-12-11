"""1단계: 실거래가 API → CSV 저장. 🚧 수업 밖(requests, XML 파싱)

학습 코드는 이 파일을 부르지 않는다. 한 번 모아서 CSV로 저장해 두고 학습은 CSV만 읽는다.

실행: python collect.py
"""

# import os
import pandas as pd

# from config import API_URL, RAW_CSV, SEOUL_LAWD_CODES
from config import RAW_CSV


def get_service_key() -> str:
    """환경변수(.env)에서 인증키를 읽는다. 코드에 키를 직접 쓰지 않는다.

    TODO: python-dotenv의 load_dotenv() → os.environ에서 DATA_GO_KR_SERVICE_KEY 꺼내기. 없으면 에러.
    """
    raise NotImplementedError


def fetch_month(lawd_cd: str, deal_ymd: str, service_key: str) -> list[dict]:
    """구 하나 × 한 달 치 거래를 모두 받아 dict 목록으로 돌려준다.

    TODO:
    - requests.get(API_URL, params={...}) 로 호출 (serviceKey, LAWD_CD, DEAL_YMD, pageNo, numOfRows)
    - 처음 한 번은 print(response.text[:2000]) 로 실제 XML 태그 확인
    - resultCode 확인 (22: 하루 한도 초과, 23: 초당 호출 초과)
    - totalCount 보고 pageNo 늘려 가며 끝까지 받기, 호출 사이 time.sleep
    - parse_items()로 item 목록 변환
    """
    raise NotImplementedError


def parse_items(xml_text: str) -> list[dict]:
    """응답 XML에서 <item> 들을 꺼내 {태그: 값} dict 목록으로 만든다.

    TODO: xml.etree.ElementTree.fromstring → .iter("item") → 자식 태그를 dict로
    """
    raise NotImplementedError


def month_range(start_ym: str, end_ym: str) -> list[str]:
    """'202401' ~ '202512' 처럼 YYYYMM 목록을 만든다.

    TODO: pd.period_range(...) 활용하면 짧게 됨
    """
    raise NotImplementedError


def collect(start_ym: str, end_ym: str) -> pd.DataFrame:
    """모든 구 × 모든 달을 돌며 받아서 DataFrame 하나로 합친다.

    TODO:
    - SEOUL_LAWD_CODES × month_range 이중 반복
    - 행마다 lawd_cd(요청한 코드)를 붙여 두기 (응답에는 구 이름이 없음)
    """
    raise NotImplementedError


def main() -> None:
    # TODO: 기간 정하기 (최근 1~2개월은 신고 지연으로 거래가 적으니 빼는 걸 고려)
    df = collect(start_ym="TODO", end_ym="TODO")
    RAW_CSV.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(RAW_CSV, index=False)
    print(f"saved {len(df):,} rows → {RAW_CSV}")


if __name__ == "__main__":
    main()
