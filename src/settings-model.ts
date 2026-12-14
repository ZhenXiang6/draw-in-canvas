export const STROKE_WIDTH_MIN = 1;
export const STROKE_WIDTH_MAX = 32;
export const STROKE_WIDTH_STEP = 1;
export const DEFAULT_STROKE_WIDTH = 4;
export const STROKE_HARDNESS_MIN = 0;
export const STROKE_HARDNESS_MAX = 100;
export const STROKE_HARDNESS_STEP = 1;
export const DEFAULT_STROKE_HARDNESS = 100;
export const STROKE_OPACITY_MIN = 1;
export const STROKE_OPACITY_MAX = 100;
export const STROKE_OPACITY_STEP = 1;
export const DEFAULT_STROKE_OPACITY = 100;
export const ERASER_SIZE_MIN = 4;
export const ERASER_SIZE_MAX = 96;
export const ERASER_SIZE_STEP = 1;
export const DEFAULT_ERASER_SIZE = 20;
export const QUICK_COLORS_LIMIT = 8;
export const DEFAULT_QUICK_COLORS: readonly string[] = ["#1e1e1e", "#e03131", "#1971c2", "#2f9e44", "#f08c00", "#ffffff"];
export const FREEHAND_THINNING_MIN = -0.99;
export const FREEHAND_THINNING_MAX = 0.99;
export const FREEHAND_THINNING_STEP = 0.01;
export const DEFAULT_FREEHAND_THINNING = 0.5;
export const FREEHAND_STREAMLINE_MIN = 0.01;
export const FREEHAND_STREAMLINE_MAX = 0.99;
export const FREEHAND_STREAMLINE_STEP = 0.01;
export const DEFAULT_FREEHAND_STREAMLINE = 0.5;
export const FREEHAND_SMOOTHING_MIN = 0.01;
export const FREEHAND_SMOOTHING_MAX = 0.99;
export const FREEHAND_SMOOTHING_STEP = 0.01;
export const DEFAULT_FREEHAND_SMOOTHING = 0.5;
export const FREEHAND_TAPER_MIN = 0;
export const FREEHAND_TAPER_MAX = 100;
export const FREEHAND_TAPER_STEP = 1;
export const DEFAULT_FREEHAND_TAPER_START = 8;
export const DEFAULT_FREEHAND_TAPER_END = 8;

export const FREEHAND_SLIDER_SETTINGS = {
	strokeThinning: {
		label: "Thinning",
		min: FREEHAND_THINNING_MIN,
		max: FREEHAND_THINNING_MAX,
		step: FREEHAND_THINNING_STEP,
		defaultValue: DEFAULT_FREEHAND_THINNING,
		ariaLabel: "Stroke thinning",
	},
	strokeStreamline: {
		label: "Streamline",
		min: FREEHAND_STREAMLINE_MIN,
		max: FREEHAND_STREAMLINE_MAX,
		step: FREEHAND_STREAMLINE_STEP,
		defaultValue: DEFAULT_FREEHAND_STREAMLINE,
		ariaLabel: "Stroke streamline",
	},
	strokeSmoothing: {
		label: "Smoothing",
		min: FREEHAND_SMOOTHING_MIN,
		max: FREEHAND_SMOOTHING_MAX,
		step: FREEHAND_SMOOTHING_STEP,
		defaultValue: DEFAULT_FREEHAND_SMOOTHING,
		ariaLabel: "Stroke smoothing",
	},
	strokeTaperStart: {
		label: "Taper start",
		min: FREEHAND_TAPER_MIN,
		max: FREEHAND_TAPER_MAX,
		step: FREEHAND_TAPER_STEP,
		defaultValue: DEFAULT_FREEHAND_TAPER_START,
		ariaLabel: "Stroke taper start",
	},
	strokeTaperEnd: {
		label: "Taper end",
		min: FREEHAND_TAPER_MIN,
		max: FREEHAND_TAPER_MAX,
		step: FREEHAND_TAPER_STEP,
		defaultValue: DEFAULT_FREEHAND_TAPER_END,
		ariaLabel: "Stroke taper end",
	},
} as const;

export type FreehandSliderSetting = keyof typeof FREEHAND_SLIDER_SETTINGS;

export interface DrawInCanvasSettings {
	strokeColor: string;
	strokeWidth: number;
	strokeHardness: number;
	strokeOpacity: number;
	beautifulStrokes: boolean;
	usePenCursorFallback: boolean;
	allowTinyCanvasElements: boolean;
	stylusOnlyDrawing: boolean;
	eraserSize: number;
	quickColors: string[];
	penStyle: PenStyle;
	strokeThinning: number;
	strokeStreamline: number;
	strokeSmoothing: number;
	strokeTaperStart: number;
	strokeTaperEnd: number;
}

/** "custom" means the handwriting values were tuned by hand and no preset is enforced. */
export type PenStyle = "fountain" | "ballpoint" | "custom";
export type PenStylePresetName = Exclude<PenStyle, "custom">;
export type PenStylePreset = Pick<DrawInCanvasSettings,
	"beautifulStrokes" | "strokeThinning" | "strokeStreamline" | "strokeSmoothing" | "strokeTaperStart" | "strokeTaperEnd">;

/**
 * Fountain pen: strongly pressure-driven width (thin when light, full when pressed), low streamline
 * so the ink keeps up with the Pencil, soft tapered ends. Ballpoint: nearly even width, no taper.
 * Taper values are screen pixels.
 */
export const PEN_STYLE_PRESETS: Readonly<Record<PenStylePresetName, Readonly<PenStylePreset>>> = {
	fountain: {
		beautifulStrokes: true,
		strokeThinning: 0.6,
		strokeStreamline: 0.32,
		strokeSmoothing: 0.62,
		strokeTaperStart: 4,
		strokeTaperEnd: 14,
	},
	ballpoint: {
		beautifulStrokes: true,
		strokeThinning: 0.15,
		strokeStreamline: 0.32,
		strokeSmoothing: 0.55,
		strokeTaperStart: 0,
		strokeTaperEnd: 0,
	},
};

export const DEFAULT_PEN_STYLE: PenStylePresetName = "fountain";

export const DEFAULT_SETTINGS: DrawInCanvasSettings = {
	strokeColor: "#ff5a5f",
	strokeWidth: DEFAULT_STROKE_WIDTH,
	strokeHardness: DEFAULT_STROKE_HARDNESS,
	strokeOpacity: DEFAULT_STROKE_OPACITY,
	usePenCursorFallback: true,
	allowTinyCanvasElements: false,
	stylusOnlyDrawing: true,
	eraserSize: DEFAULT_ERASER_SIZE,
	quickColors: [...DEFAULT_QUICK_COLORS],
	penStyle: DEFAULT_PEN_STYLE,
	// Handwriting values (beautifulStrokes, thinning, streamline, smoothing, tapers) come from the default pen.
	...PEN_STYLE_PRESETS[DEFAULT_PEN_STYLE],
};

export function isPenStylePresetName(value: unknown): value is PenStylePresetName {
	return value === "fountain" || value === "ballpoint";
}

/** Returns settings with the preset's handwriting values applied. */
export function applyPenStyle<T extends DrawInCanvasSettings>(settings: T, style: PenStyle): T {
	return isPenStylePresetName(style)
		? {...settings, ...PEN_STYLE_PRESETS[style], penStyle: style}
		: {...settings, penStyle: "custom"};
}

/** Which preset the current handwriting values match, or "custom". */
export function detectPenStyle(settings: PenStylePreset): PenStyle {
	for (const name of ["fountain", "ballpoint"] as const) {
		const preset = PEN_STYLE_PRESETS[name];

		if ((Object.keys(preset) as Array<keyof PenStylePreset>).every((key) => settings[key] === preset[key])) {
			return name;
		}
	}

	return "custom";
}

export function normalizeStrokeWidth(value: unknown): number {
	const numericValue = typeof value === "number" ? value : Number(value);

	if (!Number.isFinite(numericValue)) {
		return DEFAULT_STROKE_WIDTH;
	}

	const steppedValue = Math.round(numericValue / STROKE_WIDTH_STEP) * STROKE_WIDTH_STEP;
	return Math.min(STROKE_WIDTH_MAX, Math.max(STROKE_WIDTH_MIN, steppedValue));
}

export function normalizeStrokeHardness(value: unknown): number {
	const numericValue = typeof value === "number" ? value : Number(value);

	if (!Number.isFinite(numericValue)) {
		return DEFAULT_STROKE_HARDNESS;
	}

	const steppedValue = Math.round(numericValue / STROKE_HARDNESS_STEP) * STROKE_HARDNESS_STEP;
	return Math.min(STROKE_HARDNESS_MAX, Math.max(STROKE_HARDNESS_MIN, steppedValue));
}

export function normalizeStrokeOpacity(value: unknown): number {
	const numericValue = typeof value === "number" ? value : Number(value);

	if (!Number.isFinite(numericValue)) {
		return DEFAULT_STROKE_OPACITY;
	}

	const steppedValue = Math.round(numericValue / STROKE_OPACITY_STEP) * STROKE_OPACITY_STEP;
	return Math.min(STROKE_OPACITY_MAX, Math.max(STROKE_OPACITY_MIN, steppedValue));
}

export function normalizeEraserSize(value: unknown): number {
	const numericValue = typeof value === "number" ? value : Number(value);

	if (!Number.isFinite(numericValue)) {
		return DEFAULT_ERASER_SIZE;
	}

	const steppedValue = Math.round(numericValue / ERASER_SIZE_STEP) * ERASER_SIZE_STEP;
	return Math.min(ERASER_SIZE_MAX, Math.max(ERASER_SIZE_MIN, steppedValue));
}

/**
 * Quick pen colors: an array or a comma/space separated string of hex colors (#rgb or #rrggbb).
 * Invalid entries are dropped; an empty result falls back to the defaults.
 */
export function normalizeQuickColors(value: unknown): string[] {
	const entries = typeof value === "string"
		? value.split(/[\s,]+/)
		: Array.isArray(value) ? value : [];
	const colors: string[] = [];

	for (const entry of entries) {
		if (typeof entry !== "string") {
			continue;
		}

		const color = entry.trim().toLowerCase();

		if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/.test(color) && !colors.includes(color)) {
			colors.push(color);
		}
	}

	return colors.length > 0 ? colors.slice(0, QUICK_COLORS_LIMIT) : [...DEFAULT_QUICK_COLORS];
}

export function normalizeFreehandSliderValue(setting: FreehandSliderSetting, value: unknown): number {
	const slider = FREEHAND_SLIDER_SETTINGS[setting];
	const numericValue = typeof value === "number" ? value : Number(value);

	if (!Number.isFinite(numericValue)) {
		return slider.defaultValue;
	}

	const steppedValue = Math.round(numericValue / slider.step) * slider.step;
	const clampedValue = Math.min(slider.max, Math.max(slider.min, steppedValue));
	return roundSliderValue(clampedValue, slider.step);
}

export function normalizeDrawInCanvasSettings(
	settings: Partial<DrawInCanvasSettings> | null | undefined,
): DrawInCanvasSettings {
	const savedSettings = settings ?? {};
	const normalized: DrawInCanvasSettings = {
		...DEFAULT_SETTINGS,
		...savedSettings,
		strokeColor: savedSettings.strokeColor?.trim() || DEFAULT_SETTINGS.strokeColor,
		strokeWidth: normalizeStrokeWidth(savedSettings.strokeWidth),
		strokeHardness: normalizeStrokeHardness(savedSettings.strokeHardness),
		strokeOpacity: normalizeStrokeOpacity(savedSettings.strokeOpacity),
		beautifulStrokes: savedSettings.beautifulStrokes === true,
		usePenCursorFallback: savedSettings.usePenCursorFallback !== false,
		allowTinyCanvasElements: savedSettings.allowTinyCanvasElements === true,
		stylusOnlyDrawing: savedSettings.stylusOnlyDrawing !== false,
		eraserSize: normalizeEraserSize(savedSettings.eraserSize),
		quickColors: normalizeQuickColors(savedSettings.quickColors),
		strokeThinning: normalizeFreehandSliderValue("strokeThinning", savedSettings.strokeThinning),
		strokeStreamline: normalizeFreehandSliderValue("strokeStreamline", savedSettings.strokeStreamline),
		strokeSmoothing: normalizeFreehandSliderValue("strokeSmoothing", savedSettings.strokeSmoothing),
		strokeTaperStart: normalizeFreehandSliderValue("strokeTaperStart", savedSettings.strokeTaperStart),
		strokeTaperEnd: normalizeFreehandSliderValue("strokeTaperEnd", savedSettings.strokeTaperEnd),
		penStyle: "custom",
	};

	// Settings saved before pen styles existed have no penStyle: they move to the default pen once.
	// A preset name keeps its values authoritative, so preset tuning updates reach existing installs.
	if (savedSettings.penStyle === "custom") {
		return normalized;
	}

	return applyPenStyle(normalized, isPenStylePresetName(savedSettings.penStyle) ? savedSettings.penStyle : DEFAULT_PEN_STYLE);
}

function roundSliderValue(value: number, step: number): number {
	const decimalPlaces = step.toString().split(".")[1]?.length ?? 0;
	return Number(value.toFixed(decimalPlaces));
}
