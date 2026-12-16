import assert from "node:assert/strict";
import test from "node:test";
import model from "../../public/model.json" with { type: "json" };
import { guMap } from "./gu-map.ts";

test("지도 25개 구가 모델 자치구와 일대일로 일치한다", () => {
    const names = guMap.districts.map(({ name }) => name);
    assert.equal(names.length, 25);
    assert.equal(new Set(names).size, 25);
    assert.deepEqual(names.sort(), [...model.preprocess.gu_list].sort());
});

test("구 경계와 한강 경로에 허용된 문자만 있고 구별 설명이 있다", () => {
    const pathPattern = /^M[MLZ0-9 ]+$/;
    assert.match(guMap.riverPath ?? "", pathPattern);
    for (const { name, path, description } of guMap.districts) {
        assert.match(path, pathPattern, name);
        assert.ok(description.trim(), name);
    }
});
