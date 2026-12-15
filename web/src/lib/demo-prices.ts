import type { AptInput, InputBounds, PredictionResult } from "@/components/price-calculator";

export const DEMO_DISTRICTS = [
    "강남구",
    "강동구",
    "강북구",
    "강서구",
    "관악구",
    "광진구",
    "구로구",
    "금천구",
    "노원구",
    "도봉구",
    "동대문구",
    "동작구",
    "마포구",
    "서대문구",
    "서초구",
    "성동구",
    "성북구",
    "송파구",
    "양천구",
    "영등포구",
    "용산구",
    "은평구",
    "종로구",
    "중구",
    "중랑구",
];

export const DEMO_BOUNDS: InputBounds = {
    area: { min: 10, max: 300 },
    floor: { min: -5, max: 80 },
    builtYear: { min: 1960, max: 2026 },
};

export function calculateDemoPrices({ gu, area, floor, builtYear }: AptInput): PredictionResult[] {
    // 구별 차이는 목록 순서로 만든 예시이며 실제 시세와 무관합니다.
    const districtIndex = DEMO_DISTRICTS.indexOf(gu);
    const price =
        20_000 + area * 1_000 + floor * 300 + (builtYear - 1960) * 500 + districtIndex * 500;

    return [
        { id: "demo-a", label: "예시 A", priceManwon: Math.round(price) },
        { id: "demo-b", label: "예시 B", priceManwon: Math.round(price * 1.04), highlight: true },
    ];
}
