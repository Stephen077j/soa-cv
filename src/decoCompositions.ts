// Compositions décoratives pré-arrangées : plusieurs illustrations positionnées,
// insérées en un clic comme un GROUPE (déplaçable/redimensionnable ensemble).
// Coordonnées en pixels page A4 (794 × 1123).

export type CompItem = {
	asset: string;
	x: number;
	y: number;
	w: number;
	h: number;
	rotate?: number;
	color?: string;
};

export type DecoComposition = {
	id: string;
	name: string;
	icon: string;
	group: string;
	items: CompItem[];
};

const GREEN = "#6B9080";
const SAGE = "#5E8B6E";
const GOLD = "#C29A5B";
const ROSE = "#CC7F87";
const BLUE = "#8FB8DE";
const INDIGO = "#4F46E5";
const TEAL = "#0E6E78";
const CORAL = "#F0654A";

export const DECO_COMPOSITIONS: DecoComposition[] = [
	{
		id: "corner-botanic",
		name: "Coin botanique (haut gauche)",
		icon: "🌿",
		group: "Nature",
		items: [
			{ asset: "branch-corner", x: 24, y: 24, w: 170, h: 170, color: GREEN },
			{ asset: "leaf", x: 150, y: 40, w: 46, h: 66, rotate: 35, color: SAGE },
			{ asset: "leaf", x: 46, y: 150, w: 40, h: 58, rotate: -20, color: SAGE },
		],
	},
	{
		id: "corner-eucalyptus",
		name: "Coin eucalyptus (bas droit)",
		icon: "🍃",
		group: "Nature",
		items: [
			{ asset: "eucalyptus", x: 620, y: 900, w: 130, h: 190, rotate: 200, color: GREEN },
			{ asset: "sprig", x: 690, y: 960, w: 90, h: 130, rotate: 150, color: SAGE },
		],
	},
	{
		id: "laurel-header",
		name: "Laurier d'en-tête",
		icon: "🏆",
		group: "Nature",
		items: [
			{ asset: "laurel", x: 300, y: 40, w: 200, h: 120, color: GOLD },
		],
	},
	{
		id: "garland-top",
		name: "Guirlande de feuilles",
		icon: "🌾",
		group: "Nature",
		items: [
			{ asset: "leaf", x: 250, y: 24, w: 40, h: 56, rotate: -30, color: SAGE },
			{ asset: "leaf", x: 320, y: 18, w: 44, h: 60, rotate: 10, color: GREEN },
			{ asset: "eucalyptus", x: 390, y: 20, w: 60, h: 90, color: SAGE },
			{ asset: "leaf", x: 470, y: 18, w: 44, h: 60, rotate: -10, color: GREEN },
			{ asset: "leaf", x: 540, y: 24, w: 40, h: 56, rotate: 30, color: SAGE },
		],
	},
	{
		id: "splash-corner",
		name: "Bouquet aquarelle",
		icon: "💧",
		group: "Créatif",
		items: [
			{ asset: "splash", x: 40, y: 40, w: 160, h: 160, color: BLUE },
			{ asset: "sparkle", x: 170, y: 50, w: 40, h: 40, color: GOLD },
			{ asset: "splash2", x: 90, y: 150, w: 80, h: 80, color: ROSE },
		],
	},
	{
		id: "stars-scatter",
		name: "Étoiles éparses",
		icon: "✨",
		group: "Créatif",
		items: [
			{ asset: "sparkle", x: 300, y: 30, w: 44, h: 44, color: GOLD },
			{ asset: "star", x: 420, y: 20, w: 30, h: 30, color: GOLD },
			{ asset: "sparkle", x: 520, y: 44, w: 32, h: 32, color: GOLD },
			{ asset: "star", x: 360, y: 70, w: 22, h: 22, color: GOLD },
		],
	},
	{
		id: "flower-corner",
		name: "Coin fleuri",
		icon: "🌸",
		group: "Nature",
		items: [
			{ asset: "flower", x: 40, y: 920, w: 110, h: 110, color: ROSE },
			{ asset: "daisy", x: 130, y: 970, w: 70, h: 70, color: "#E7B84B" },
			{ asset: "leaf", x: 30, y: 1000, w: 40, h: 56, rotate: -40, color: SAGE },
		],
	},
	{
		id: "divider-leaf",
		name: "Séparateur feuillu",
		icon: "➰",
		group: "Nature",
		items: [
			{ asset: "wave-line", x: 200, y: 300, w: 160, h: 40, color: GOLD },
			{ asset: "leaf", x: 372, y: 292, w: 34, h: 48, color: SAGE },
			{ asset: "wave-line", x: 420, y: 300, w: 160, h: 40, color: GOLD },
		],
	},

	/* ===== Tech / Géométrique ===== */
	{
		id: "geo-corner-tech",
		name: "Coin tech",
		icon: "⬡",
		group: "Tech / Géométrique",
		items: [
			{ asset: "concentric", x: 620, y: 30, w: 130, h: 130, color: INDIGO },
			{ asset: "dots-cluster", x: 590, y: 130, w: 90, h: 90, color: INDIGO },
			{ asset: "zigzag", x: 40, y: 1050, w: 180, h: 40, color: INDIGO },
		],
	},
	{
		id: "geo-angles",
		name: "Angles géométriques",
		icon: "◈",
		group: "Tech / Géométrique",
		items: [
			{ asset: "triangles-row", x: 40, y: 40, w: 150, h: 60, color: TEAL },
			{ asset: "diamonds", x: 600, y: 1010, w: 150, h: 60, color: TEAL },
		],
	},
	{
		id: "geo-hatch-accent",
		name: "Accent hachures",
		icon: "▨",
		group: "Tech / Géométrique",
		items: [
			{ asset: "hatch", x: 640, y: 30, w: 120, h: 120, color: CORAL },
			{ asset: "hatch", x: 30, y: 970, w: 120, h: 120, color: CORAL, rotate: 180 },
		],
	},

	/* ===== Créatif ===== */
	{
		id: "creative-splash-brush",
		name: "Splash & pinceau",
		icon: "🎨",
		group: "Créatif",
		items: [
			{ asset: "splash", x: 560, y: 30, w: 180, h: 180, color: CORAL },
			{ asset: "brush", x: 40, y: 1030, w: 260, h: 60, color: INDIGO },
			{ asset: "sparkle", x: 700, y: 180, w: 40, h: 40, color: GOLD },
		],
	},
	{
		id: "creative-confetti",
		name: "Confettis colorés",
		icon: "🎉",
		group: "Créatif",
		items: [
			{ asset: "star", x: 280, y: 24, w: 26, h: 26, color: CORAL },
			{ asset: "sparkle", x: 360, y: 40, w: 34, h: 34, color: INDIGO },
			{ asset: "diamonds", x: 440, y: 26, w: 60, h: 34, color: TEAL },
			{ asset: "star", x: 540, y: 40, w: 24, h: 24, color: GOLD },
			{ asset: "sparkle", x: 600, y: 22, w: 30, h: 30, color: ROSE },
		],
	},

	/* ===== Icônes ===== */
	{
		id: "icon-night-sky",
		name: "Ciel étoilé",
		icon: "🌙",
		group: "Icônes",
		items: [
			{ asset: "moon", x: 650, y: 30, w: 90, h: 90, color: GOLD },
			{ asset: "star", x: 600, y: 60, w: 22, h: 22, color: GOLD },
			{ asset: "sparkle", x: 580, y: 120, w: 26, h: 26, color: GOLD },
			{ asset: "star", x: 700, y: 130, w: 18, h: 18, color: GOLD },
		],
	},
	{
		id: "icon-weather",
		name: "Météo douce",
		icon: "☀",
		group: "Icônes",
		items: [
			{ asset: "sun", x: 40, y: 30, w: 100, h: 100, color: "#E7B84B" },
			{ asset: "cloud", x: 120, y: 90, w: 130, h: 86, color: BLUE },
		],
	},
];

export const DECO_COMP_GROUPS = [...new Set(DECO_COMPOSITIONS.map((c) => c.group))];

export function getComposition(id: string): DecoComposition | undefined {
	return DECO_COMPOSITIONS.find((c) => c.id === id);
}
