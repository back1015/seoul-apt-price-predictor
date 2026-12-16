import type { GuMapData } from "./types";

export interface GuLocationMapProps {
    data: GuMapData;
    selectedGu: string;
}

export function GuLocationMap({ data, selectedGu }: GuLocationMapProps) {
    const selectedDistrict = data.districts.find((district) => district.name === selectedGu);
    if (!selectedDistrict) {
        return null;
    }

    const otherDistricts = data.districts.filter((district) => district.name !== selectedGu);

    return (
        <div className="mt-1 grid grid-cols-[112px_minmax(0,1fr)] items-center gap-3 rounded-md border bg-muted/40 px-3 py-2.5 sm:grid-cols-[128px_minmax(0,1fr)]">
            <div className="w-full">
                <svg
                    viewBox={data.viewBox}
                    aria-hidden="true"
                    className="pointer-events-none block h-auto w-full"
                >
                    <g>
                        {otherDistricts.map((district) => (
                            <path
                                key={district.name}
                                d={district.path}
                                fill="var(--map-land)"
                                stroke="var(--map-stroke)"
                                strokeWidth={1.3}
                                strokeLinejoin="round"
                            />
                        ))}
                    </g>
                    {data.riverPath && (
                        <path
                            d={data.riverPath}
                            fill="none"
                            stroke="var(--map-river)"
                            strokeWidth={7}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            opacity={0.9}
                        />
                    )}
                    <path
                        d={selectedDistrict.path}
                        fill="var(--primary)"
                        stroke="var(--map-selected-stroke)"
                        strokeWidth={2.4}
                        strokeLinejoin="round"
                    />
                </svg>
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
