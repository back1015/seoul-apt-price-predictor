"use client";

import { useState, useSyncExternalStore } from "react";

import {
    PriceCalculatorView,
    type AptInput,
    type InputField,
    type NumericInputField,
} from "@/components/price-calculator";
import { AREA_PRESETS, buildAreaCurve } from "@/lib/area-curve";
import { guMap } from "@/lib/gu-map";
import type { Model } from "@/lib/model";
import { predict } from "@/lib/predict";
import { getServerTheme, getTheme, subscribeTheme, toggleTheme } from "@/lib/theme";

const BOUNDS = {
    area: { min: 10.78, max: 317.36 },
    floor: { min: -2, max: 68 },
    builtYear: { min: 1961, max: 2026 },
};

const INITIAL_INPUT: AptInput = { gu: "마포구", area: 84, floor: 10, builtYear: 2010 };

type CalculationMode = "idle" | "live" | "invalid-area";

export default function PriceCalculator({ model }: { model: Model }) {
    const theme = useSyncExternalStore(subscribeTheme, getTheme, getServerTheme);
    const { gu_list, reference_ym } = model.preprocess;
    const [year, month] = reference_ym.split("-").map(Number);
    const [input, setInput] = useState({
        ...INITIAL_INPUT,
        gu: gu_list.includes(INITIAL_INPUT.gu) ? INITIAL_INPUT.gu : gu_list[0],
    });
    const [mode, setMode] = useState<CalculationMode>("idle");

    function handleInputChange(nextInput: AptInput, field: InputField) {
        setInput(nextInput);
        setMode((previous) => (field === "area" && previous !== "idle" ? "live" : "idle"));
    }

    function handleInvalidInput(field?: NumericInputField) {
        setMode((previous) => (field === "area" && previous !== "idle" ? "invalid-area" : "idle"));
    }

    function handleSubmit(validInput: AptInput) {
        setInput(validInput);
        setMode("live");
    }

    const predictions = mode === "live" ? predict(input, model) : [];
    const areaCurve = mode === "live" ? buildAreaCurve(input, model, predictions) : null;

    return (
        <main className="flex flex-1 flex-col">
            <PriceCalculatorView
                theme={theme}
                onThemeToggle={toggleTheme}
                guOptions={gu_list}
                guMap={guMap}
                bounds={BOUNDS}
                value={input}
                onChange={handleInputChange}
                onInvalidInput={handleInvalidInput}
                onSubmit={handleSubmit}
                areaPresets={AREA_PRESETS}
                predictions={predictions}
                areaCurve={areaCurve}
                referenceMonth={`${year}년 ${month}월 기준`}
                emptyMessage="시세 계산하기를 누르면 예상 거래가가 표시됩니다."
            />
        </main>
    );
}
