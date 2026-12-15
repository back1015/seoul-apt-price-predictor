"use client";

import { useState } from "react";

import {
    PriceCalculatorView,
    type AptInput,
    type PredictionResult,
} from "@/components/price-calculator";
import { calculateDemoPrices, DEMO_BOUNDS, DEMO_DISTRICTS } from "@/lib/demo-prices";

const INITIAL_INPUT: AptInput = { gu: "마포구", area: 84, floor: 10, builtYear: 2010 };
const AREA_PRESETS = [59, 84, 114];

export default function Home() {
    const [input, setInput] = useState(INITIAL_INPUT);
    const [predictions, setPredictions] = useState<PredictionResult[]>([]);

    function handleInputChange(nextInput: AptInput) {
        setInput(nextInput);
        setPredictions([]);
    }

    function handleSubmit(validInput: AptInput) {
        setPredictions(calculateDemoPrices(validInput));
    }

    return (
        <main className="flex flex-1 flex-col">
            <PriceCalculatorView
                guOptions={DEMO_DISTRICTS}
                bounds={DEMO_BOUNDS}
                value={input}
                onChange={handleInputChange}
                onInvalidInput={() => setPredictions([])}
                onSubmit={handleSubmit}
                areaPresets={AREA_PRESETS}
                predictions={predictions}
                isDemo
                emptyMessage="시세 계산하기를 누르면 예시 거래가가 표시됩니다."
            />
        </main>
    );
}
