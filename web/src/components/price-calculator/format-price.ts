export interface FormatPriceOptions {
    prefix?: string;
}

export function formatPriceManwon(priceManwon: number, options: FormatPriceOptions = {}): string {
    const { prefix = "약 " } = options;
    if (!Number.isFinite(priceManwon)) {
        return "-";
    }

    const rounded = Math.round(priceManwon);
    const sign = rounded < 0 ? "-" : "";
    const abs = Math.abs(rounded);
    const eok = Math.floor(abs / 10_000);
    const man = abs % 10_000;

    if (eok > 0 && man > 0) {
        return `${prefix}${sign}${eok.toLocaleString("ko-KR")}억 ${man.toLocaleString("ko-KR")}만원`;
    }
    if (eok > 0) {
        return `${prefix}${sign}${eok.toLocaleString("ko-KR")}억원`;
    }
    return `${prefix}${sign}${man.toLocaleString("ko-KR")}만원`;
}
