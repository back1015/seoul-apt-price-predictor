const numeric = ["area", "floor", "age", "year", "month"];

export interface Preprocess {
    features: string[];
    gu_list: string[];
    dong_groups: Record<string, Record<string, string>>;
    reference_ym: string;
    scaler: { cols: string[]; mean: number[]; scale: number[] };
}

export interface LinearModel {
    coef: number[];
    intercept: number;
}

export interface Model {
    preprocess: Preprocess;
    models: { linear: LinearModel };
}

function record(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function numbers(value: unknown, size: number): value is number[] {
    return Array.isArray(value) && value.length === size && value.every(Number.isFinite);
}

function sameNames(value: unknown, expected: string[]): value is string[] {
    return (
        Array.isArray(value) &&
        value.length === expected.length &&
        expected.every((name) => value.includes(name))
    );
}

export function parseModel(data: unknown): Model {
    if (!record(data) || data.schema_version !== 2) throw new Error("지원하지 않는 schema_version");
    const p = data.preprocess;
    if (
        !record(p) ||
        typeof p.reference_ym !== "string" ||
        !/^\d{4}-(0[1-9]|1[0-2])$/.test(p.reference_ym)
    ) {
        throw new Error("잘못된 기준월");
    }
    const gu = p.gu_list;
    if (
        !Array.isArray(gu) ||
        !gu.length ||
        !gu.every((g) => typeof g === "string" && g.trim()) ||
        new Set(gu).size !== gu.length
    ) {
        throw new Error("잘못된 자치구 목록");
    }
    const groups = p.dong_groups;
    if (!record(groups) || !sameNames(Object.keys(groups), gu)) {
        throw new Error("잘못된 dong_groups 자치구 목록");
    }
    const groupFeatures = new Set<string>();
    for (const district of gu) {
        const dongs = groups[district];
        if (!record(dongs) || !Object.keys(dongs).length) throw new Error("빈 dong_groups");
        for (const [dong, group] of Object.entries(dongs)) {
            if (!dong.trim() || (group !== district + "_" + dong && group !== district + "_기타")) {
                throw new Error("잘못된 dong_groups 묶음");
            }
            groupFeatures.add("dong_group_" + group);
        }
    }
    const dongGroups = groups as Preprocess["dong_groups"];
    if (!sameNames(p.features, [...numeric, ...groupFeatures])) throw new Error("잘못된 피처 목록");
    const s = p.scaler;
    if (
        !record(s) ||
        !sameNames(s.cols, numeric) ||
        !numbers(s.mean, numeric.length) ||
        !numbers(s.scale, numeric.length) ||
        s.scale.some((n) => n <= 0)
    ) {
        throw new Error("잘못된 스케일러");
    }
    if (!record(data.models)) throw new Error("모델 목록 누락");
    for (const type of Object.keys(data.models)) {
        if (type !== "linear") throw new Error("지원하지 않는 모델: " + type);
    }
    const linear = data.models.linear;
    if (
        !record(linear) ||
        !numbers(linear.coef, p.features.length) ||
        typeof linear.intercept !== "number" ||
        !Number.isFinite(linear.intercept)
    ) {
        throw new Error("잘못된 선형회귀 가중치");
    }
    if (
        !record(data.meta) ||
        !record(data.meta.valid_rmsle) ||
        !Number.isFinite(data.meta.valid_rmsle.linear)
    ) {
        throw new Error("잘못된 검증 점수");
    }
    if (
        !Array.isArray(data.tests) ||
        !data.tests.length ||
        !data.tests.every(
            (t) =>
                record(t) &&
                record(t.input) &&
                typeof t.input.gu === "string" &&
                Object.hasOwn(dongGroups, t.input.gu) &&
                typeof t.input.dong === "string" &&
                Object.hasOwn(dongGroups[t.input.gu], t.input.dong) &&
                [t.input.area, t.input.floor, t.input.built_year].every(Number.isFinite) &&
                record(t.expected) &&
                Number.isFinite(t.expected.linear),
        )
    ) {
        throw new Error("잘못된 재현 테스트");
    }
    return {
        preprocess: {
            features: p.features,
            gu_list: gu,
            dong_groups: dongGroups,
            reference_ym: p.reference_ym,
            scaler: { cols: s.cols, mean: s.mean, scale: s.scale },
        },
        models: { linear: { coef: linear.coef, intercept: linear.intercept } },
    };
}
