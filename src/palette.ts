import type { Theme } from "./types";

function hexToHsl(hex: string): [number, number, number] {
	const n = Number.parseInt(hex.replace("#", ""), 16);
	const r = ((n >> 16) & 255) / 255;
	const g = ((n >> 8) & 255) / 255;
	const b = (n & 255) / 255;
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	let h = 0;
	const l = (max + min) / 2;
	const d = max - min;
	const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
	if (d !== 0) {
		if (max === r) h = ((g - b) / d) % 6;
		else if (max === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
	}
	return [(h * 60 + 360) % 360, s, l];
}

function hslToHex(h: number, s: number, l: number): string {
	const c = (1 - Math.abs(2 * l - 1)) * s;
	const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
	const m = l - c / 2;
	let r = 0;
	let g = 0;
	let b = 0;
	if (h < 60) [r, g, b] = [c, x, 0];
	else if (h < 120) [r, g, b] = [x, c, 0];
	else if (h < 180) [r, g, b] = [0, c, x];
	else if (h < 240) [r, g, b] = [0, x, c];
	else if (h < 300) [r, g, b] = [x, 0, c];
	else [r, g, b] = [c, 0, x];
	const to = (v: number) =>
		Math.round((v + m) * 255)
			.toString(16)
			.padStart(2, "0");
	return `#${to(r)}${to(g)}${to(b)}`;
}

// Génère un thème harmonieux à partir d'une couleur principale.
export function harmonize(primary: string): Partial<Theme> {
	const [h, s] = hexToHsl(primary);
	return {
		primary,
		text: hslToHex(h, Math.min(s, 0.25), 0.14),
		muted: hslToHex(h, Math.min(s, 0.18), 0.5),
		pageBackground: "#FFFFFF",
	};
}

export type NamedPalette = { name: string; primary: string; text: string; muted: string; page: string };

// Styles de palettes générées automatiquement.
const GEN_STYLES = [
	"Corporate",
	"Moderne",
	"Élégant",
	"Pastel",
	"Sombre",
	"Coloré",
	"Minimal",
	"Créatif",
	"Luxe",
] as const;
type GenStyle = (typeof GEN_STYLES)[number];

// Harmonies de teinte (décalage en degrés) relatives à la couleur principale.
const HARMONIES: [string, number][] = [
	["mono", 0],
	["analogue", 30],
	["analogue", -30],
	["complément", 180],
	["triade", 120],
	["triade", -120],
];

function stylePrimary(h: number, s: number, l: number, style: GenStyle): string {
	switch (style) {
		case "Pastel":
			return hslToHex(h, Math.min(0.55, s * 0.7), Math.max(0.6, l));
		case "Sombre":
			return hslToHex(h, Math.max(0.35, s), Math.min(0.42, l));
		case "Coloré":
			return hslToHex(h, Math.min(0.9, s * 1.3 + 0.15), 0.5);
		case "Minimal":
			return hslToHex(h, Math.min(0.2, s * 0.4), 0.28);
		case "Luxe":
			return hslToHex(h, Math.min(0.5, s), 0.4);
		case "Élégant":
			return hslToHex(h, Math.min(0.4, s * 0.8), 0.36);
		case "Créatif":
			return hslToHex(h, Math.min(0.85, s * 1.15), 0.52);
		default: // Corporate / Moderne
			return hslToHex(h, Math.min(0.7, s), style === "Moderne" ? 0.52 : 0.42);
	}
}

function stylePage(h: number, style: GenStyle): string {
	if (style === "Sombre") return "#F4F5F8";
	if (style === "Pastel") return hslToHex(h, 0.4, 0.97);
	if (style === "Luxe") return hslToHex(h, 0.12, 0.98);
	return "#FFFFFF";
}

// Génère un lot de palettes harmonieuses variées à partir d'une couleur principale.
// `batch` fait pivoter les combinaisons pour explorer jusqu'à ~100 variantes.
export function generatePalettes(primary: string, batch = 0, count = 12): NamedPalette[] {
	const [h0, s0] = hexToHsl(primary);
	const combos: NamedPalette[] = [];
	let i = batch * count;
	while (combos.length < count) {
		const [harmonyName, offset] = HARMONIES[i % HARMONIES.length];
		const style = GEN_STYLES[Math.floor(i / HARMONIES.length) % GEN_STYLES.length];
		const h = (h0 + offset + 360) % 360;
		const p = stylePrimary(h, s0 || 0.6, 0.45, style);
		combos.push({
			name: `${style} · ${harmonyName}`,
			primary: p,
			text: hslToHex(h, Math.min(s0, 0.22), style === "Minimal" ? 0.12 : 0.16),
			muted: hslToHex(h, Math.min(s0, 0.16), 0.52),
			page: stylePage(h, style),
		});
		i += 1;
	}
	return combos;
}

export const PRESET_PALETTES: NamedPalette[] = [
	{ name: "Corporate", primary: "#1F4E79", text: "#1A2733", muted: "#5A6B7B", page: "#FFFFFF" },
	{ name: "Minimal", primary: "#18181B", text: "#18181B", muted: "#71717A", page: "#FFFFFF" },
	{ name: "Bleu", primary: "#2563EB", text: "#111827", muted: "#6B7280", page: "#FFFFFF" },
	{ name: "Vert", primary: "#0F766E", text: "#14251F", muted: "#5C7168", page: "#FFFFFF" },
	{ name: "Bordeaux", primary: "#9A1F40", text: "#2A1119", muted: "#7A5560", page: "#FFFFFF" },
	{ name: "Violet", primary: "#6D28D9", text: "#1E1233", muted: "#6B5B87", page: "#FFFFFF" },
	{ name: "Orange", primary: "#D97706", text: "#2A1C0A", muted: "#7A6650", page: "#FFF9F3" },
	{ name: "Ardoise", primary: "#475569", text: "#1E293B", muted: "#64748B", page: "#F8FAFC" },
];
