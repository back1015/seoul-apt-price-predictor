import assert from "node:assert/strict";
import test from "node:test";
import data from "../../public/model.json" with { type: "json" };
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
