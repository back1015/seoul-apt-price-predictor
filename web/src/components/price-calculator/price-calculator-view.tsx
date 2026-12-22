import { Building2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatArea } from "@/lib/format-area";
import { Separator } from "@/components/ui/separator";

import { AreaPriceChart } from "./area-price-chart";
import { formatFloorLabel } from "./format-floor";
import { PriceInputForm } from "./price-input-form";
import { PriceResultCards } from "./price-result-cards";
import { ThemeToggle } from "./theme-toggle";
import type {
    AptInput,
    AreaCurveData,
    ConditionItem,
    DongOption,
    GuMapData,
    InputBounds,
    InputField,
    NumericInputField,
    PredictionResult,
    Theme,
} from "./types";

export interface PriceCalculatorViewProps {
    guOptions: readonly string[];
    dongOptions: readonly DongOption[];
    guMap?: GuMapData;
    bounds: InputBounds;
    value: AptInput;
    onChange: (next: AptInput, field: InputField) => void;
    onInvalidInput?: (field: NumericInputField) => void;
    onSubmit?: (validInput: AptInput) => void;
    areaPresets?: readonly number[];
    predictions: readonly PredictionResult[];
    areaCurve?: AreaCurveData | null;
    isDemo?: boolean;
    referenceMonth?: string;
    disabled?: boolean;
    emptyMessage?: string;
    theme?: Theme;
    onThemeToggle?: () => void;
}

const UPCOMING_TABS = ["예산 우선", "조건 우선"] as const;

export function PriceCalculatorView({
    guOptions,
    dongOptions,
    guMap,
    bounds,
    value,
    onChange,
    onInvalidInput,
    onSubmit,
    areaPresets,
    predictions,
    areaCurve,
    isDemo = false,
    referenceMonth,
    disabled = false,
    emptyMessage,
    theme,
    onThemeToggle,
}: PriceCalculatorViewProps) {
    const selectedDong = dongOptions.find((option) => option.name === value.dong);
    const dongGrouped = Boolean(selectedDong?.grouped);
    const conditionItems: readonly ConditionItem[] = [
        { kind: "gu", text: value.dong ? `${value.gu} ${value.dong}` : value.gu },
        { kind: "area", text: formatArea(value.area) },
        { kind: "floor", text: formatFloorLabel(value.floor) },
        { kind: "builtYear", text: `${value.builtYear}년` },
    ];

    return (
        <div className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8">
            <header className="flex flex-wrap items-end justify-between gap-4">
                <div className="flex flex-col gap-1.5">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-primary sm:text-sm">
                        <Building2 className="size-4 shrink-0" aria-hidden="true" />
                        실거래가 기반 예상 시세
                    </span>
                    <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                        아파트 시세 예측 계산기
                    </h1>
                    <p className="text-sm text-muted-foreground sm:text-[15px]">
                        조건을 입력하면 실거래가 기반 모델의 예상 거래가를 알기 쉽게 보여드려요.
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {isDemo && (
                        <div
                            role="status"
                            className="inline-flex min-h-11 items-center gap-2 rounded-full border border-demo-border bg-demo-bg px-3.5 py-2 text-xs font-bold text-demo-foreground sm:text-[13px]"
                        >
                            <span
                                className="size-2 shrink-0 rounded-full bg-amber-600"
                                aria-hidden="true"
                            />
                            예시 데이터 표시 중 (모델 연결 전)
                        </div>
                    )}
                    {referenceMonth && (
                        <Badge
                            variant="secondary"
                            className="min-h-11 rounded-full px-3.5 text-xs font-semibold"
                        >
                            {referenceMonth}
                        </Badge>
                    )}
                    {onThemeToggle && <ThemeToggle theme={theme} onToggle={onThemeToggle} />}
                </div>
            </header>

            <nav
                aria-label="계산기 메뉴"
                className="grid w-full grid-cols-3 gap-1.5 rounded-lg border bg-card p-1.5 sm:inline-flex sm:w-fit sm:rounded-full"
            >
                <button
                    type="button"
                    aria-current="page"
                    className="inline-flex min-h-11 items-center justify-center rounded-md bg-tab-active px-3 text-sm font-semibold text-tab-active-foreground sm:rounded-full sm:px-5 sm:text-[15px]"
                >
                    시세 계산
                </button>
                {UPCOMING_TABS.map((label) => (
                    <button
                        key={label}
                        type="button"
                        disabled
                        className="inline-flex min-h-11 cursor-not-allowed flex-col items-center justify-center gap-0.5 rounded-md px-2 py-1 text-xs font-semibold text-muted-foreground sm:flex-row sm:gap-1.5 sm:rounded-full sm:px-4 sm:text-sm"
                    >
                        <span>{label}</span>
                        <span className="rounded-full bg-muted px-1.5 py-0.5 text-[11px] leading-none font-semibold text-muted-foreground">
                            준비 중
                        </span>
                    </button>
                ))}
            </nav>

            <section
                aria-label="시세 계산"
                className="grid grid-cols-1 gap-7 lg:grid-cols-[390px_minmax(0,1fr)] lg:items-stretch"
            >
                <div className="flex min-w-0 flex-col">
                    <PriceInputForm
                        guOptions={guOptions}
                        dongOptions={dongOptions}
                        guMap={guMap}
                        bounds={bounds}
                        value={value}
                        onChange={onChange}
                        onInvalidInput={onInvalidInput}
                        onSubmit={onSubmit}
                        areaPresets={areaPresets}
                        disabled={disabled}
                    />
                </div>
                <div className="flex min-w-0 flex-col gap-5">
                    <PriceResultCards
                        predictions={predictions}
                        isDemo={isDemo}
                        emptyMessage={emptyMessage}
                        conditionItems={conditionItems}
                        dongGrouped={dongGrouped}
                        floor={value.floor}
                        guMap={guMap}
                        selectedGu={value.gu}
                    />
                    {areaCurve && (
                        <AreaPriceChart
                            data={areaCurve}
                            onAreaSelect={(area) => onChange({ ...value, area }, "area")}
                            disabled={disabled}
                        />
                    )}
                </div>
            </section>

            <footer className="mt-auto flex flex-col gap-4 pt-6">
                <Separator />
                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 text-xs text-muted-foreground sm:text-[13px]">
                    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 break-keep">
                        <span>
                            자료: 국토교통부 실거래가 공개시스템 (공공데이터포털)
                            {referenceMonth ? ` · ${referenceMonth}` : ""}
                        </span>
                        {guMap && (
                            <>
                                <span aria-hidden="true" className="hidden sm:inline">
                                    ·
                                </span>
                                <span>지도 경계: 국가데이터처 SGIS (2025년)</span>
                            </>
                        )}
                    </p>
                    <p>예측은 참고용이에요</p>
                </div>
            </footer>
        </div>
    );
}
