import type {StrokePoint} from "./types";

export type DrawingTool = "pen" | "eraser";

/** Pointer button/buttons values for a stylus eraser end (Surface Pen, Wacom). */
const STYLUS_ERASER_BUTTON = 5;
const STYLUS_ERASER_BUTTONS_MASK = 32;

export interface PointerInputLike {
	pointerType: string;
	button: number;
	buttons: number;
}

/**
 * Whether this pointer may draw or erase on the capture layer.
 * With stylus-only drawing, finger touches are left to the native canvas so they pan and zoom,
 * and a resting palm never leaves marks. Mouse input always draws.
 */
export function canPointerDraw(event: Pick<PointerInputLike, "pointerType">, stylusOnlyDrawing: boolean): boolean {
	return !(stylusOnlyDrawing && event.pointerType === "touch");
}

/** Whether the pointer is a stylus flipped to its hardware eraser end. */
export function isStylusEraserPointer(event: PointerInputLike): boolean {
	if (event.pointerType !== "pen") {
		return false;
	}

	return event.button === STYLUS_ERASER_BUTTON || (event.buttons & STYLUS_ERASER_BUTTONS_MASK) !== 0;
}

/** Whether a pointerdown starts a draw/erase gesture: primary contact or a stylus eraser end. */
export function isDrawingPointerDown(event: PointerInputLike): boolean {
	return event.button === 0 || isStylusEraserPointer(event);
}

export function resolveDrawingTool(activeTool: DrawingTool, event: PointerInputLike): DrawingTool {
	return isStylusEraserPointer(event) ? "eraser" : activeTool;
}

/** Pressure follows changes over about this many stroke widths of travel. */
export const PRESSURE_SMOOTHING_STROKE_WIDTHS = 2;

/**
 * Distance-weighted moving average for stylus pressure. Raw Apple Pencil pressure jitters from
 * sample to sample; with pressure-driven width that jitter turns into ragged stroke edges.
 * Weighting by travelled distance (not sample count) makes it independent of the sampling rate,
 * while deliberate pressure changes over a few stroke widths still come through.
 */
export function smoothStrokePressure(previous: number, next: number, distance: number, smoothingLength: number): number {
	if (!Number.isFinite(previous) || !Number.isFinite(smoothingLength) || smoothingLength <= 0 || !Number.isFinite(distance)) {
		return next;
	}

	const alpha = 1 - Math.exp(-Math.max(0, distance) / smoothingLength);
	return previous + (next - previous) * alpha;
}

/**
 * Points from `from` (exclusive) to `to` (inclusive), spaced at most `step` apart,
 * so a fast eraser swipe cannot skip over thin strokes between pointer samples.
 */
export function samplePointsAlongSegment(from: StrokePoint, to: StrokePoint, step: number): StrokePoint[] {
	const distance = Math.hypot(to.x - from.x, to.y - from.y);

	if (!Number.isFinite(step) || step <= 0 || !Number.isFinite(distance) || distance <= step) {
		return [{x: to.x, y: to.y}];
	}

	const count = Math.min(Math.ceil(distance / step), 512);
	const points: StrokePoint[] = [];

	for (let index = 1; index <= count; index++) {
		const ratio = index / count;
		points.push({
			x: from.x + (to.x - from.x) * ratio,
			y: from.y + (to.y - from.y) * ratio,
		});
	}

	return points;
}
