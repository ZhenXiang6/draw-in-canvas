import assert from "node:assert/strict";
import test from "node:test";
import {
	canPointerDraw,
	isDrawingPointerDown,
	isStylusEraserPointer,
	resolveDrawingTool,
	samplePointsAlongSegment,
} from "../src/pointer-input.ts";

const pen = {pointerType: "pen", button: 0, buttons: 1};
const finger = {pointerType: "touch", button: 0, buttons: 1};
const mouse = {pointerType: "mouse", button: 0, buttons: 1};
const penEraserEnd = {pointerType: "pen", button: 5, buttons: 32};

void test("stylus-only drawing leaves finger touches to the native canvas", () => {
	assert.equal(canPointerDraw(finger, true), false);
	assert.equal(canPointerDraw(pen, true), true);
	assert.equal(canPointerDraw(mouse, true), true);
	assert.equal(canPointerDraw(finger, false), true);
});

void test("detects a stylus hardware eraser end", () => {
	assert.equal(isStylusEraserPointer(penEraserEnd), true);
	assert.equal(isStylusEraserPointer({pointerType: "pen", button: -1, buttons: 32}), true);
	assert.equal(isStylusEraserPointer(pen), false);
	assert.equal(isStylusEraserPointer({pointerType: "mouse", button: 5, buttons: 32}), false);
});

void test("primary contact or eraser end starts a gesture, other buttons do not", () => {
	assert.equal(isDrawingPointerDown(pen), true);
	assert.equal(isDrawingPointerDown(penEraserEnd), true);
	assert.equal(isDrawingPointerDown({pointerType: "mouse", button: 2, buttons: 2}), false);
});

void test("eraser end overrides the selected tool", () => {
	assert.equal(resolveDrawingTool("pen", penEraserEnd), "eraser");
	assert.equal(resolveDrawingTool("pen", pen), "pen");
	assert.equal(resolveDrawingTool("eraser", pen), "eraser");
});

void test("samples a fast eraser swipe so no gap exceeds the step", () => {
	const points = samplePointsAlongSegment({x: 0, y: 0}, {x: 10, y: 0}, 3);
	assert.equal(points.length, 4);
	assert.deepEqual(points[points.length - 1], {x: 10, y: 0});

	let previous = {x: 0, y: 0};
	for (const point of points) {
		assert.ok(Math.hypot(point.x - previous.x, point.y - previous.y) <= 3);
		previous = point;
	}
});

void test("short or degenerate segments return just the end point", () => {
	assert.deepEqual(samplePointsAlongSegment({x: 0, y: 0}, {x: 1, y: 1}, 5), [{x: 1, y: 1}]);
	assert.deepEqual(samplePointsAlongSegment({x: 0, y: 0}, {x: 9, y: 0}, 0), [{x: 9, y: 0}]);
});
