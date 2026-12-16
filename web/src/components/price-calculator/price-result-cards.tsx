import { Calculator, Calendar, Layers, MapPin, Maximize2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { AnimatedPrice } from "./animated-price";
import { ApartmentIllustration } from "./apartment-illustration";
import { formatPriceManwon } from "./format-price";
import type { ConditionItem, ConditionItemKind, PredictionResult } from "./types";

const CONDITION_ICONS: Record<ConditionItemKind, typeof MapPin> = {
    gu: MapPin,
    area: Maximize2,
    floor: Layers,
    builtYear: Calendar,
};

export interface PriceResultCardsProps {
    predictions: readonly PredictionResult[];
    isDemo?: boolean;
    emptyMessage?: string;
    conditionSummary?: string;
    conditionItems?: readonly ConditionItem[];
    floor?: number;
}

function hasValidPrice(item: PredictionResult): item is PredictionResult & { priceManwon: number } {
    return item.priceManwon !== null && Number.isFinite(item.priceManwon);
}

export function PriceResultCards({
    predictions,
    isDemo = false,
    emptyMessage = "조건을 입력하면 예상 거래가가 표시됩니다.",
    conditionSummary,
    conditionItems,
    floor,
}: PriceResultCardsProps) {
    if (predictions.length === 0) {
        return (
            <div aria-live="polite" className="flex flex-1 flex-col gap-5">
                <div className="flex flex-1 flex-col gap-4 rounded-2xl border bg-card p-6 shadow-sm">
                    {isDemo && (
                        <div className="flex justify-end">
                            <span className="text-xs font-bold text-demo-foreground">
                                예시 데이터
                            </span>
                        </div>
                    )}

                    <div className="relative flex flex-1 flex-col items-center justify-center gap-3 overflow-hidden rounded-md border border-dashed bg-muted/40 px-5 py-12 text-center">
                        <div className="pointer-events-none opacity-15 dark:opacity-25">
                            <ApartmentIllustration />
                        </div>
                        <div className="relative z-10 flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                            <Calculator className="size-5" aria-hidden="true" />
                        </div>
                        <p className="relative z-10 text-sm font-medium text-foreground sm:text-[15px]">
                            {emptyMessage}
                        </p>
                        {isDemo && (
                            <p className="relative z-10 max-w-md text-xs text-muted-foreground">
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
            {/* 파란 대표 가격 카드 + 아파트 그림 */}
            <article className="relative min-h-[214px] overflow-hidden rounded-2xl bg-hero px-5 pt-6 pb-[104px] text-left text-hero-foreground shadow-sm sm:px-8 sm:py-7 dark:border dark:border-hero-border">
                <ApartmentIllustration floor={floor} />

                <div className="relative z-10 flex flex-col">
                    <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[15px] font-semibold text-hero-foreground">
                            예상 거래가
                        </p>
                        {isDemo && (
                            <span className="rounded-full bg-white/14 px-2.5 py-0.5 text-xs font-bold tracking-wide text-amber-200">
                                예시 데이터
                            </span>
                        )}
                    </div>

                    {heroValid ? (
                        <p className="mt-1.5 mb-3.5 max-w-full">
                            <AnimatedPrice
                                value={heroItem.priceManwon}
                                prefix="약 "
                                variant="hero"
                            />
                        </p>
                    ) : (
                        <p className="mt-1.5 mb-3.5 text-2xl font-bold text-hero-muted">준비 중</p>
                    )}

                    {conditionItems && conditionItems.length > 0 ? (
                        <ul className="mb-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-hero-foreground">
                            {conditionItems.map((item) => {
                                const Icon = CONDITION_ICONS[item.kind];
                                return (
                                    <li
                                        key={item.kind}
                                        className="inline-flex items-center gap-1 whitespace-nowrap"
                                    >
                                        <Icon
                                            className="size-3.5 shrink-0 text-hero-muted"
                                            aria-hidden="true"
                                        />
                                        <span>{item.text}</span>
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        conditionSummary && (
                            <p className="mb-1 text-sm font-medium break-keep text-hero-foreground">
                                {conditionSummary}
                            </p>
                        )
                    )}

                    <div className="flex flex-wrap items-center gap-2 text-[13px] text-hero-muted">
                        <span>{heroItem.label} · 참고용</span>
                        {heroItem.badge && (
                            <span className="rounded-full bg-white/14 px-2.5 py-0.5 text-xs font-semibold text-hero-foreground">
                                {heroItem.badge}
                            </span>
                        )}
                    </div>

                    {heroItem.description && (
                        <p className="mt-1 text-xs text-hero-muted sm:text-sm">
                            {heroItem.description}
                        </p>
                    )}

                    {comparisonSummary && (
                        <div className="mt-4 flex w-full flex-wrap items-center justify-between gap-2 border-t border-white/15 pt-3.5 text-sm text-hero-muted">
                            <span>{comparisonSummary.sentence}</span>
                            <span className="font-num font-bold text-hero-foreground tabular-nums">
                                {comparisonSummary.diffLabel}
                            </span>
                        </div>
                    )}
                </div>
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
                                        <AnimatedPrice value={item.priceManwon} prefix="" />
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
