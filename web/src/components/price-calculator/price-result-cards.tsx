import { Calculator } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { formatPriceManwon } from "./format-price";
import type { PredictionResult } from "./types";

export interface PriceResultCardsProps {
    predictions: readonly PredictionResult[];
    isDemo?: boolean;
    emptyMessage?: string;
    conditionSummary?: string;
}

function hasValidPrice(item: PredictionResult): item is PredictionResult & { priceManwon: number } {
    return item.priceManwon !== null && Number.isFinite(item.priceManwon);
}

export function PriceResultCards({
    predictions,
    isDemo = false,
    emptyMessage = "조건을 입력하면 예상 거래가가 표시됩니다.",
    conditionSummary,
}: PriceResultCardsProps) {
    if (predictions.length === 0) {
        return (
            <div aria-live="polite" className="flex flex-col gap-5">
                <div className="flex flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
                    {isDemo && (
                        <div className="flex justify-end">
                            <span className="text-xs font-bold text-demo-foreground">
                                예시 데이터
                            </span>
                        </div>
                    )}

                    <div className="flex flex-col items-center gap-3 rounded-md border border-dashed bg-muted/40 px-5 py-12 text-center">
                        <div className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                            <Calculator className="size-5" aria-hidden="true" />
                        </div>
                        <p className="text-sm font-medium text-foreground sm:text-[15px]">
                            {emptyMessage}
                        </p>
                        {isDemo && (
                            <p className="max-w-md text-xs text-muted-foreground">
                                현재 실제 예측 모델 연결 전이며, 화면 구성을 확인하기 위한 예시 값이
                                표시됩니다.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    const highlightedIndex = predictions.findIndex((item) => item.highlight);
    const heroIndex = highlightedIndex >= 0 ? highlightedIndex : 0;
    const heroItem = predictions[heroIndex];
    const otherItems = predictions.filter((_, index) => index !== heroIndex);

    const compareTarget = otherItems.find(hasValidPrice);
    const heroValid = hasValidPrice(heroItem);

    let comparisonSummary: { sentence: string; diffLabel: string } | null = null;
    if (heroValid && compareTarget) {
        const heroRounded = Math.round(heroItem.priceManwon);
        const otherRounded = Math.round(compareTarget.priceManwon);
        const diff = Math.abs(heroRounded - otherRounded);

        if (diff === 0) {
            comparisonSummary = {
                sentence: `${compareTarget.label}와 같은 예상 거래가예요.`,
                diffLabel: "두 예측 차이 없음",
            };
        } else {
            const direction = heroRounded > otherRounded ? "높게" : "낮게";
            const percentText =
                otherRounded > 0
                    ? ` ${Math.abs(((heroRounded - otherRounded) / otherRounded) * 100).toFixed(1)}%`
                    : "";
            comparisonSummary = {
                sentence: `${compareTarget.label}보다${percentText} ${direction} 예측했어요.`,
                diffLabel: `두 예측 차이 ${formatPriceManwon(diff, { prefix: "" })}`,
            };
        }
    }

    return (
        <div aria-live="polite" className="flex flex-col gap-5">
            {/* 큰 남색 히어로 카드 */}
            <article className="flex flex-col gap-4 rounded-2xl bg-hero p-6 text-hero-foreground shadow-sm sm:p-8 dark:border dark:border-hero-border">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    {conditionSummary ? (
                        <span className="inline-flex items-center rounded-full bg-white/12 px-3 py-1.5 text-xs font-semibold text-hero-foreground sm:text-[13px]">
                            {conditionSummary}
                        </span>
                    ) : (
                        <span />
                    )}
                    {isDemo && (
                        <span className="text-xs font-bold tracking-wide text-amber-200">
                            예시 데이터
                        </span>
                    )}
                </div>

                <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-sm font-medium text-hero-muted sm:text-[15px]">
                        <span
                            className="size-2.5 shrink-0 rounded-full bg-amber-400"
                            aria-hidden="true"
                        />
                        <span>{heroItem.label} 예상 거래가</span>
                        {heroItem.badge && (
                            <span className="rounded-full bg-white/14 px-2.5 py-0.5 text-xs font-semibold text-hero-foreground">
                                {heroItem.badge}
                            </span>
                        )}
                    </div>

                    {heroValid ? (
                        <p className="font-num text-[34px] leading-tight font-extrabold tracking-tight tabular-nums sm:text-[44px]">
                            <span className="mr-1.5 text-lg font-semibold text-hero-muted sm:text-2xl">
                                약
                            </span>
                            {formatPriceManwon(heroItem.priceManwon, { prefix: "" })}
                        </p>
                    ) : (
                        <p className="text-2xl font-bold text-hero-muted">준비 중</p>
                    )}

                    {heroItem.description && (
                        <p className="text-xs text-hero-muted sm:text-sm">{heroItem.description}</p>
                    )}
                </div>

                {comparisonSummary && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-4 text-sm text-hero-muted">
                        <span>{comparisonSummary.sentence}</span>
                        <span className="font-num font-bold text-hero-foreground tabular-nums">
                            {comparisonSummary.diffLabel}
                        </span>
                    </div>
                )}
            </article>

            {/* 나머지 예측 비교 카드 */}
            {otherItems.length > 0 && (
                <div className="flex flex-col gap-3">
                    {otherItems.map((item) => {
                        const valid = hasValidPrice(item);

                        return (
                            <article
                                key={item.id}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card px-5 py-5 shadow-sm sm:px-6"
                            >
                                <div className="flex flex-col gap-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-2 text-[15px] font-bold text-foreground">
                                            <span
                                                className="size-2.5 shrink-0 rounded-full bg-chart-1"
                                                aria-hidden="true"
                                            />
                                            {item.label} 비교
                                        </span>
                                        {item.badge && (
                                            <Badge variant="secondary" className="rounded-full">
                                                {item.badge}
                                            </Badge>
                                        )}
                                    </div>
                                    {item.description && (
                                        <p className="text-xs text-muted-foreground sm:text-[13px]">
                                            {item.description}
                                        </p>
                                    )}
                                </div>

                                {valid ? (
                                    <p className="font-num text-2xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-[28px]">
                                        {formatPriceManwon(item.priceManwon, { prefix: "" })}
                                    </p>
                                ) : (
                                    <p className="text-base font-semibold text-muted-foreground">
                                        준비 중
                                    </p>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
