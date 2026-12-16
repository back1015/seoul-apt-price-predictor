import type { AptInput, PredictionResult } from "@/components/price-calculator";
import type { LinearModel, Model } from "./model";
import { buildVector } from "./preprocess.ts";

export const runners = {
    linear: {
        label: "선형회귀",
        forward(x: number[], model: LinearModel) {
            return model.coef.reduce((sum, weight, i) => sum + weight * x[i], model.intercept);
        },
    },
};

export function predict(input: AptInput, model: Model): PredictionResult[] {
    const x = buildVector(input, model.preprocess);
    return Object.entries(model.models).map(([type, weights]) => {
        const runner = runners[type as keyof typeof runners];
        if (!Object.hasOwn(runners, type)) throw new Error("지원하지 않는 모델: " + type);
        return {
            id: type,
            label: runner.label,
            priceManwon: Math.expm1(runner.forward(x, weights)),
        };
    });
}
