import type { GuMapData } from "./types";

export interface SeoulGuMapColors {
    landFill: string;
    landStroke: string;
    riverStroke: string;
    selectedFill: string;
    selectedStroke: string;
    riverOpacity?: number;
    selectedStrokeWidth?: number;
}

export interface SeoulGuMapSvgProps {
    data: GuMapData;
    selectedGu: string;
    colors: SeoulGuMapColors;
    className: string;
}

export function SeoulGuMapSvg({ data, selectedGu, colors, className }: SeoulGuMapSvgProps) {
    const selectedDistrict = data.districts.find((district) => district.name === selectedGu);
    if (!selectedDistrict) {
        return null;
    }

    const otherDistricts = data.districts.filter((district) => district.name !== selectedGu);

    return (
        <svg viewBox={data.viewBox} aria-hidden="true" className={className}>
            <g>
                {otherDistricts.map((district) => (
                    <path
                        key={district.name}
                        d={district.path}
                        fill={colors.landFill}
                        stroke={colors.landStroke}
                        strokeWidth={1.3}
                        strokeLinejoin="round"
                    />
                ))}
            </g>
            {data.riverPath && (
                <path
                    d={data.riverPath}
                    fill="none"
                    stroke={colors.riverStroke}
                    strokeWidth={7}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={colors.riverOpacity}
                />
            )}
            <path
                d={selectedDistrict.path}
                fill={colors.selectedFill}
                stroke={colors.selectedStroke}
                strokeWidth={colors.selectedStrokeWidth ?? 2.4}
                strokeLinejoin="round"
            />
        </svg>
    );
}

const INPUT_MAP_COLORS: SeoulGuMapColors = {
    landFill: "var(--map-land)",
    landStroke: "var(--map-stroke)",
    riverStroke: "var(--map-river)",
    riverOpacity: 0.9,
    selectedFill: "var(--primary)",
    selectedStroke: "var(--map-selected-stroke)",
    selectedStrokeWidth: 2.4,
};

export interface GuLocationMapProps {
    data: GuMapData;
    selectedGu: string;
}

export function GuLocationMap({ data, selectedGu }: GuLocationMapProps) {
    const selectedDistrict = data.districts.find((district) => district.name === selectedGu);
    if (!selectedDistrict) {
        return null;
    }

    return (
        <div className="mt-1 grid grid-cols-[112px_minmax(0,1fr)] items-center gap-3 rounded-md border bg-muted/40 px-3 py-2.5 sm:grid-cols-[128px_minmax(0,1fr)]">
            <div className="w-full">
                <SeoulGuMapSvg
                    data={data}
                    selectedGu={selectedGu}
                    colors={INPUT_MAP_COLORS}
                    className="pointer-events-none block h-auto w-full"
                />
            </div>

            <div className="min-w-0">
                <p className="text-sm font-bold text-foreground">{selectedDistrict.name}</p>
                <p className="mt-0.5 text-[13px] leading-snug break-keep text-muted-foreground">
                    {selectedDistrict.description}
                </p>
            </div>
        </div>
    );
}
