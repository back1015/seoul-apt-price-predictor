import type { AptInput, AreaCurveData } from "@/components/price-calculator";
import type { Model } from "./model";
import { predict } from "./predict.ts";

export const AREA_PRESETS = [59, 84, 114] as const;

export function buildAreaCurve(
    input: AptInput,
    model: Model,
    current = predict(input, model),
): AreaCurveData {
    const areas = new Set<number>(AREA_PRESETS);
    for (let area = 30; area <= 150; area += 5) {
        areas.add(area);
    }
    if (input.area >= 30 && input.area <= 150) {
        areas.add(input.area);
    }

    const points = [...areas]
        .sort((a, b) => a - b)
        .map((area) => {
            const results = area === input.area ? current : predict({ ...input, area }, model);
            return {
                area,
                pricesManwon: Object.fromEntries(
                    results.map(({ id, priceManwon }) => [id, priceManwon]),
                ),
            };
        });

    return {
        currentArea: input.area,
        series: current.map(({ id, label }) => ({ id, label })),
        points,
        summaryAreas: AREA_PRESETS,
    };
}
