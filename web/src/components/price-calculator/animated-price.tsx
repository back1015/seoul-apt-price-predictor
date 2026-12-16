"use client";

import * as React from "react";

import { formatPriceManwon, formatPriceParts, type PricePart } from "./format-price";

export interface AnimatedPriceProps {
    value: number;
    prefix?: string;
    variant?: "default" | "hero";
    initialRatio?: number;
    initialDurationMs?: number;
    updateDurationMs?: number;
    className?: string;
}

function easeOutCubic(t: number): number {
    return 1 - (1 - t) ** 3;
}

function prefersReducedMotion(): boolean {
    return (
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
}

function getInitialDisplayValue(value: number, initialRatio: number): number {
    if (typeof window === "undefined" || !Number.isFinite(value) || prefersReducedMotion()) {
        return value;
    }
    return Math.round(value * initialRatio);
}

function groupBySpace(parts: readonly PricePart[]): PricePart[][] {
    const groups: PricePart[][] = [[]];
    for (const part of parts) {
        if (part.type === "space") {
            groups.push([]);
        } else {
            groups[groups.length - 1].push(part);
        }
    }
    return groups.filter((group) => group.length > 0);
}

function HeroPriceText({
    value,
    prefix,
    nowrap = false,
}: {
    value: number;
    prefix: string;
    nowrap?: boolean;
}) {
    const groups = groupBySpace(formatPriceParts(value, { prefix }));

    return (
        <span
            className={
                nowrap
                    ? "inline-flex items-baseline gap-x-2 leading-[1.15] whitespace-nowrap"
                    : "inline-flex flex-wrap items-baseline justify-start gap-x-2 leading-[1.15]"
            }
        >
            {groups.map((group, groupIndex) => (
                <span key={groupIndex} className="inline-flex items-baseline whitespace-nowrap">
                    {group.map((part, partIndex) => {
                        if (part.type === "prefix") {
                            return (
                                <span
                                    key={partIndex}
                                    className="mr-1.5 font-sans text-[17px] font-semibold text-hero-muted sm:mr-2 sm:text-2xl"
                                >
                                    {part.text.trim()}
                                </span>
                            );
                        }
                        if (part.type === "unit") {
                            return (
                                <span
                                    key={partIndex}
                                    className="ml-0.5 font-sans text-[20px] font-bold tracking-normal text-hero-foreground sm:text-[29px]"
                                >
                                    {part.text}
                                </span>
                            );
                        }
                        return (
                            <span
                                key={partIndex}
                                className="font-num text-[40px] font-extrabold tracking-tight tabular-nums sm:text-[58px]"
                            >
                                {part.text}
                            </span>
                        );
                    })}
                </span>
            ))}
        </span>
    );
}

export function AnimatedPrice({
    value,
    prefix = "약 ",
    variant = "default",
    initialRatio = 0.85,
    initialDurationMs = 450,
    updateDurationMs = 350,
    className,
}: AnimatedPriceProps) {
    const [displayValue, setDisplayValue] = React.useState(() =>
        getInitialDisplayValue(value, initialRatio),
    );
    const displayValueRef = React.useRef(displayValue);
    const hasAnimatedRef = React.useRef(false);

    React.useEffect(() => {
        const target = value;
        const reduced = prefersReducedMotion();
        const from = displayValueRef.current;
        const duration = hasAnimatedRef.current ? updateDurationMs : initialDurationMs;

        if (!Number.isFinite(target) || from === target) {
            return;
        }

        let rafId = 0;

        if (reduced || duration <= 0) {
            rafId = window.requestAnimationFrame(() => {
                displayValueRef.current = target;
                hasAnimatedRef.current = true;
                setDisplayValue(target);
            });
            return () => window.cancelAnimationFrame(rafId);
        }

        let startTime: number | null = null;

        const tick = (now: number) => {
            if (startTime === null) {
                startTime = now;
            }
            const progress = Math.min(1, (now - startTime) / duration);
            if (progress >= 1) {
                displayValueRef.current = target;
                hasAnimatedRef.current = true;
                setDisplayValue(target);
                return;
            }
            const next = from + (target - from) * easeOutCubic(progress);
            displayValueRef.current = next;
            setDisplayValue(next);
            rafId = window.requestAnimationFrame(tick);
        };

        rafId = window.requestAnimationFrame(tick);
        return () => window.cancelAnimationFrame(rafId);
    }, [value, initialDurationMs, updateDurationMs]);

    const finalText = formatPriceManwon(value, { prefix });

    if (variant === "hero") {
        return (
            <span
                className={
                    className
                        ? `relative inline-block max-w-full align-baseline ${className}`
                        : "relative inline-block max-w-full align-baseline"
                }
            >
                <span className="invisible block select-none" aria-hidden="true">
                    <HeroPriceText value={value} prefix={prefix} />
                </span>
                <span
                    className="absolute top-0 left-0 whitespace-nowrap"
                    aria-hidden="true"
                    suppressHydrationWarning
                >
                    <HeroPriceText value={displayValue} prefix={prefix} nowrap />
                </span>
                <span className="sr-only">{finalText}</span>
            </span>
        );
    }

    const visualText = formatPriceManwon(displayValue, { prefix });

    return (
        <span
            className={
                className
                    ? `relative inline-block align-baseline ${className}`
                    : "relative inline-block align-baseline"
            }
        >
            <span className="invisible select-none" aria-hidden="true">
                {finalText}
            </span>
            <span
                className="absolute top-0 right-0 whitespace-nowrap"
                aria-hidden="true"
                suppressHydrationWarning
            >
                {visualText}
            </span>
            <span className="sr-only">{finalText}</span>
        </span>
    );
}
