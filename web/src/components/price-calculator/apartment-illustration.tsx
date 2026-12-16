import { APARTMENT_FLOOR_ROWS, getLitFloorRow } from "@/lib/apartment-floor";

export interface ApartmentIllustrationProps {
    floor?: number;
}

const CENTER_ROWS = Array.from({ length: APARTMENT_FLOOR_ROWS }, (_, index) => index);
const CENTER_COLS = [0, 1, 2] as const;
const LEFT_ROWS = Array.from({ length: 8 }, (_, index) => index);
const LEFT_COLS = [0, 1] as const;

export function ApartmentIllustration({ floor }: ApartmentIllustrationProps) {
    const litRow = getLitFloorRow(floor);
    const litRowIndex = litRow !== null ? APARTMENT_FLOOR_ROWS - litRow : -1;

    return (
        <svg
            viewBox="0 0 170 190"
            aria-hidden="true"
            className="pointer-events-none absolute right-3 bottom-0 h-[112px] w-auto sm:right-5 sm:h-[190px]"
        >
            <g fill="var(--hero-building)">
                <rect x={0} y={80} width={58} height={110} />
                <rect x={66} y={14} width={74} height={176} />
                <rect x={148} y={104} width={22} height={86} />
            </g>
            <g>
                {CENTER_ROWS.map((row) =>
                    CENTER_COLS.map((col) => {
                        const isLit = row === litRowIndex && col === 1;
                        return (
                            <rect
                                key={`c-${row}-${col}`}
                                x={76 + col * 20}
                                y={24 + row * 12.5}
                                width={13}
                                height={7}
                                rx={1}
                                fill={isLit ? "#fde68a" : "rgba(255, 255, 255, 0.15)"}
                            />
                        );
                    }),
                )}
                {LEFT_ROWS.map((row) =>
                    LEFT_COLS.map((col) => (
                        <rect
                            key={`l-${row}-${col}`}
                            x={11 + col * 21}
                            y={91 + row * 12.5}
                            width={14}
                            height={7}
                            rx={1}
                            fill="rgba(255, 255, 255, 0.11)"
                        />
                    )),
                )}
            </g>
        </svg>
    );
}
