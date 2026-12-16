"use client";

import { useState } from "react";

import {
    PriceCalculatorView,
    type AptInput,
    type AreaCurveData,
    type PredictionResult,
} from "@/components/price-calculator";
import { AREA_PRESETS, buildAreaCurve } from "@/lib/area-curve";
import { guMap } from "@/lib/gu-map";
import type { Model } from "@/lib/model";
import { predict } from "@/lib/predict";

const BOUNDS = {
    area: { min: 10.78, max: 317.36 },
    floor: { min: -2, max: 68 },
    builtYear: { min: 1961, max: 2026 },
};

const INITIAL_INPUT: AptInput = { gu: "마포구", area: 84, floor: 10, builtYear: 2010 };

interface Calculation {
    predictions: PredictionResult[];
    areaCurve: AreaCurveData;
}

export default function PriceCalculator({ model }: { model: Model }) {
    const { gu_list, reference_ym } = model.preprocess;
    const [year, month] = reference_ym.split("-").map(Number);
    const [input, setInput] = useState({
        ...INITIAL_INPUT,
        gu: gu_list.includes(INITIAL_INPUT.gu) ? INITIAL_INPUT.gu : gu_list[0],
    });
    const [result, setResult] = useState<Calculation | null>(null);

    function handleInputChange(nextInput: AptInput) {
        setInput(nextInput);
        setResult(null);
    }

    function handleSubmit(validInput: AptInput) {
        const predictions = predict(validInput, model);
        setResult({ predictions, areaCurve: buildAreaCurve(validInput, model, predictions) });
    }

    return (
        <main className="flex flex-1 flex-col">
            <PriceCalculatorView
                guOptions={gu_list}
                guMap={guMap}
                bounds={BOUNDS}
                value={input}
                onChange={handleInputChange}
                onInvalidInput={() => setResult(null)}
                onSubmit={handleSubmit}
                areaPresets={AREA_PRESETS}
                predictions={result?.predictions ?? []}
                areaCurve={result?.areaCurve}
                referenceMonth={`${year}년 ${month}월 기준`}
                emptyMessage="시세 계산하기를 누르면 예상 거래가가 표시됩니다."
            />
        </main>
    );
}
