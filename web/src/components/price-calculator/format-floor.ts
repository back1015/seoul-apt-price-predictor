export function formatFloorLabel(floor: number): string {
    return floor < 0 ? `지하 ${Math.abs(floor)}층` : `${floor}층`;
}
