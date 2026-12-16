export interface FormatPriceOptions {
    prefix?: string;
}

export interface PricePart {
    type: "prefix" | "number" | "unit" | "space";
    text: string;
}

export function formatPriceParts(
    priceManwon: number,
    options: FormatPriceOptions = {},
): PricePart[] {
    const { prefix = "약 " } = options;
    if (!Number.isFinite(priceManwon)) {
        return [{ type: "number", text: "-" }];
    }

    const rounded = Math.round(priceManwon);
    const sign = rounded < 0 ? "-" : "";
    const abs = Math.abs(rounded);
    const eok = Math.floor(abs / 10_000);
    const man = abs % 10_000;

    const parts: PricePart[] = [];
    if (prefix) {
        parts.push({ type: "prefix", text: prefix });
    }

    if (eok > 0 && man > 0) {
        parts.push(
            { type: "number", text: `${sign}${eok.toLocaleString("ko-KR")}` },
            { type: "unit", text: "억" },
            { type: "space", text: " " },
            { type: "number", text: man.toLocaleString("ko-KR") },
            { type: "unit", text: "만원" },
        );
        return parts;
    }

    if (eok > 0) {
        parts.push(
            { type: "number", text: `${sign}${eok.toLocaleString("ko-KR")}` },
            { type: "unit", text: "억원" },
        );
        return parts;
    }

    parts.push(
        { type: "number", text: `${sign}${man.toLocaleString("ko-KR")}` },
        { type: "unit", text: "만원" },
    );
    return parts;
}

export function formatPriceManwon(priceManwon: number, options: FormatPriceOptions = {}): string {
    return formatPriceParts(priceManwon, options)
        .map((part) => part.text)
        .join("");
}
