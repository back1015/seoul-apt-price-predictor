export function formatArea(area: number, mode: "both" | "pyeong" | "chart" = "both"): string {
    if (!Number.isFinite(area) || area <= 0) return "";

    const pyeong = Math.round(area / 3.3058);
    if (mode === "pyeong") return `${pyeong}평`;

    const sqm = mode === "chart" ? Number(area.toFixed(2)) : area;
    return `${sqm}㎡ (${pyeong}평)`;
}
