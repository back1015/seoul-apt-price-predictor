import type { AptInput } from "@/components/price-calculator";
import type { Preprocess } from "./model";

export function buildVector(input: AptInput, spec: Preprocess): number[] {
    if (!spec.gu_list.includes(input.gu)) throw new Error("알 수 없는 자치구: " + input.gu);
    const [year, month] = spec.reference_ym.split("-").map(Number);
    const values: Record<string, number> = {
        area: input.area,
        floor: input.floor,
        age: Math.max(0, year - input.builtYear),
        year,
        month,
        ["gu_" + input.gu]: 1,
    };
    const { cols, mean, scale } = spec.scaler;
    cols.forEach((name, i) => {
        values[name] = (values[name] - mean[i]) / scale[i];
    });
    return spec.features.map((name) => values[name] ?? 0);
}
