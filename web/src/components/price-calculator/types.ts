export interface AptInput {
    gu: string;
    area: number;
    floor: number;
    builtYear: number;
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
