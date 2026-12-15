import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { PriceInputForm } from "./price-input-form";
import { PriceResultCards } from "./price-result-cards";
import type { AptInput, InputBounds, PredictionResult } from "./types";

export interface PriceCalculatorViewProps {
    guOptions: readonly string[];
    bounds: InputBounds;
    value: AptInput;
    onChange: (next: AptInput) => void;
    onInvalidInput?: () => void;
    onSubmit?: (validInput: AptInput) => void;
    areaPresets?: readonly number[];
    predictions: readonly PredictionResult[];
    isDemo?: boolean;
    referenceMonth?: string;
    disabled?: boolean;
    emptyMessage?: string;
}

export function PriceCalculatorView({
    guOptions,
    bounds,
    value,
    onChange,
    onInvalidInput,
    onSubmit,
    areaPresets,
    predictions,
    isDemo = false,
    referenceMonth,
    disabled = false,
    emptyMessage,
}: PriceCalculatorViewProps) {
    return (
        <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
            <header className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex flex-col gap-1">
                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        아파트 시세 예측 계산기
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        조건을 입력하면 실거래가 기반 모델의 예상 거래가를 확인할 수 있어요.
                    </p>
                </div>
                {referenceMonth && (
                    <Badge variant="secondary" className="w-fit shrink-0">
                        {referenceMonth}
                    </Badge>
                )}
            </header>

            <section
                aria-label="시세 계산"
                className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12"
            >
                <div className="lg:col-span-5">
                    <PriceInputForm
                        guOptions={guOptions}
                        bounds={bounds}
                        value={value}
                        onChange={onChange}
                        onInvalidInput={onInvalidInput}
                        onSubmit={onSubmit}
                        areaPresets={areaPresets}
                        disabled={disabled}
                    />
                </div>
                <div className="lg:col-span-7">
                    <PriceResultCards
                        predictions={predictions}
                        isDemo={isDemo}
                        emptyMessage={emptyMessage}
                    />
                </div>
            </section>

            <footer className="mt-auto flex flex-col gap-3 pt-4">
                <Separator />
                <p className="text-xs text-muted-foreground">
                    자료: 국토교통부 실거래가 공개시스템 (공공데이터포털)
                    {referenceMonth ? ` · ${referenceMonth}` : ""}
                </p>
            </footer>
        </div>
    );
}
