import assert from "node:assert/strict";
import test from "node:test";
import { getServerTheme, resolveTheme } from "./theme.ts";

test("서버는 테마를 지정하지 않는다", () => {
    assert.equal(getServerTheme(), undefined);
});

test("정확한 저장값만 기기 설정보다 우선한다", () => {
    assert.equal(resolveTheme("dark", false), "dark");
    assert.equal(resolveTheme("light", true), "light");
    for (const value of [
        null,
        undefined,
        "",
        "Dark",
        "dark ",
        " light",
        "system",
        true,
        ["dark"],
    ]) {
        assert.equal(resolveTheme(value, false), "light");
        assert.equal(resolveTheme(value, true), "dark");
    }
});
