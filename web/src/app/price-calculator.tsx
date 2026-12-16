"use client";

import { useState } from "react";

import {
    PriceCalculatorView,
    type AptInput,
    type PredictionResult,
} from "@/components/price-calculator";
import type { Model } from "@/lib/model";
import { predict } from "@/lib/predict";

const BOUNDS = {
    area: { min: 10.78, max: 317.36 },
    floor: { min: -2, max: 68 },
    builtYear: { min: 1961, max: 2026 },
};

const INITIAL_INPUT: AptInput = { gu: "마포구", area: 84, floor: 10, builtYear: 2010 };
const AREA_PRESETS = [59, 84, 114];

export default function PriceCalculator({ model }: { model: Model }) {
    const { gu_list, reference_ym } = model.preprocess;
    const [year, month] = reference_ym.split("-").map(Number);
    const [input, setInput] = useState({
        ...INITIAL_INPUT,
        gu: gu_list.includes(INITIAL_INPUT.gu) ? INITIAL_INPUT.gu : gu_list[0],
    });
    const [predictions, setPredictions] = useState<PredictionResult[]>([]);

    function handleInputChange(nextInput: AptInput) {
        setInput(nextInput);
        setPredictions([]);
    }

    function handleSubmit(validInput: AptInput) {
        setPredictions(predict(validInput, model));
    }

    return (
        <main className="flex flex-1 flex-col">
            <PriceCalculatorView
                guOptions={gu_list}
                bounds={BOUNDS}
                value={input}
                onChange={handleInputChange}
                onInvalidInput={() => setPredictions([])}
                onSubmit={handleSubmit}
                areaPresets={AREA_PRESETS}
                predictions={predictions}
                referenceMonth={`${year}년 ${month}월 기준`}
                emptyMessage="시세 계산하기를 누르면 예상 거래가가 표시됩니다."
            />
        </main>
    );
}
