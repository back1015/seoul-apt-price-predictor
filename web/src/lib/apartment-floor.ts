export const APARTMENT_FLOOR_ROWS = 13;

export function getLitFloorRow(floor?: number): number | null {
    if (floor === undefined || !Number.isFinite(floor)) {
        return null;
    }
    if (floor <= 0) {
        return 1;
    }
    if (floor <= 10) {
        return Math.floor(floor);
    }
    if (floor <= 20) {
        return 11;
    }
    if (floor <= 35) {
        return 12;
    }
    return APARTMENT_FLOOR_ROWS;
}
