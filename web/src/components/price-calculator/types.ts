export interface AptInput {
    gu: string;
    dong: string;
    area: number;
    floor: number;
    builtYear: number;
}

export type NumericInputField = "area" | "builtYear";

export type InputField = "gu" | "dong" | "floor" | NumericInputField;

export interface DongOption {
    name: string;
    grouped: boolean;
}

export interface NumericRange {
    min: number;
    max: number;
}

export interface InputBounds {
    area: NumericRange;
    floor: NumericRange;
    builtYear: NumericRange;
}

export interface PredictionResult {
    id: string;
    label: string;
    description?: string;
    priceManwon: number | null;
    badge?: string;
    highlight?: boolean;
}

export interface AreaCurveSeries {
    id: string;
    label: string;
}

export interface AreaCurvePoint {
    area: number;
    pricesManwon: Record<string, number | null>;
}

export interface AreaCurveData {
    currentArea: number;
    series: readonly AreaCurveSeries[];
    points: readonly AreaCurvePoint[];
    summaryAreas?: readonly number[];
}

export interface GuMapDistrict {
    name: string;
    path: string;
    description: string;
}

export interface GuMapData {
    viewBox: string;
    districts: readonly GuMapDistrict[];
    riverPath?: string;
}

export type Theme = "light" | "dark";

export type ConditionItemKind = "gu" | "area" | "floor" | "builtYear";

export interface ConditionItem {
    kind: ConditionItemKind;
    text: string;
}
