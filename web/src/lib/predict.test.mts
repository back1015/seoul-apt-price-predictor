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
const input = { gu: "마포구", dong: "공덕동", area: 84, floor: 10, builtYear: 2010 };

for (const [i, { input: row, expected }] of data.tests.entries()) {
    test("Python 예측 재현 " + (i + 1), () => {
        const apt = {
            gu: row.gu,
            dong: row.dong,
            area: row.area,
            floor: row.floor,
            builtYear: row.built_year,
        };
        const logPrice = runners.linear.forward(buildVector(apt, spec), model.models.linear);
        assert.ok(Math.abs(logPrice - expected.linear) <= 1e-9);
        const [result] = predict(apt, model);
        assert.equal(result.priceManwon, Math.expm1(logPrice));
        assert.equal(result.label, "선형회귀");
    });
}

test("종로구 옥인동과 견지동은 같은 기타 묶음으로 계산", () => {
    const gu = "종로구";
    const a = { ...input, gu, dong: "옥인동" };
    const b = { ...input, gu, dong: "견지동" };
    assert.equal(buildVector(a, spec)[spec.features.indexOf("dong_group_종로구_기타")], 1);
    assert.deepEqual(buildVector(a, spec), buildVector(b, spec));
    assert.deepEqual(predict(a, model), predict(b, model));
});

test("신사동은 강남구와 은평구에서 다른 가격을 계산", () => {
    const price = (gu: string) => predict({ ...input, gu, dong: "신사동" }, model)[0].priceManwon;
    assert.notEqual(price("강남구"), price("은평구"));
});

test("모르는 동과 상속받은 이름, 누락된 동 피처 거부", () => {
    for (const dong of ["", "없는동", "constructor", "__proto__"]) {
        assert.throws(() => predict({ ...input, dong }, model), /알 수 없는 동/);
    }
    assert.throws(() => predict({ ...input, gu: "constructor" }, model), /자치구/);
    assert.throws(() => buildVector(input, { ...spec, features: [] }), /동 피처/);
});

test("구 누락, 빈 동 목록, 잘못된 묶음과 피처, 미등록 테스트 동 거부", () => {
    const groups = spec.dong_groups;
    for (const dong_groups of [
        undefined,
        {},
        { ...groups, 마포구: {} },
        { ...groups, 마포구: { 공덕동: 1 } },
        { ...groups, 마포구: { 공덕동: "종로구_기타" } },
    ]) {
        assert.throws(
            () => parseModel({ ...data, preprocess: { ...spec, dong_groups } }),
            /dong_groups/,
        );
    }
    const features = spec.features.map((name) =>
        name === "dong_group_마포구_공덕동" ? "gu_마포구" : name,
    );
    assert.throws(() => parseModel({ ...data, preprocess: { ...spec, features } }), /피처/);
    const bad = structuredClone(data);
    bad.tests[0].input.dong = "constructor";
    assert.throws(() => parseModel(bad), /재현 테스트/);
});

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
    assert.throws(() => parseModel({ ...data, schema_version: 1 }), /schema_version/);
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
    const apt = { ...input, area: 84.95, floor: 7, builtYear: 1998 };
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
