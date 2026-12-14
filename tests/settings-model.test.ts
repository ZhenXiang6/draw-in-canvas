import assert from "node:assert/strict";
import test from "node:test";

import {
	DEFAULT_QUICK_COLORS,
	DEFAULT_SETTINGS,
	PEN_STYLE_PRESETS,
	applyPenStyle,
	detectPenStyle,
	normalizeDrawInCanvasSettings,
	normalizeQuickColors,
} from "../src/settings-model.ts";

void test("uses defaults when no plugin settings data exists", () => {
	assert.deepEqual(normalizeDrawInCanvasSettings(null), DEFAULT_SETTINGS);
});

void test("uses defaults when plugin settings data is undefined", () => {
	assert.deepEqual(normalizeDrawInCanvasSettings(undefined), DEFAULT_SETTINGS);
});

void test("new installs and settings saved before pen styles get the fountain pen", () => {
	const fromNothing = normalizeDrawInCanvasSettings(null);
	assert.equal(fromNothing.penStyle, "fountain");
	assert.equal(fromNothing.beautifulStrokes, true);
	assert.equal(fromNothing.strokeThinning, PEN_STYLE_PRESETS.fountain.strokeThinning);

	const legacy = normalizeDrawInCanvasSettings({beautifulStrokes: false, strokeThinning: 0.5, strokeColor: "#123456"});
	assert.equal(legacy.penStyle, "fountain");
	assert.equal(legacy.beautifulStrokes, true);
	assert.equal(legacy.strokeColor, "#123456");
});

void test("custom pen values are kept, presets stay authoritative", () => {
	const custom = normalizeDrawInCanvasSettings({penStyle: "custom", beautifulStrokes: false, strokeThinning: 0.3});
	assert.equal(custom.penStyle, "custom");
	assert.equal(custom.beautifulStrokes, false);
	assert.equal(custom.strokeThinning, 0.3);

	const ballpoint = normalizeDrawInCanvasSettings({penStyle: "ballpoint", strokeThinning: 0.9});
	assert.equal(ballpoint.strokeThinning, PEN_STYLE_PRESETS.ballpoint.strokeThinning);
});

void test("detects which preset the handwriting values match", () => {
	assert.equal(detectPenStyle(applyPenStyle(DEFAULT_SETTINGS, "ballpoint")), "ballpoint");
	assert.equal(detectPenStyle(applyPenStyle(DEFAULT_SETTINGS, "fountain")), "fountain");
	assert.equal(detectPenStyle({...DEFAULT_SETTINGS, strokeThinning: 0.11}), "custom");
});

void test("quick colors keep valid unique hex colors and fall back to defaults", () => {
	assert.deepEqual(normalizeQuickColors("#000, #FF0000 red #ff0000 #12345"), ["#000", "#ff0000"]);
	assert.deepEqual(normalizeQuickColors(["#111111", 5, "#222222"]), ["#111111", "#222222"]);
	assert.deepEqual(normalizeQuickColors("nope"), [...DEFAULT_QUICK_COLORS]);
	assert.equal(normalizeQuickColors(Array.from({length: 12}, (_, i) => `#00000${i.toString(16)}`)).length, 8);
});
