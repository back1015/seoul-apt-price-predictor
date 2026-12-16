import assert from "node:assert/strict";
import test from "node:test";
import data from "../../public/model.json" with { type: "json" };
import { getLitFloorRow } from "./apartment-floor.ts";
import { buildAreaCurve } from "./area-curve.ts";
import { formatArea } from "./format-area.ts";
import { parseModel } from "./model.ts";
import { buildVector } from "./preprocess.ts";
import { predict, runners } from "./predict.ts";

const model = parseModel(data);
const spec = model.preprocess;
const input = { gu: spec.gu_list[0], area: 84, floor: 10, builtYear: 2010 };

for (const [i, { input: row, expected }] of data.tests.entries()) {
    test("Python 예측 재현 " + (i + 1), () => {
        const apt = { gu: row.gu, area: row.area, floor: row.floor, builtYear: row.built_year };
        const logPrice = runners.linear.forward(buildVector(apt, spec), model.models.linear);
        assert.ok(Math.abs(logPrice - expected.linear) <= 1e-9);
        const [result] = predict(apt, model);
        assert.equal(result.priceManwon, Math.expm1(logPrice));
        assert.equal(result.label, "선형회귀");
    });
}

test("기준연도 이후 준공 시 나이를 0으로 제한", () => {
    const year = Number(spec.reference_ym.slice(0, 4));
    assert.deepEqual(
        buildVector({ ...input, builtYear: year + 1 }, spec),
        buildVector({ ...input, builtYear: year }, spec),
    );
});

test("등록되지 않은 구와 모델 거부", () => {
    assert.throws(() => predict({ ...input, gu: "없는구" }, model), /자치구/);
    assert.throws(
        () => parseModel({ ...data, models: { ...data.models, unknown: {} } }),
        /지원하지 않는 모델/,
    );
});

test("규격 버전, 스케일러, 계수 길이 검사", () => {
    assert.throws(() => parseModel({ ...data, schema_version: 0 }), /schema_version/);
    const bad = structuredClone(data);
    bad.preprocess.scaler.scale[0] = 0;
    assert.throws(() => parseModel(bad), /스케일러/);
    assert.throws(
        () => parseModel({ ...data, models: { linear: { coef: [], intercept: 0 } } }),
        /가중치/,
    );
});

test("면적 곡선은 30~150㎡의 5㎡ 간격과 요약·제출 면적을 중복 없이 정렬한다", () => {
    for (const area of [30, 59, 84, 85, 114, 150]) {
        const { points } = buildAreaCurve({ ...input, area }, model);
        const areas = points.map((point) => point.area);
        assert.equal(areas.length, 28);
        assert.equal(areas[0], 30);
        assert.equal(areas.at(-1), 150);
        assert.ok(areas.every((value, i) => i === 0 || value > areas[i - 1]));
        assert.equal(areas.filter((value) => value % 5 === 0).length, 25);
    }
});

test("요약 면적과 소수 제출 면적의 가격은 같은 조건의 직접 예측과 일치한다", () => {
    const apt = { gu: "마포구", area: 84.95, floor: 7, builtYear: 1998 };
    const curve = buildAreaCurve(apt, model);
    assert.equal(curve.currentArea, 84.95);
    assert.deepEqual(curve.summaryAreas, [59, 84, 114]);
    assert.deepEqual(
        curve.series,
        predict(apt, model).map(({ id, label }) => ({ id, label })),
    );
    assert.equal(curve.points.length, 29);
    for (const area of [59, 84, 114, 84.95]) {
        const point = curve.points.find((p) => p.area === area);
        assert.ok(point);
        for (const result of predict({ ...apt, area }, model)) {
            assert.equal(point.pricesManwon[result.id], result.priceManwon);
        }
    }
});

test("곡선 범위 밖의 제출 면적은 currentArea에만 남긴다", () => {
    for (const area of [29.99, 150.01]) {
        const curve = buildAreaCurve({ ...input, area }, model);
        assert.equal(curve.currentArea, area);
        assert.ok(curve.points.every((p) => p.area >= 30 && p.area <= 150));
    }
});

test("전용면적은 정수 평으로 반올림하고 기존 ㎡ 표기를 유지한다", () => {
    for (const [sqm, rounded] of [
        [30, 9],
        [59, 18],
        [84, 25],
        [114, 34],
        [150, 45],
    ]) {
        assert.equal(formatArea(sqm), `${sqm}㎡ (${rounded}평)`);
        assert.equal(formatArea(sqm, "pyeong"), `${rounded}평`);
    }
    assert.equal(formatArea(84.955), "84.955㎡ (26평)");
    assert.equal(formatArea(84.956, "chart"), "84.96㎡ (26평)");
});

test("유효하지 않은 면적은 표시하지 않는다", () => {
    for (const area of [0, -1, NaN, Infinity, -Infinity]) {
        assert.equal(formatArea(area), "");
        assert.equal(formatArea(area, "pyeong"), "");
    }
});

test("층수에 맞는 아파트 창문 줄 번호를 계산한다", () => {
    for (const bad of [undefined, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY]) {
        assert.equal(getLitFloorRow(bad), null);
    }
    for (const [floor, row] of [
        [-2, 1],
        [0, 1],
        [1, 1],
        [5, 5],
        [10, 10],
        [11, 11],
        [20, 11],
        [21, 12],
        [35, 12],
        [36, 13],
        [68, 13],
    ]) {
        assert.equal(getLitFloorRow(floor), row);
    }
});
