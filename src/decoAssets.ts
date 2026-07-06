// Bibliothèque d'illustrations décoratives SVG (botanique / organique / abstrait).
// Chaque asset se recolore (une couleur) et se redimensionne librement dans un cadre.

export type DecoPart = { d?: string; stroke?: boolean; c?: [number, number, number] };
export type DecoAsset = {
	id: string;
	name: string;
	category: string;
	viewBox: string;
	parts: DecoPart[];
	strokeWidth?: number;
	ratio?: number; // largeur/hauteur pour l'insertion
	defaultColor?: string;
};

const F = (d: string): DecoPart => ({ d });
const S = (d: string): DecoPart => ({ d, stroke: true });
const C = (cx: number, cy: number, r: number): DecoPart => ({ c: [cx, cy, r] });

export const DECO_ASSETS: DecoAsset[] = [
	/* ===== Feuilles ===== */
	{
		id: "leaf",
		name: "Feuille",
		category: "Feuilles",
		viewBox: "0 0 100 100",
		parts: [F("M50 5C72 25 72 75 50 95C28 75 28 25 50 5Z"), S("M50 14L50 86")],
		strokeWidth: 2,
		defaultColor: "#5E8B6E",
	},
	{
		id: "leaf-line",
		name: "Feuille (trait)",
		category: "Feuilles",
		viewBox: "0 0 100 100",
		parts: [
			S("M50 6C72 26 72 74 50 94C28 74 28 26 50 6Z"),
			S("M50 16L50 84"),
			S("M50 34L64 26"),
			S("M50 50L66 42"),
			S("M50 34L36 26"),
			S("M50 50L34 42"),
		],
		strokeWidth: 2,
		defaultColor: "#5E8B6E",
	},
	{
		id: "eucalyptus",
		name: "Eucalyptus",
		category: "Feuilles",
		viewBox: "0 0 100 100",
		parts: [S("M50 96C50 66 50 34 52 8"), C(38, 74, 9), C(64, 62, 9), C(40, 50, 8), C(62, 40, 8), C(44, 28, 7), C(58, 20, 7)],
		strokeWidth: 2.5,
		defaultColor: "#6B9080",
	},
	{
		id: "fern",
		name: "Fougère",
		category: "Feuilles",
		viewBox: "0 0 100 100",
		parts: [
			S("M50 96C50 64 50 32 50 6"),
			S("M50 78L30 70"),
			S("M50 78L70 70"),
			S("M50 62L34 55"),
			S("M50 62L66 55"),
			S("M50 46L38 40"),
			S("M50 46L62 40"),
			S("M50 30L42 26"),
			S("M50 30L58 26"),
		],
		strokeWidth: 2,
		defaultColor: "#5E8B6E",
	},
	{
		id: "monstera",
		name: "Monstera",
		category: "Feuilles",
		viewBox: "0 0 100 100",
		parts: [
			F("M50 4C20 20 12 52 24 78C34 98 66 98 76 78C88 52 80 20 50 4Z"),
			{ d: "M50 20L50 82", stroke: true },
			{ d: "M50 40L30 46", stroke: true },
			{ d: "M50 40L70 46", stroke: true },
			{ d: "M50 60L34 66", stroke: true },
			{ d: "M50 60L66 66", stroke: true },
		],
		strokeWidth: 2,
		defaultColor: "#3E6B4F",
	},

	/* ===== Plantes ===== */
	{
		id: "sprig",
		name: "Brin",
		category: "Plantes",
		viewBox: "0 0 100 100",
		parts: [
			S("M50 96C50 60 50 30 50 8"),
			F("M50 66C38 60 30 66 34 78C46 78 52 74 50 66Z"),
			F("M50 46C62 40 70 46 66 58C54 58 48 54 50 46Z"),
			F("M50 26C40 22 34 28 37 38C47 38 52 34 50 26Z"),
		],
		strokeWidth: 2.4,
		defaultColor: "#6B9080",
	},
	{
		id: "flower",
		name: "Fleur",
		category: "Plantes",
		viewBox: "0 0 100 100",
		parts: [C(50, 26, 15), C(72, 42, 15), C(63, 68, 15), C(37, 68, 15), C(28, 42, 15), C(50, 50, 10)],
		defaultColor: "#CC7F87",
	},
	{
		id: "wheat",
		name: "Épi de blé",
		category: "Plantes",
		viewBox: "0 0 100 100",
		parts: [
			S("M50 96L50 34"),
			F("M50 30C42 24 42 14 50 8C58 14 58 24 50 30Z"),
			F("M50 44C40 40 38 30 44 24C54 28 56 38 50 44Z"),
			F("M50 44C60 40 62 30 56 24C46 28 44 38 50 44Z"),
			F("M50 58C40 54 38 44 44 38C54 42 56 52 50 58Z"),
			F("M50 58C60 54 62 44 56 38C46 42 44 52 50 58Z"),
		],
		strokeWidth: 2.4,
		defaultColor: "#C29A5B",
	},

	/* ===== Branches ===== */
	{
		id: "branch-corner",
		name: "Branche d'angle",
		category: "Branches",
		viewBox: "0 0 100 100",
		parts: [
			S("M6 6C34 10 60 24 84 52C92 62 94 78 94 94"),
			C(30, 14, 6),
			C(52, 24, 6),
			C(70, 38, 6),
			C(84, 60, 6),
			C(90, 82, 6),
		],
		strokeWidth: 2.4,
		defaultColor: "#6B9080",
	},
	{
		id: "laurel",
		name: "Laurier",
		category: "Branches",
		viewBox: "0 0 100 100",
		parts: [
			S("M30 96C18 70 18 40 34 12"),
			S("M70 96C82 70 82 40 66 12"),
			C(26, 76, 6),
			C(24, 58, 6),
			C(26, 40, 6),
			C(32, 24, 6),
			C(74, 76, 6),
			C(76, 58, 6),
			C(74, 40, 6),
			C(68, 24, 6),
		],
		strokeWidth: 2.2,
		defaultColor: "#C29A5B",
	},

	/* ===== Aquarelle / Splash ===== */
	{
		id: "splash",
		name: "Tache aquarelle",
		category: "Aquarelle",
		viewBox: "0 0 100 100",
		parts: [F("M52 8C70 6 88 16 90 36C92 52 82 60 84 74C86 90 68 96 50 92C30 88 8 82 8 60C8 40 18 34 26 24C34 14 40 10 52 8Z")],
		defaultColor: "#8FB8DE",
	},
	{
		id: "splash2",
		name: "Éclaboussure",
		category: "Aquarelle",
		viewBox: "0 0 100 100",
		parts: [
			F("M50 12C66 10 82 22 82 40C82 56 72 62 74 76C76 92 56 94 42 88C24 80 14 66 18 48C22 30 34 14 50 12Z"),
			C(86, 20, 5),
			C(14, 82, 4),
			C(90, 66, 3),
		],
		defaultColor: "#CC7F87",
	},
	{
		id: "brush",
		name: "Coup de pinceau",
		category: "Aquarelle",
		viewBox: "0 0 120 40",
		ratio: 3,
		parts: [F("M4 22C24 10 50 8 78 12C96 14 112 16 116 22C112 30 96 32 78 30C50 34 24 32 4 22Z")],
		defaultColor: "#8FB8DE",
	},
	{
		id: "ink-drop",
		name: "Goutte",
		category: "Aquarelle",
		viewBox: "0 0 100 100",
		parts: [F("M50 6C64 34 82 52 82 68C82 86 68 96 50 96C32 96 18 86 18 68C18 52 36 34 50 6Z")],
		defaultColor: "#8FB8DE",
	},

	/* ===== Abstrait ===== */
	{
		id: "wave-line",
		name: "Ligne ondulée",
		category: "Abstrait",
		viewBox: "0 0 120 30",
		ratio: 4,
		parts: [S("M4 15C20 2 34 28 50 15C66 2 80 28 96 15C104 8 112 12 116 15")],
		strokeWidth: 3,
		defaultColor: "#C29A5B",
	},
	{
		id: "squiggle",
		name: "Gribouillis",
		category: "Abstrait",
		viewBox: "0 0 120 40",
		ratio: 3,
		parts: [S("M6 30C18 8 30 8 42 20C54 32 66 32 78 20C90 8 102 8 114 24")],
		strokeWidth: 3,
		defaultColor: "#4F46E5",
	},
	{
		id: "arch-line",
		name: "Arc fin",
		category: "Abstrait",
		viewBox: "0 0 100 60",
		ratio: 1.7,
		parts: [S("M6 56C6 24 28 6 50 6C72 6 94 24 94 56")],
		strokeWidth: 3,
		defaultColor: "#C29A5B",
	},
	{
		id: "dots-cluster",
		name: "Nuage de points",
		category: "Abstrait",
		viewBox: "0 0 100 100",
		parts: [C(20, 24, 6), C(46, 16, 6), C(72, 26, 6), C(30, 48, 6), C(58, 44, 6), C(80, 54, 6), C(24, 74, 6), C(50, 70, 6), C(76, 80, 6)],
		defaultColor: "#4F46E5",
	},
	{
		id: "sparkle",
		name: "Étincelle",
		category: "Abstrait",
		viewBox: "0 0 100 100",
		parts: [F("M50 6C54 34 66 46 94 50C66 54 54 66 50 94C46 66 34 54 6 50C34 46 46 34 50 6Z")],
		defaultColor: "#C29A5B",
	},
	{
		id: "star",
		name: "Étoile",
		category: "Abstrait",
		viewBox: "0 0 100 100",
		parts: [F("M50 6L61 38L95 38L67 58L78 92L50 71L22 92L33 58L5 38L39 38Z")],
		defaultColor: "#C29A5B",
	},
	{
		id: "ring",
		name: "Anneau",
		category: "Abstrait",
		viewBox: "0 0 100 100",
		parts: [S("M50 8A42 42 0 1 1 49.9 8Z")],
		strokeWidth: 4,
		defaultColor: "#CC7F87",
	},
	{
		id: "half-ring",
		name: "Demi-anneau",
		category: "Abstrait",
		viewBox: "0 0 100 60",
		ratio: 1.7,
		parts: [S("M6 54A44 44 0 0 1 94 54")],
		strokeWidth: 4,
		defaultColor: "#4F46E5",
	},

	/* ===== Fleurs ===== */
	{
		id: "tulip",
		name: "Tulipe",
		category: "Fleurs",
		viewBox: "0 0 100 100",
		parts: [
			F("M50 24C42 8 30 12 32 28C36 20 42 22 44 30C42 14 50 10 50 10C50 10 58 14 56 30C58 22 64 20 68 28C70 12 58 8 50 24Z"),
			S("M50 30L50 92"),
			F("M50 60C40 56 34 62 38 72C48 70 52 66 50 60Z"),
		],
		strokeWidth: 2.4,
		defaultColor: "#CC7F87",
	},
	{
		id: "daisy",
		name: "Marguerite",
		category: "Fleurs",
		viewBox: "0 0 100 100",
		parts: [
			C(76, 50, 9),
			C(71, 35, 9),
			C(58, 25, 9),
			C(42, 25, 9),
			C(29, 35, 9),
			C(24, 50, 9),
			C(29, 65, 9),
			C(42, 75, 9),
			C(58, 75, 9),
			C(71, 65, 9),
			C(50, 50, 10),
		],
		defaultColor: "#E7B84B",
	},
	{
		id: "palm-leaf",
		name: "Feuille de palme",
		category: "Fleurs",
		viewBox: "0 0 100 100",
		parts: [
			F("M50 96C30 68 26 38 50 6C74 38 70 68 50 96Z"),
			S("M50 88L50 16"),
			S("M50 40L30 34"),
			S("M50 40L70 34"),
			S("M50 58L34 52"),
			S("M50 58L66 52"),
		],
		strokeWidth: 1.8,
		defaultColor: "#4E8060",
	},
	{
		id: "lavender",
		name: "Lavande",
		category: "Fleurs",
		viewBox: "0 0 100 100",
		parts: [S("M50 96L50 34"), C(50, 26, 6), C(44, 36, 5), C(56, 36, 5), C(46, 48, 5), C(54, 48, 5), C(48, 60, 4), C(52, 60, 4)],
		strokeWidth: 2.4,
		defaultColor: "#8B6FC0",
	},

	/* ===== Géométrique ===== */
	{
		id: "zigzag",
		name: "Zigzag",
		category: "Géométrique",
		viewBox: "0 0 120 40",
		ratio: 3,
		parts: [S("M6 30L26 10L46 30L66 10L86 30L114 10")],
		strokeWidth: 3,
		defaultColor: "#4F46E5",
	},
	{
		id: "chevrons",
		name: "Chevrons",
		category: "Géométrique",
		viewBox: "0 0 100 100",
		parts: [S("M20 26L50 46L80 26"), S("M20 48L50 68L80 48"), S("M20 70L50 90L80 70")],
		strokeWidth: 3,
		defaultColor: "#0E6E78",
	},
	{
		id: "concentric",
		name: "Cercles concentriques",
		category: "Géométrique",
		viewBox: "0 0 100 100",
		parts: [S("M50 8A42 42 0 1 1 49.9 8Z"), S("M50 22A28 28 0 1 1 49.9 22Z"), S("M50 36A14 14 0 1 1 49.9 36Z")],
		strokeWidth: 3,
		defaultColor: "#C29A5B",
	},
	{
		id: "hatch",
		name: "Hachures",
		category: "Géométrique",
		viewBox: "0 0 100 100",
		parts: [S("M12 40L40 12"), S("M12 60L60 12"), S("M12 80L80 12"), S("M28 88L88 28"), S("M52 88L88 52")],
		strokeWidth: 3,
		defaultColor: "#4F46E5",
	},
	{
		id: "triangles-row",
		name: "Triangles",
		category: "Géométrique",
		viewBox: "0 0 100 60",
		ratio: 1.7,
		parts: [F("M14 50L28 16L42 50Z"), F("M43 50L57 16L71 50Z"), F("M72 50L86 16L100 50Z")],
		defaultColor: "#F0654A",
	},
	{
		id: "diamonds",
		name: "Losanges",
		category: "Géométrique",
		viewBox: "0 0 100 60",
		ratio: 1.7,
		parts: [F("M30 8L48 30L30 52L12 30Z"), F("M70 8L88 30L70 52L52 30Z")],
		defaultColor: "#6D28D9",
	},

	/* ===== Icônes déco ===== */
	{
		id: "heart",
		name: "Cœur",
		category: "Icônes déco",
		viewBox: "0 0 100 100",
		parts: [F("M50 86C16 60 14 32 34 24C45 20 50 30 50 30C50 30 55 20 66 24C86 32 84 60 50 86Z")],
		defaultColor: "#CC7F87",
	},
	{
		id: "sun",
		name: "Soleil",
		category: "Icônes déco",
		viewBox: "0 0 100 100",
		parts: [
			C(50, 50, 16),
			S("M74 50L84 50"),
			S("M16 50L26 50"),
			S("M50 74L50 84"),
			S("M50 16L50 26"),
			S("M67 67L74 74"),
			S("M26 26L33 33"),
			S("M67 33L74 26"),
			S("M26 74L33 67"),
		],
		strokeWidth: 3,
		defaultColor: "#E7B84B",
	},
	{
		id: "moon",
		name: "Lune",
		category: "Icônes déco",
		viewBox: "0 0 100 100",
		parts: [F("M64 10A40 40 0 1 0 64 90A32 32 0 1 1 64 10Z")],
		defaultColor: "#C29A5B",
	},
	{
		id: "cloud",
		name: "Nuage",
		category: "Icônes déco",
		viewBox: "0 0 100 70",
		ratio: 1.5,
		parts: [C(32, 44, 18), C(54, 34, 22), C(76, 46, 16), F("M14 44H86V60H14Z")],
		defaultColor: "#8FB8DE",
	},
	{
		id: "lightning",
		name: "Éclair",
		category: "Icônes déco",
		viewBox: "0 0 100 100",
		parts: [F("M56 6L28 54L46 54L40 94L74 40L54 40Z")],
		defaultColor: "#E7B84B",
	},
	{
		id: "mountain",
		name: "Montagne",
		category: "Icônes déco",
		viewBox: "0 0 100 70",
		ratio: 1.5,
		parts: [F("M6 62L34 18L50 40L64 22L94 62Z")],
		defaultColor: "#5E8B6E",
	},
];

export const DECO_CATEGORIES = [...new Set(DECO_ASSETS.map((a) => a.category))];

export function getDecoAsset(id: string): DecoAsset | undefined {
	return DECO_ASSETS.find((a) => a.id === id);
}

export function searchDeco(query: string, category: string | null): DecoAsset[] {
	const q = query.trim().toLowerCase();
	return DECO_ASSETS.filter(
		(a) =>
			(!category || a.category === category) &&
			(!q || a.name.toLowerCase().includes(q) || a.category.toLowerCase().includes(q)),
	);
}
