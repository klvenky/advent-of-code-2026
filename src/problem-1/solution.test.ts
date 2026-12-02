import { getIdLocation } from "./solution";
import { describe, it } from "node:test";
import assert from "node:assert";

describe("tests for getIdLocation", () => {
	it("test for", () => {
		assert.strictEqual(getIdLocation([{ id: 123, count: 1 }], { id: 124, count: 2 }), 1);
	});
});
