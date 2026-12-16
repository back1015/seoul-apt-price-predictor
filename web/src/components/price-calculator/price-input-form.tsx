"use client";

import * as React from "react";
import { Calculator, ChevronDownIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatArea } from "@/lib/format-area";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

import { formatFloorLabel } from "./format-floor";
import { GuLocationMap } from "./gu-location-map";
import type { AptInput, GuMapData, InputBounds, InputField, NumericInputField } from "./types";

export interface PriceInputFormProps {
    guOptions: readonly string[];
    guMap?: GuMapData;
    bounds: InputBounds;
    value: AptInput;
    onChange: (next: AptInput, field: InputField) => void;
    onInvalidInput?: (field: NumericInputField) => void;
    onSubmit?: (validInput: AptInput) => void;
    areaPresets?: readonly number[];
    disabled?: boolean;
}

interface FieldErrors {
    gu?: string;
    area?: string;
    builtYear?: string;
}

function buildFloorOptions(min: number, max: number): number[] {
    const start = Math.ceil(min);
    const end = Math.floor(max);
    const options: number[] = [];
    for (let floor = start; floor <= end; floor += 1) {
        if (floor === 0) {
            continue;
        }
        options.push(floor);
    }
    return options;
}

function parseNumber(text: string): number | null {
    const trimmed = text.trim();
    if (trimmed === "") {
        return null;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function validateFields(
    gu: string,
    areaText: string,
    floor: number,
    builtYearText: string,
    guOptions: readonly string[],
    bounds: InputBounds,
): { errors: FieldErrors; parsed: AptInput | null } {
    const errors: FieldErrors = {};

    if (!gu.trim() || !guOptions.includes(gu)) {
        errors.gu = "자치구를 선택해 주세요.";
    }

    const area = parseNumber(areaText);
    if (area === null) {
        errors.area = "전용면적을 입력해 주세요.";
    } else if (Number.isNaN(area)) {
        errors.area = "전용면적은 숫자로 입력해 주세요.";
    } else if (area < bounds.area.min || area > bounds.area.max) {
        errors.area = `${formatArea(bounds.area.min)} ~ ${formatArea(bounds.area.max)} 사이로 입력해 주세요.`;
    }

    const builtYear = parseNumber(builtYearText);
    if (builtYear === null) {
        errors.builtYear = "준공연도를 입력해 주세요.";
    } else if (Number.isNaN(builtYear) || !Number.isInteger(builtYear)) {
        errors.builtYear = "준공연도는 정수로 입력해 주세요.";
    } else if (builtYear < bounds.builtYear.min || builtYear > bounds.builtYear.max) {
        errors.builtYear = `${bounds.builtYear.min}년 ~ ${bounds.builtYear.max}년 사이로 입력해 주세요.`;
    }

    const hasError = Object.keys(errors).length > 0;
    if (hasError || area === null || builtYear === null) {
        return { errors, parsed: null };
    }

    return {
        errors,
        parsed: {
            gu,
            area,
            floor,
            builtYear,
        },
    };
}

export function PriceInputForm({
    guOptions,
    guMap,
    bounds,
    value,
    onChange,
    onInvalidInput,
    onSubmit,
    areaPresets,
    disabled = false,
}: PriceInputFormProps) {
    const [areaText, setAreaText] = React.useState(() => String(value.area));
    const [builtYearText, setBuiltYearText] = React.useState(() => String(value.builtYear));
    const [prevValue, setPrevValue] = React.useState(value);

    if (prevValue.area !== value.area || prevValue.builtYear !== value.builtYear) {
        setPrevValue(value);
        if (prevValue.area !== value.area && parseNumber(areaText) !== value.area) {
            setAreaText(String(value.area));
        }
        if (
            prevValue.builtYear !== value.builtYear &&
            parseNumber(builtYearText) !== value.builtYear
        ) {
            setBuiltYearText(String(value.builtYear));
        }
    }

    const { errors, parsed } = validateFields(
        value.gu,
        areaText,
        value.floor,
        builtYearText,
        guOptions,
        bounds,
    );
    const isValid = parsed !== null;
    const area = parseNumber(areaText);

    const floorOptions = React.useMemo(
        () => buildFloorOptions(bounds.floor.min, bounds.floor.max),
        [bounds.floor.min, bounds.floor.max],
    );

    const validPresets = React.useMemo(() => {
        if (!areaPresets) {
            return [];
        }
        return areaPresets.filter(
            (preset) => preset >= bounds.area.min && preset <= bounds.area.max,
        );
    }, [areaPresets, bounds.area.min, bounds.area.max]);

    function handleGuChange(nextGu: string) {
        onChange({ ...value, gu: nextGu }, "gu");
    }

    function handleAreaChange(nextText: string) {
        setAreaText(nextText);
        const nextArea = parseNumber(nextText);
        if (
            nextArea !== null &&
            !Number.isNaN(nextArea) &&
            nextArea >= bounds.area.min &&
            nextArea <= bounds.area.max
        ) {
            onChange({ ...value, area: nextArea }, "area");
        } else {
            onInvalidInput?.("area");
        }
    }

    function handleFloorChange(nextFloor: number) {
        onChange({ ...value, floor: nextFloor }, "floor");
    }

    function handleBuiltYearChange(nextText: string) {
        setBuiltYearText(nextText);
        const nextBuiltYear = parseNumber(nextText);
        if (
            nextBuiltYear !== null &&
            Number.isInteger(nextBuiltYear) &&
            nextBuiltYear >= bounds.builtYear.min &&
            nextBuiltYear <= bounds.builtYear.max
        ) {
            onChange({ ...value, builtYear: nextBuiltYear }, "builtYear");
        } else {
            onInvalidInput?.("builtYear");
        }
    }

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (disabled) {
            return;
        }
        if (!parsed) {
            if (errors.area) {
                onInvalidInput?.("area");
            }
            if (errors.builtYear) {
                onInvalidInput?.("builtYear");
            }
            return;
        }
        onSubmit?.(parsed);
    }

    return (
        <Card className="h-full rounded-lg shadow-none">
            <CardHeader>
                <CardTitle className="text-lg font-bold tracking-tight">아파트 조건 입력</CardTitle>
                <CardDescription className="text-sm">
                    자치구, 전용면적, 층수, 준공연도를 선택해 주세요.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col">
                <form onSubmit={handleSubmit} noValidate className="flex flex-1 flex-col gap-5">
                    <div className="flex flex-col gap-2">
                        <Label htmlFor="apt-gu" className="text-sm font-semibold">
                            자치구
                        </Label>
                        <Select value={value.gu} onValueChange={handleGuChange} disabled={disabled}>
                            <SelectTrigger
                                id="apt-gu"
                                className="h-12 min-h-12 w-full rounded-md px-3.5 text-base font-medium shadow-none"
                                aria-invalid={Boolean(errors.gu)}
                                aria-describedby={errors.gu ? "apt-gu-error" : "apt-gu-help"}
                            >
                                <SelectValue placeholder="자치구를 선택하세요" />
                            </SelectTrigger>
                            <SelectContent
                                position="popper"
                                className="w-[var(--radix-select-trigger-width)]"
                                style={{
                                    maxHeight:
                                        "min(320px, var(--radix-select-content-available-height))",
                                }}
                            >
                                {guOptions.map((gu) => (
                                    <SelectItem key={gu} value={gu} className="min-h-11">
                                        {gu}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {errors.gu ? (
                            <p id="apt-gu-error" role="alert" className="text-xs text-destructive">
                                {errors.gu}
                            </p>
                        ) : (
                            <p id="apt-gu-help" className="text-xs text-muted-foreground">
                                거래가 예측 대상 자치구를 선택해 주세요.
                            </p>
                        )}
                        {guMap && <GuLocationMap data={guMap} selectedGu={value.gu} />}
                    </div>

                    <div className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                            <Label htmlFor="apt-area" className="text-sm font-semibold">
                                전용면적 (㎡)
                            </Label>
                            <output
                                htmlFor="apt-area"
                                className="text-sm font-semibold text-accent-foreground"
                            >
                                {!errors.area &&
                                    area !== null &&
                                    `전용 약 ${formatArea(area, "pyeong")}`}
                            </output>
                        </div>
                        <Input
                            id="apt-area"
                            type="number"
                            inputMode="decimal"
                            step="0.01"
                            min={bounds.area.min}
                            max={bounds.area.max}
                            value={areaText}
                            disabled={disabled}
                            onChange={(e) => handleAreaChange(e.target.value)}
                            className="h-12 min-h-12 rounded-md px-3.5 font-num text-base font-medium shadow-none tabular-nums"
                            aria-invalid={Boolean(errors.area)}
                            aria-describedby={
                                errors.area
                                    ? "apt-area-error apt-area-note"
                                    : "apt-area-help apt-area-note"
                            }
                        />
                        {validPresets.length > 0 && (
                            <div
                                className="grid grid-cols-3 gap-2"
                                role="group"
                                aria-label="전용면적 빠른 선택"
                            >
                                {validPresets.map((preset) => {
                                    const isActive = parseNumber(areaText) === preset;
                                    return (
                                        <Button
                                            key={preset}
                                            type="button"
                                            variant="outline"
                                            disabled={disabled}
                                            onClick={() => handleAreaChange(String(preset))}
                                            className={
                                                isActive
                                                    ? "h-auto min-h-11 rounded-md border-primary bg-accent px-1 py-1 font-num text-sm font-semibold break-keep whitespace-normal text-accent-foreground shadow-none tabular-nums hover:bg-accent hover:text-accent-foreground dark:border-2 dark:border-primary dark:bg-accent dark:hover:bg-accent"
                                                    : "h-auto min-h-11 rounded-md px-1 py-1 font-num text-sm font-semibold break-keep whitespace-normal shadow-none tabular-nums hover:border-primary hover:text-primary dark:hover:border-primary dark:hover:text-primary"
                                            }
                                        >
                                            {formatArea(preset)}
                                        </Button>
                                    );
                                })}
                            </div>
                        )}
                        {errors.area ? (
                            <p
                                id="apt-area-error"
                                role="alert"
                                className="text-xs text-destructive"
                            >
                                {errors.area}
                            </p>
                        ) : (
                            <p id="apt-area-help" className="text-xs text-muted-foreground">
                                입력 범위: {formatArea(bounds.area.min)} ~{" "}
                                {formatArea(bounds.area.max)}
                            </p>
                        )}
                        <p id="apt-area-note" className="text-xs text-muted-foreground">
                            평수는 전용면적 기준이에요
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="flex flex-col gap-2">
                            <Label htmlFor="apt-floor" className="text-sm font-semibold">
                                층수
                            </Label>
                            <div className="relative">
                                <select
                                    id="apt-floor"
                                    value={String(value.floor)}
                                    disabled={disabled}
                                    onChange={(e) => handleFloorChange(Number(e.target.value))}
                                    aria-describedby="apt-floor-help"
                                    className="peer block h-12 min-h-12 w-full appearance-none rounded-md border border-input bg-transparent py-2 pr-9 pl-3.5 font-num text-base font-medium whitespace-nowrap shadow-none tabular-nums transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30 dark:hover:bg-input/50"
                                >
                                    {floorOptions.map((floor) => (
                                        <option
                                            key={floor}
                                            value={floor}
                                            className="bg-popover text-popover-foreground"
                                        >
                                            {formatFloorLabel(floor)}
                                        </option>
                                    ))}
                                </select>
                                <ChevronDownIcon
                                    aria-hidden="true"
                                    className="pointer-events-none absolute top-1/2 right-[15px] size-4 -translate-y-1/2 text-muted-foreground opacity-50 peer-disabled:opacity-25"
                                />
                            </div>
                            <p id="apt-floor-help" className="text-xs text-muted-foreground">
                                범위: {formatFloorLabel(bounds.floor.min)} ~{" "}
                                {formatFloorLabel(bounds.floor.max)}
                            </p>
                        </div>

                        <div className="flex flex-col gap-2">
                            <Label htmlFor="apt-built-year" className="text-sm font-semibold">
                                준공연도 (년)
                            </Label>
                            <Input
                                id="apt-built-year"
                                type="number"
                                inputMode="numeric"
                                step={1}
                                min={bounds.builtYear.min}
                                max={bounds.builtYear.max}
                                value={builtYearText}
                                disabled={disabled}
                                onChange={(e) => handleBuiltYearChange(e.target.value)}
                                className="h-12 min-h-12 rounded-md px-3.5 font-num text-base font-medium shadow-none tabular-nums"
                                aria-invalid={Boolean(errors.builtYear)}
                                aria-describedby={
                                    errors.builtYear
                                        ? "apt-built-year-error"
                                        : "apt-built-year-help"
                                }
                            />
                            {errors.builtYear ? (
                                <p
                                    id="apt-built-year-error"
                                    role="alert"
                                    className="text-xs text-destructive"
                                >
                                    {errors.builtYear}
                                </p>
                            ) : (
                                <p
                                    id="apt-built-year-help"
                                    className="text-xs text-muted-foreground"
                                >
                                    범위: {bounds.builtYear.min}년 ~ {bounds.builtYear.max}년
                                </p>
                            )}
                        </div>
                    </div>

                    {onSubmit && (
                        <Button
                            type="submit"
                            className="mt-auto min-h-[52px] w-full cursor-pointer rounded-md text-base font-bold shadow-none"
                            disabled={disabled || !isValid}
                        >
                            <Calculator className="size-4" aria-hidden="true" />
                            시세 계산하기
                        </Button>
                    )}
                </form>
            </CardContent>
        </Card>
    );
}
