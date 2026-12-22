import type { AptInput } from "@/components/price-calculator";
import type { Preprocess } from "./model";

export function buildVector(input: AptInput, spec: Preprocess): number[] {
    if (!Object.hasOwn(spec.dong_groups, input.gu))
        throw new Error("알 수 없는 자치구: " + input.gu);
    const dongs = spec.dong_groups[input.gu];
    if (!Object.hasOwn(dongs, input.dong)) throw new Error("알 수 없는 동: " + input.dong);
    const feature = "dong_group_" + dongs[input.dong];
    if (!spec.features.includes(feature)) throw new Error("동 피처 누락: " + feature);
    const [year, month] = spec.reference_ym.split("-").map(Number);
    const values: Record<string, number> = {
        area: input.area,
        floor: input.floor,
        age: Math.max(0, year - input.builtYear),
        year,
        month,
        [feature]: 1,
    };
    const { cols, mean, scale } = spec.scaler;
    cols.forEach((name, i) => {
        values[name] = (values[name] - mean[i]) / scale[i];
    });
    return spec.features.map((name) => values[name] ?? 0);
}
