import { Calculator, Calendar, Info, Layers, MapPin, Maximize2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";

import { AnimatedPrice } from "./animated-price";
import { ApartmentIllustration } from "./apartment-illustration";
import { formatPriceManwon } from "./format-price";
import { SeoulGuMapSvg, type SeoulGuMapColors } from "./gu-location-map";
import type { ConditionItem, ConditionItemKind, GuMapData, PredictionResult } from "./types";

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
    conditionItems?: readonly ConditionItem[];
    dongGrouped?: boolean;
    floor?: number;
    guMap?: GuMapData;
    selectedGu?: string;
}

const HERO_MAP_COLORS: SeoulGuMapColors = {
    landFill: "rgba(255, 255, 255, 0.14)",
    landStroke: "rgba(255, 255, 255, 0.28)",
    riverStroke: "rgba(191, 219, 254, 0.55)",
    selectedFill: "#fde68a",
    selectedStroke: "#ffffff",
    selectedStrokeWidth: 2.2,
};

function hasValidPrice(item: PredictionResult): item is PredictionResult & { priceManwon: number } {
    return item.priceManwon !== null && Number.isFinite(item.priceManwon);
}

export function PriceResultCards({
    predictions,
    isDemo = false,
    emptyMessage = "조건을 입력하면 예상 거래가가 표시됩니다.",
    conditionItems,
    dongGrouped = false,
    floor,
    guMap,
    selectedGu,
}: PriceResultCardsProps) {
    if (predictions.length === 0) {
        return (
            <div aria-live="polite" className="flex flex-1 flex-col gap-5">
                <div className="flex flex-1 flex-col gap-4 rounded-lg border bg-card p-6">
                    {isDemo && (
                        <div className="flex justify-end">
                            <span className="text-xs font-bold text-demo-foreground">
                                예시 데이터
                            </span>
                        </div>
                    )}

                    <div className="relative flex flex-1 flex-col items-center justify-center gap-3 overflow-hidden rounded-md border border-dashed bg-muted/40 px-5 py-12 text-center">
                        <div className="pointer-events-none opacity-15 dark:opacity-25">
                            <ApartmentIllustration className="pointer-events-none absolute right-3 bottom-0 h-[112px] w-auto sm:right-5 sm:h-[160px]" />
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

    const hasHeroMap = Boolean(
        guMap && selectedGu && guMap.districts.some((district) => district.name === selectedGu),
    );

    return (
        <div aria-live="polite" className="flex flex-col gap-5">
            {/* 파란 대표 가격 카드 + 서울 구 지도 & 아파트 그림 */}
            <article className="overflow-hidden rounded-xl bg-hero px-5 pt-6 text-left text-hero-foreground sm:px-7 sm:pt-7 xl:px-8 dark:border dark:border-hero-border">
                <div
                    className={
                        hasHeroMap
                            ? "grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-x-3 sm:gap-y-4 xl:gap-x-4"
                            : "grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-3 sm:gap-x-4 sm:gap-y-4"
                    }
                >
                    <div
                        className={
                            hasHeroMap
                                ? "col-span-2 min-w-0 sm:col-span-2 sm:col-start-1 sm:row-start-1"
                                : "col-span-2 min-w-0 sm:col-span-1 sm:col-start-1 sm:row-start-1"
                        }
                    >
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
                            <p className="mt-1.5 max-w-full">
                                <AnimatedPrice
                                    value={heroItem.priceManwon}
                                    prefix="약 "
                                    variant="hero"
                                />
                            </p>
                        ) : (
                            <p className="mt-1.5 text-2xl font-bold text-hero-muted">준비 중</p>
                        )}
                    </div>

                    <div className="col-span-2 flex min-w-0 flex-col sm:col-span-1 sm:col-start-1 sm:row-start-2 sm:self-end sm:pb-7">
                        {conditionItems && conditionItems.length > 0 && (
                            <ul className="mb-1.5 flex max-w-full min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm font-medium text-hero-foreground xl:grid xl:w-fit xl:grid-cols-[auto_auto] xl:gap-x-4">
                                {conditionItems.map((item) => {
                                    const Icon = CONDITION_ICONS[item.kind];
                                    return (
                                        <li
                                            key={item.kind}
                                            className="inline-flex min-w-0 items-center gap-1 break-keep"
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
                        )}

                        <div className="flex flex-wrap items-center gap-2 text-[13px] text-hero-muted">
                            <span>{heroItem.label} · 참고용</span>
                            {heroItem.badge && (
                                <span className="rounded-full bg-white/14 px-2.5 py-0.5 text-xs font-semibold text-hero-foreground">
                                    {heroItem.badge}
                                </span>
                            )}
                        </div>

                        {dongGrouped && (
                            <p className="mt-1.5 flex items-start gap-1 text-xs leading-snug break-keep text-hero-muted">
                                <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                                <span>거래가 적어 같은 구의 다른 동들과 함께 계산했어요.</span>
                            </p>
                        )}

                        {heroItem.description && (
                            <p className="mt-1 text-xs text-hero-muted sm:text-sm">
                                {heroItem.description}
                            </p>
                        )}
                    </div>

                    {hasHeroMap && guMap && selectedGu && (
                        <div
                            aria-hidden="true"
                            className="pointer-events-none col-start-1 row-start-3 self-end justify-self-end pb-4 sm:col-start-2 sm:row-start-2 sm:pb-7"
                        >
                            <SeoulGuMapSvg
                                data={guMap}
                                selectedGu={selectedGu}
                                colors={HERO_MAP_COLORS}
                                className="pointer-events-none block h-auto w-[112px] shrink-0 sm:w-[96px] xl:w-[116px]"
                            />
                        </div>
                    )}

                    <div
                        aria-hidden="true"
                        className={
                            hasHeroMap
                                ? "pointer-events-none col-start-2 row-start-3 self-end justify-self-end sm:col-start-3 sm:row-span-2 sm:row-start-1"
                                : "pointer-events-none col-start-2 row-start-3 self-end justify-self-end sm:col-start-2 sm:row-span-2 sm:row-start-1"
                        }
                    >
                        <ApartmentIllustration
                            floor={floor}
                            className="pointer-events-none block h-[116px] w-auto shrink-0 sm:h-[168px] lg:h-[156px] xl:h-[188px]"
                        />
                    </div>
                </div>

                {comparisonSummary && (
                    <div className="flex w-full flex-wrap items-center justify-between gap-2 border-t border-white/15 py-3.5 text-sm text-hero-muted">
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
                                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card px-5 py-5 sm:px-6"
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
