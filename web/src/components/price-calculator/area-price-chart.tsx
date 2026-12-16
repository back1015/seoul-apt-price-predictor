"use client";

import * as React from "react";
import { Check } from "lucide-react";
import {
    CartesianGrid,
    Line,
    LineChart,
    ReferenceDot,
    ReferenceLine,
    XAxis,
    type XAxisTickContentProps,
    YAxis,
} from "recharts";

import { ChartContainer, ChartTooltip, type ChartConfig } from "@/components/ui/chart";

import { formatArea } from "@/lib/format-area";
import { formatPriceManwon } from "./format-price";
import type { AreaCurveData, AreaCurvePoint } from "./types";

export interface AreaPriceChartProps {
    data: AreaCurveData;
    onAreaSelect?: (area: number) => void;
    disabled?: boolean;
}

const DEFAULT_SUMMARY_AREAS = [59, 84, 114] as const;

const SERIES_COLORS = [
    "var(--chart-1)",
    "var(--chart-2)",
    "var(--chart-3)",
    "var(--chart-4)",
    "var(--chart-5)",
] as const;

const SERIES_DASHES: readonly (string | undefined)[] = [undefined, "6 4", "2 3", "10 4 2 4", "8 3"];

function AreaTick({ x, y, payload }: XAxisTickContentProps) {
    const area = payload.value;
    return (
        <text x={x} y={y} textAnchor="middle">
            <tspan x={x} dy={12} fontSize={12} fill="var(--foreground)">
                {area}㎡
            </tspan>
            <tspan x={x} dy={15} fontSize={11} fill="var(--muted-foreground)">
                {formatArea(area, "pyeong")}
            </tspan>
        </text>
    );
}

function formatAxisEok(manwon: number): string {
    if (!Number.isFinite(manwon)) {
        return "";
    }
    const eok = manwon / 10_000;
    if (Math.abs(eok - Math.round(eok)) < 0.05) {
        return `${Math.round(eok)}억`;
    }
    return `${eok.toFixed(1)}억`;
}

function getPriceAtArea(
    sortedPoints: readonly AreaCurvePoint[],
    targetArea: number,
    seriesId: string,
): number | null {
    const exact = sortedPoints.find((point) => Math.abs(point.area - targetArea) < 1e-6);
    if (exact) {
        const value = exact.pricesManwon[seriesId];
        return typeof value === "number" && Number.isFinite(value) ? value : null;
    }

    for (let i = 0; i < sortedPoints.length - 1; i += 1) {
        const left = sortedPoints[i];
        const right = sortedPoints[i + 1];
        if (targetArea > left.area && targetArea < right.area) {
            const leftVal = left.pricesManwon[seriesId];
            const rightVal = right.pricesManwon[seriesId];
            if (
                typeof leftVal === "number" &&
                Number.isFinite(leftVal) &&
                typeof rightVal === "number" &&
                Number.isFinite(rightVal)
            ) {
                const ratio = (targetArea - left.area) / (right.area - left.area);
                return leftVal + (rightVal - leftVal) * ratio;
            }
            return null;
        }
    }

    return null;
}

interface ChartRow {
    area: number;
    [seriesKey: string]: number | null;
}

interface CustomTooltipProps {
    active?: boolean;
    label?: number | string;
    payload?: readonly {
        dataKey?: string | number;
        value?: number | string | null;
    }[];
    seriesMeta: ReadonlyMap<string, { label: string; color: string; dash?: string; index: number }>;
}

function AreaCurveTooltip({ active, label, payload, seriesMeta }: CustomTooltipProps) {
    if (!active || !payload || payload.length === 0) {
        return null;
    }

    const areaNumber = typeof label === "number" ? label : Number(label);
    const areaText = Number.isFinite(areaNumber) ? formatArea(areaNumber, "chart") : String(label);

    return (
        <div className="rounded-md border bg-card px-3 py-2.5 text-xs shadow-md">
            <p className="mb-1.5 font-num font-bold text-foreground tabular-nums">
                전용면적 {areaText}
            </p>
            <div className="flex flex-col gap-1">
                {payload.map((entry) => {
                    const key = String(entry.dataKey ?? "");
                    const meta = seriesMeta.get(key);
                    const numericVal = typeof entry.value === "number" ? entry.value : null;
                    if (!meta || numericVal === null || !Number.isFinite(numericVal)) {
                        return null;
                    }
                    return (
                        <div key={key} className="flex items-center justify-between gap-4 text-xs">
                            <span className="inline-flex items-center gap-1.5 font-medium text-muted-foreground">
                                <span
                                    className={
                                        meta.index % 2 === 1
                                            ? "size-2 shrink-0 rounded-[2px]"
                                            : "size-2 shrink-0 rounded-full"
                                    }
                                    style={{ backgroundColor: meta.color }}
                                    aria-hidden="true"
                                />
                                {meta.label}
                            </span>
                            <span className="font-num font-bold text-foreground tabular-nums">
                                {formatPriceManwon(numericVal)}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export function AreaPriceChart({ data, onAreaSelect, disabled = false }: AreaPriceChartProps) {
    const { currentArea, series, points, summaryAreas = DEFAULT_SUMMARY_AREAS } = data;

    const sortedPoints = React.useMemo(() => [...points].sort((a, b) => a.area - b.area), [points]);

    const chartConfig = React.useMemo<ChartConfig>(() => {
        const config: ChartConfig = {};
        series.forEach((item, index) => {
            config[item.id] = {
                label: item.label,
                color: SERIES_COLORS[index % SERIES_COLORS.length],
            };
        });
        return config;
    }, [series]);

    const seriesMeta = React.useMemo(() => {
        const map = new Map<
            string,
            { label: string; color: string; dash?: string; index: number }
        >();
        series.forEach((item, index) => {
            map.set(item.id, {
                label: item.label,
                color: SERIES_COLORS[index % SERIES_COLORS.length],
                dash: SERIES_DASHES[index % SERIES_DASHES.length],
                index,
            });
        });
        return map;
    }, [series]);

    const chartRows = React.useMemo<ChartRow[]>(
        () =>
            sortedPoints.map((point) => {
                const row: ChartRow = { area: point.area };
                for (const item of series) {
                    const value = point.pricesManwon[item.id];
                    row[item.id] =
                        typeof value === "number" && Number.isFinite(value) ? value : null;
                }
                return row;
            }),
        [sortedPoints, series],
    );

    const minArea = sortedPoints[0]?.area ?? 0;
    const maxArea = sortedPoints[sortedPoints.length - 1]?.area ?? 0;
    const span = maxArea - minArea;
    const referenceLabelAnchor: "start" | "middle" | "end" =
        span > 0 && currentArea <= minArea + span * 0.3
            ? "start"
            : span > 0 && currentArea >= maxArea - span * 0.3
              ? "end"
              : "middle";
    const currentAreaLabelText = `현재 ${formatArea(currentArea, "chart")}`;

    const renderReferenceLabel = React.useCallback(
        (props: { viewBox?: { x?: number; y?: number } }) => {
            const x = props.viewBox?.x;
            const y = props.viewBox?.y;
            if (typeof x !== "number" || typeof y !== "number") {
                return null;
            }
            return (
                <text
                    x={x}
                    y={y - 10}
                    textAnchor={referenceLabelAnchor}
                    fill="var(--chart-reference)"
                    fontSize={12}
                    fontWeight={700}
                >
                    {currentAreaLabelText}
                </text>
            );
        },
        [currentAreaLabelText, referenceLabelAnchor],
    );

    if (series.length === 0 || sortedPoints.length === 0) {
        return null;
    }

    const isCurrentInRange = currentArea >= minArea && currentArea <= maxArea;

    const xTicks = Array.from(
        new Set(
            [minArea, ...summaryAreas, maxArea].filter(
                (area) => area >= minArea && area <= maxArea,
            ),
        ),
    ).sort((a, b) => a - b);

    const summaryRows = summaryAreas.map((area) => ({
        area,
        isSelected: Math.abs(currentArea - area) < 1e-6,
        values: series.map((item, index) => ({
            id: item.id,
            label: item.label,
            color: SERIES_COLORS[index % SERIES_COLORS.length],
            isSquare: index % 2 === 1,
            priceManwon: getPriceAtArea(sortedPoints, area, item.id),
        })),
    }));

    const chartSummaryLabel = [
        currentAreaLabelText,
        `전용면적 ${formatArea(minArea)}부터 ${formatArea(maxArea)}까지 예상 거래가 곡선.`,
        ...summaryRows.map((row) => {
            const parts = row.values
                .map((v) =>
                    v.priceManwon !== null
                        ? `${v.label} ${formatPriceManwon(v.priceManwon, { prefix: "" })}`
                        : `${v.label} 없음`,
                )
                .join(", ");
            return `${formatArea(row.area)} ${parts}`;
        }),
    ].join(" ");

    return (
        <article className="flex min-w-0 flex-1 flex-col gap-5 rounded-2xl border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex flex-col gap-1">
                    <h2 className="text-lg font-bold tracking-tight text-foreground">
                        면적별 예상 가격 곡선
                    </h2>
                    <p className="text-sm text-muted-foreground">
                        같은 조건에서 전용면적만 달라질 때의 예상 거래가 추이예요. 평수는 전용면적
                        기준이에요
                    </p>
                </div>

                <div
                    className="flex flex-wrap items-center gap-3.5 text-xs font-semibold text-muted-foreground sm:text-[13px]"
                    aria-label="그래프 범례"
                >
                    {series.map((item, index) => {
                        const color = SERIES_COLORS[index % SERIES_COLORS.length];
                        const dash = SERIES_DASHES[index % SERIES_DASHES.length];
                        return (
                            <span key={item.id} className="inline-flex items-center gap-1.5">
                                <svg
                                    width="18"
                                    height="10"
                                    viewBox="0 0 18 10"
                                    aria-hidden="true"
                                    className="shrink-0"
                                >
                                    <line
                                        x1="1"
                                        y1="5"
                                        x2="17"
                                        y2="5"
                                        stroke={color}
                                        strokeWidth="2.5"
                                        strokeDasharray={dash}
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <span>{item.label}</span>
                            </span>
                        );
                    })}
                </div>
            </div>

            {!isCurrentInRange && (
                <p
                    role="status"
                    className="rounded-md border border-dashed bg-muted/50 px-3.5 py-2.5 text-xs font-medium text-muted-foreground sm:text-[13px]"
                >
                    그래프는 {formatArea(minArea)}~{formatArea(maxArea)}만 표시해요
                </p>
            )}

            <div className="flex min-w-0 flex-1 flex-col" role="img" aria-label={chartSummaryLabel}>
                <ChartContainer
                    config={chartConfig}
                    className="aspect-auto h-full min-h-[230px] w-full flex-1 sm:min-h-[250px]"
                >
                    <LineChart data={chartRows} margin={{ top: 28, right: 23, left: 0, bottom: 4 }}>
                        <CartesianGrid vertical={false} strokeDasharray="3 3" />
                        <XAxis
                            dataKey="area"
                            type="number"
                            domain={[minArea, maxArea]}
                            ticks={xTicks}
                            interval={0}
                            height={46}
                            tickLine={false}
                            axisLine={{ stroke: "var(--input)" }}
                            tickMargin={8}
                            tick={AreaTick}
                        />
                        <YAxis
                            width={46}
                            tickFormatter={formatAxisEok}
                            tickLine={false}
                            axisLine={false}
                            tickMargin={6}
                            tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
                        />
                        <ChartTooltip
                            cursor={{
                                stroke: "var(--muted-foreground)",
                                strokeDasharray: "3 3",
                                strokeWidth: 1,
                            }}
                            content={<AreaCurveTooltip seriesMeta={seriesMeta} />}
                        />

                        {isCurrentInRange && (
                            <ReferenceLine
                                x={currentArea}
                                stroke="var(--chart-reference)"
                                strokeWidth={1.5}
                                strokeDasharray="4 4"
                                label={renderReferenceLabel}
                            />
                        )}

                        {series.map((item, index) => {
                            const color = SERIES_COLORS[index % SERIES_COLORS.length];
                            const dash = SERIES_DASHES[index % SERIES_DASHES.length];
                            return (
                                <Line
                                    key={item.id}
                                    type="monotone"
                                    dataKey={item.id}
                                    name={item.label}
                                    stroke={color}
                                    strokeWidth={2.5}
                                    strokeDasharray={dash}
                                    dot={false}
                                    activeDot={{
                                        r: 5,
                                        fill: "var(--card)",
                                        stroke: color,
                                        strokeWidth: 2.5,
                                    }}
                                    isAnimationActive={false}
                                />
                            );
                        })}

                        {isCurrentInRange &&
                            series.map((item, index) => {
                                const price = getPriceAtArea(sortedPoints, currentArea, item.id);
                                if (price === null) {
                                    return null;
                                }
                                const color = SERIES_COLORS[index % SERIES_COLORS.length];
                                return (
                                    <ReferenceDot
                                        key={`current-${item.id}`}
                                        x={currentArea}
                                        y={price}
                                        r={5.5}
                                        fill="var(--card)"
                                        stroke={color}
                                        strokeWidth={3}
                                    />
                                );
                            })}
                    </LineChart>
                </ChartContainer>
            </div>

            {summaryRows.length > 0 && (
                <div
                    className="mt-auto grid grid-cols-1 gap-3 border-t pt-5 sm:grid-cols-3"
                    aria-label="주요 면적별 예상 가격 요약"
                >
                    {summaryRows.map((row) => {
                        const cardContent = (
                            <>
                                <div className="flex min-h-6 w-full items-center justify-between gap-1.5">
                                    <span
                                        className={
                                            row.isSelected
                                                ? "font-num text-sm font-bold whitespace-nowrap text-accent-foreground tabular-nums"
                                                : "font-num text-sm font-bold whitespace-nowrap text-foreground tabular-nums"
                                        }
                                    >
                                        {formatArea(row.area)}
                                    </span>
                                    {row.isSelected && (
                                        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-primary/40 bg-card px-1.5 py-0.5 text-[11px] leading-4 font-bold whitespace-nowrap text-accent-foreground xl:px-2">
                                            <Check
                                                className="size-3 shrink-0 sm:hidden xl:block"
                                                aria-hidden="true"
                                            />
                                            <span>현재</span>
                                            <span className="sm:hidden xl:inline"> 선택</span>
                                        </span>
                                    )}
                                </div>

                                <div className="flex w-full flex-col gap-2">
                                    {row.values.map((entry) => (
                                        <div
                                            key={entry.id}
                                            className="flex flex-row items-center justify-between gap-2 text-[13px] sm:flex-col sm:items-start sm:gap-0.5"
                                        >
                                            <span className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap text-muted-foreground">
                                                <span
                                                    className={
                                                        entry.isSquare
                                                            ? "size-2 shrink-0 rounded-[2px]"
                                                            : "size-2 shrink-0 rounded-full"
                                                    }
                                                    style={{ backgroundColor: entry.color }}
                                                    aria-hidden="true"
                                                />
                                                {entry.label}
                                            </span>
                                            <span className="font-num font-bold whitespace-nowrap text-foreground tabular-nums">
                                                {entry.priceManwon !== null
                                                    ? formatPriceManwon(entry.priceManwon, {
                                                          prefix: "",
                                                      })
                                                    : "-"}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        );

                        if (onAreaSelect) {
                            return (
                                <button
                                    key={row.area}
                                    type="button"
                                    aria-pressed={row.isSelected}
                                    disabled={disabled}
                                    onClick={() => onAreaSelect(row.area)}
                                    className={
                                        row.isSelected
                                            ? "flex min-h-11 w-full cursor-pointer flex-col gap-2 rounded-md border-2 border-primary bg-accent px-3 py-3.5 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 xl:px-4"
                                            : "flex min-h-11 w-full cursor-pointer flex-col gap-2 rounded-md border-2 border-border bg-muted/40 px-3 py-3.5 text-left transition-colors hover:border-primary/60 hover:bg-muted/70 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60 xl:px-4"
                                    }
                                >
                                    {cardContent}
                                </button>
                            );
                        }

                        return (
                            <div
                                key={row.area}
                                className={
                                    row.isSelected
                                        ? "flex flex-col gap-2 rounded-md border-2 border-primary bg-accent px-3 py-3.5 xl:px-4"
                                        : "flex flex-col gap-2 rounded-md border-2 border-border bg-muted/40 px-3 py-3.5 xl:px-4"
                                }
                            >
                                {cardContent}
                            </div>
                        );
                    })}
                </div>
            )}
        </article>
    );
}
