import { AlertCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import { formatPriceManwon } from "./format-price";
import type { PredictionResult } from "./types";

export interface PriceResultCardsProps {
    predictions: readonly PredictionResult[];
    isDemo?: boolean;
    emptyMessage?: string;
}

export function PriceResultCards({
    predictions,
    isDemo = false,
    emptyMessage = "조건을 입력하면 예상 거래가가 표시됩니다.",
}: PriceResultCardsProps) {
    const validPredictions = predictions.filter(
        (item): item is PredictionResult & { priceManwon: number } =>
            item.priceManwon !== null && Number.isFinite(item.priceManwon),
    );
    const comparisonPair =
        validPredictions.length >= 2 ? [validPredictions[0], validPredictions[1]] : null;
    const priceDiff = comparisonPair
        ? Math.abs(
              Math.round(comparisonPair[0].priceManwon) - Math.round(comparisonPair[1].priceManwon),
          )
        : null;

    return (
        <Card aria-live="polite">
            <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <CardTitle>예상 거래가</CardTitle>
                    {isDemo && <Badge variant="outline">예시 값 (모델 연결 전)</Badge>}
                </div>
                <CardDescription>
                    입력한 조건을 바탕으로 계산된 모델별 예상 매매가입니다.
                </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
                {isDemo && (
                    <div
                        role="status"
                        className="flex items-start gap-2 rounded-md border border-dashed bg-muted/50 px-3 py-2.5 text-xs text-muted-foreground"
                    >
                        <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                        <p>
                            현재 실제 예측 모델이 연결되지 않았습니다. 아래 금액은 화면 구성을
                            확인하기 위한 가짜 예시 값입니다.
                        </p>
                    </div>
                )}

                {predictions.length === 0 ? (
                    <div className="rounded-lg border border-dashed px-4 py-10 text-center text-sm text-muted-foreground">
                        {emptyMessage}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {predictions.map((item) => {
                            const hasPrice =
                                item.priceManwon !== null && Number.isFinite(item.priceManwon);

                            return (
                                <div
                                    key={item.id}
                                    className={
                                        item.highlight
                                            ? "flex flex-col justify-between gap-3 rounded-lg border border-primary/40 bg-primary/[0.03] p-4"
                                            : "flex flex-col justify-between gap-3 rounded-lg border bg-card p-4"
                                    }
                                >
                                    <div className="flex flex-col gap-1">
                                        <div className="flex items-center justify-between gap-2">
                                            <h3 className="text-sm font-semibold">{item.label}</h3>
                                            {item.badge && (
                                                <Badge
                                                    variant={
                                                        item.highlight ? "default" : "secondary"
                                                    }
                                                >
                                                    {item.badge}
                                                </Badge>
                                            )}
                                        </div>
                                        {item.description && (
                                            <p className="text-xs text-muted-foreground">
                                                {item.description}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex flex-col gap-0.5">
                                        {hasPrice ? (
                                            <>
                                                <p className="text-xl font-bold tracking-tight sm:text-2xl">
                                                    {formatPriceManwon(item.priceManwon as number)}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                    {Math.round(
                                                        item.priceManwon as number,
                                                    ).toLocaleString("ko-KR")}
                                                    만원
                                                </p>
                                            </>
                                        ) : (
                                            <p className="text-base font-medium text-muted-foreground">
                                                준비 중
                                            </p>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {comparisonPair && priceDiff !== null && (
                    <>
                        <Separator />
                        <p className="text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">
                                {comparisonPair[0].label}
                            </span>
                            {" · "}
                            <span className="font-medium text-foreground">
                                {comparisonPair[1].label}
                            </span>{" "}
                            예측 차이:{" "}
                            <span className="font-medium text-foreground">
                                {priceDiff === 0
                                    ? "동일"
                                    : formatPriceManwon(priceDiff, {
                                          prefix: "약 ",
                                      })}
                            </span>
                        </p>
                    </>
                )}
            </CardContent>
        </Card>
    );
}
