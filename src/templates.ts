import { SAMPLE_AVATAR } from "./avatar";
import type {
	Block,
	CV,
	Decor,
	Frame,
	PhotoShape,
	Section,
	SectionType,
	Theme,
	UserTemplate,
} from "./types";
import { MARGIN as M, PAGE_SIZES, uid } from "./types";

const PW = PAGE_SIZES.a4.w;
const PH = PAGE_SIZES.a4.h;
const CW = PW - M * 2; // 698

const b = (kind: Block["kind"], value?: string | string[], extra?: Partial<Block>): Block => ({
	id: uid(),
	kind,
	...(Array.isArray(value) ? { items: value } : { text: value }),
	...extra,
});

const sec = (type: SectionType, title: string, blocks: Block[]): Section => ({
	id: uid(),
	type,
	title,
	blocks,
});

export type Seed = { headline: string; skills: string[]; profile: string };

const DEFAULT_SEED: Seed = {
	headline: "Titre du poste — ex. Développeur Full-Stack",
	skills: ["TypeScript", "React", "Node.js", "SQL", "Git", "Figma"],
	profile:
		"Professionnel motivé avec plusieurs années d'expérience. Décrivez ici en 2–3 phrases votre parcours, vos forces et ce que vous recherchez.",
};

export function defaultSectionOfType(type: SectionType, seed: Seed = DEFAULT_SEED): Section {
	switch (type) {
		case "personal":
			return sec("personal", "Identité", [b("title", "Votre Nom"), b("text", seed.headline)]);
		case "profile":
			return sec("profile", "Profil", [b("text", seed.profile)]);
		case "contact":
			return sec("contact", "Contact", [
				b("icon", "email@exemple.com", { icon: "Mail", iconLib: "lucide" }),
				b("icon", "+261 34 00 000 00", { icon: "Phone", iconLib: "lucide" }),
				b("icon", "Antananarivo, Madagascar", { icon: "MapPin", iconLib: "lucide" }),
				b("icon", "Nationalité malagasy", { icon: "Flag", iconLib: "lucide" }),
				b("icon", "Permis B", { icon: "Car", iconLib: "lucide" }),
				b("icon", "linkedin.com/in/votre-nom", { icon: "linkedin", iconLib: "brand" }),
			]);
		case "experience":
			return sec("experience", "Expérience", [
				b("title", "Poste actuel — Entreprise"),
				b("text", "Jan 2023 – Aujourd'hui · Ville"),
				b("list", [
					"Réalisation clé avec un impact mesurable",
					"Responsabilité principale du poste",
					"Technologie ou méthode mise en œuvre",
				]),
				b("divider"),
				b("title", "Poste précédent — Entreprise"),
				b("text", "2020 – 2022 · Ville"),
				b("list", ["Réalisation clé de ce poste", "Projet marquant livré"]),
			]);
		case "education":
			return sec("education", "Formation", [
				b("title", "Diplôme — École / Université"),
				b("text", "2016 – 2019 · Mention"),
			]);
		case "skills":
			return sec("skills", "Compétences", [b("tags", seed.skills)]);
		case "languages":
			return sec("languages", "Langues", [
				b("bar", "Français", { value: 100 }),
				b("bar", "Anglais", { value: 70 }),
				b("bar", "Malagasy", { value: 100 }),
			]);
		case "certifications":
			return sec("certifications", "Certifications", [
				b("title", "Nom de la certification"),
				b("text", "Organisme · 2024"),
			]);
		case "projects":
			return sec("projects", "Projets", [
				b("title", "Nom du projet"),
				b("text", "Description courte du projet, son objectif et son impact."),
				b("list", ["Point fort ou résultat obtenu"]),
			]);
		case "publications":
			return sec("publications", "Publications", [
				b("title", "Titre de la publication"),
				b("text", "Revue / Éditeur · 2024"),
			]);
		case "awards":
			return sec("awards", "Récompenses", [
				b("icon", "Prix ou distinction · 2024", { icon: "Award", iconLib: "lucide" }),
			]);
		case "volunteer":
			return sec("volunteer", "Bénévolat", [
				b("title", "Rôle — Association"),
				b("text", "2022 – Aujourd'hui"),
			]);
		case "interests":
			return sec("interests", "Centres d'intérêt", [
				b("tags", ["Lecture", "Voyage", "Sport", "Musique"]),
			]);
		case "references":
			return sec("references", "Références", [
				b("title", "Nom Prénom — Poste"),
				b("text", "Entreprise · email@exemple.com"),
			]);
		case "social":
			return sec("social", "Réseaux", [
				b("icon", "github.com/votre-nom", { icon: "github", iconLib: "brand" }),
				b("icon", "behance.net/votre-nom", { icon: "behance", iconLib: "brand" }),
				b("icon", "@votre-compte", { icon: "instagram", iconLib: "brand" }),
				b("icon", "votre-portfolio.com", { icon: "Globe", iconLib: "lucide" }),
			]);
		case "portfolio":
			return sec("portfolio", "Portfolio", [
				b("qrcode", "https://votre-portfolio.com"),
				b("text", "Scannez pour voir mon portfolio"),
			]);
		case "custom":
			return sec("custom", "Titre de section", [b("text", "Votre texte libre ici.")]);
		case "element":
			return sec("element", "Élément", [b("shape", undefined, { shape: "rect" })]);
	}
}

export function photoSection(shape: PhotoShape = "circle"): Section {
	return {
		id: uid(),
		type: "element",
		title: "Photo",
		blocks: [{ id: uid(), kind: "photo", src: SAMPLE_AVATAR, shape, zoom: 1, offsetX: 0, offsetY: 0 }],
	};
}

export function defaultSections(seed: Seed = DEFAULT_SEED, shape: PhotoShape = "circle"): Section[] {
	return [
		photoSection(shape),
		defaultSectionOfType("personal", seed),
		defaultSectionOfType("profile", seed),
		defaultSectionOfType("contact", seed),
		defaultSectionOfType("experience", seed),
		defaultSectionOfType("education", seed),
		defaultSectionOfType("skills", seed),
		defaultSectionOfType("languages", seed),
	];
}

/* ===== Moteurs de layout ===== */

export type LayoutKey =
	| "colonne"
	| "banner"
	| "accent"
	| "creative"
	| "sidebar"
	| "elegant"
	| "duo"
	| "header"
	| "corner"
	| "wavehead"
	| "organic"
	| "arch"
	| "dotside";
type LayoutResult = { frames: Frame[]; decor: Decor[] };

const PHOTO_SHAPE_BY_LAYOUT: Record<LayoutKey, PhotoShape> = {
	colonne: "rounded",
	banner: "circle",
	accent: "rounded",
	creative: "blob",
	sidebar: "circle",
	elegant: "circle",
	duo: "circle",
	header: "circle",
	corner: "circle",
	wavehead: "circle",
	organic: "circle",
	arch: "circle",
	dotside: "circle",
};

export function photoShapeFor(layoutKey: LayoutKey): PhotoShape {
	return PHOTO_SHAPE_BY_LAYOUT[layoutKey] ?? "circle";
}

// Place le cadre photo (première section contenant un bloc photo).
function framePhoto(sections: Section[], x: number, y: number, size: number): Frame[] {
	const s = sections.find((s) => s.blocks.some((b) => b.kind === "photo"));
	return s ? [{ id: uid(), ref: s.id, x, y, w: size, h: size, page: 0, style: { hideTitle: true } }] : [];
}

function frameFor(
	sections: Section[],
	type: SectionType,
	x: number,
	y: number,
	w: number,
	h: number,
	style?: Frame["style"],
): Frame[] {
	const s = sections.find((s) => s.type === type);
	return s ? [{ id: uid(), ref: s.id, x, y, w, h, page: 0, style }] : [];
}

const ENGINES: Record<LayoutKey, (s: Section[], primary: string) => LayoutResult> = {
	colonne: (s) => ({
		decor: [],
		frames: [
			...framePhoto(s, M, M, 96),
			...frameFor(s, "personal", M + 116, M + 4, CW - 116, 92, { hideTitle: true }),
			...frameFor(s, "contact", M, 168, CW, 108, { hideTitle: true, fontSize: 12 }),
			...frameFor(s, "profile", M, 288, CW, 78, { align: "justify" }),
			...frameFor(s, "experience", M, 382, CW, 320),
			...frameFor(s, "education", M, 716, CW, 100),
			...frameFor(s, "skills", M, 830, CW, 84),
			...frameFor(s, "languages", M, 928, CW, 130),
		],
	}),
	banner: (s, primary) => ({
		decor: [{ x: 0, y: 0, w: PW, h: 158, color: primary, page: 0 }],
		frames: [
			...framePhoto(s, M, 34, 92),
			...frameFor(s, "personal", M + 112, 46, CW - 112, 92, { hideTitle: true, color: "#FFFFFF" }),
			...frameFor(s, "profile", M, 190, 420, 100, { align: "justify" }),
			...frameFor(s, "experience", M, 306, 420, 380),
			...frameFor(s, "education", M, 702, 420, 120),
			...frameFor(s, "contact", 496, 190, 250, 168, { fontSize: 12 }),
			...frameFor(s, "skills", 496, 372, 250, 130),
			...frameFor(s, "languages", 496, 518, 250, 150),
		],
	}),
	accent: (s, primary) => ({
		decor: [{ x: 0, y: 0, w: 6, h: PH, color: primary, page: 0 }],
		frames: [
			...framePhoto(s, PW - M - 96, M, 96),
			...frameFor(s, "personal", M, M + 6, CW - 130, 90, { hideTitle: true }),
			...frameFor(s, "skills", M, 168, CW, 80),
			...frameFor(s, "experience", M, 266, 420, 400),
			...frameFor(s, "profile", M, 680, 420, 110, { align: "justify" }),
			...frameFor(s, "contact", 496, 266, 250, 168, { fontSize: 12 }),
			...frameFor(s, "education", 496, 448, 250, 120),
			...frameFor(s, "languages", 496, 584, 250, 140),
		],
	}),
	creative: (s, primary) => ({
		decor: [
			{ x: 0, y: 0, w: PW, h: 224, color: mixSoft(primary), page: 0 },
			{ x: 0, y: 218, w: PW, h: 6, color: primary, page: 0 },
		],
		frames: [
			...framePhoto(s, M, 44, 140),
			...frameFor(s, "personal", M + 160, 66, 300, 120, { hideTitle: true }),
			...frameFor(s, "contact", 520, 46, 226, 150, { fontSize: 11 }),
			...frameFor(s, "profile", M, 262, 430, 96, { align: "justify" }),
			...frameFor(s, "experience", M, 374, 430, 360),
			...frameFor(s, "skills", 510, 262, 236, 130),
			...frameFor(s, "languages", 510, 408, 236, 150),
			...frameFor(s, "education", 510, 574, 236, 120),
		],
	}),
	sidebar: (s, primary) => ({
		decor: [{ x: 0, y: 0, w: 270, h: PH, color: primary, page: 0 }],
		frames: [
			...framePhoto(s, 75, 44, 120),
			...frameFor(s, "personal", 318, 58, 428, 112, { hideTitle: true }),
			...frameFor(s, "contact", 28, 190, 214, 190, { color: "#FFFFFF", fontSize: 12 }),
			...frameFor(s, "skills", 28, 402, 214, 140, { color: "#FFFFFF" }),
			...frameFor(s, "languages", 28, 558, 214, 160, { color: "#FFFFFF" }),
			...frameFor(s, "education", 28, 734, 214, 140, { color: "#FFFFFF" }),
			...frameFor(s, "profile", 318, 190, 428, 96, { align: "justify" }),
			...frameFor(s, "experience", 318, 302, 428, 420),
		],
	}),
	// Éditorial luxe : nom en gros serif, filet fin, photo ronde en haut à droite,
	// colonne étroite gauche (contact/compétences/langues) + colonne large droite.
	elegant: (s, primary) => ({
		decor: [
			{ x: M, y: 140, w: PW - M * 2, h: 2, color: primary, page: 0 },
			{ x: M, y: 148, w: 90, h: 4, color: primary, page: 0 },
		],
		frames: [
			...framePhoto(s, PW - M - 88, 34, 88),
			...frameFor(s, "personal", M, 48, CW - 120, 84, { hideTitle: true }),
			...frameFor(s, "contact", M, 172, 208, 150, { fontSize: 12 }),
			...frameFor(s, "skills", M, 330, 208, 150),
			...frameFor(s, "languages", M, 492, 208, 140),
			...frameFor(s, "education", M, 644, 208, 160),
			...frameFor(s, "profile", 288, 172, PW - 288 - M, 92, { align: "justify" }),
			...frameFor(s, "experience", 288, 280, PW - 288 - M, 500),
		],
	}),
	// En-tête coloré pleine largeur avec photo qui déborde + nom en blanc,
	// puis deux colonnes (style Canva « bannière photo »).
	header: (s, primary) => ({
		decor: [{ x: 0, y: 0, w: PW, h: 208, color: primary, page: 0 }],
		frames: [
			...framePhoto(s, M, 116, 150),
			...frameFor(s, "personal", M + 170, 64, PW - (M + 170) - M, 110, {
				hideTitle: true,
				color: "#FFFFFF",
			}),
			...frameFor(s, "contact", M, 292, 214, 168, { fontSize: 12 }),
			...frameFor(s, "skills", M, 470, 214, 150),
			...frameFor(s, "languages", M, 630, 214, 140),
			...frameFor(s, "profile", 288, 292, PW - 288 - M, 92, { align: "justify" }),
			...frameFor(s, "experience", 288, 396, PW - 288 - M, 360),
			...frameFor(s, "education", 288, 768, PW - 288 - M, 120),
		],
	}),
	// Blocs d'angle géométriques (accent moderne) + une colonne aérée.
	corner: (s, primary) => ({
		decor: [
			{ x: 0, y: 0, w: 220, h: 12, color: primary, page: 0 },
			{ x: 0, y: 0, w: 12, h: 160, color: primary, page: 0 },
			{ x: PW - 200, y: PH - 12, w: 200, h: 12, color: primary, page: 0 },
			{ x: PW - 12, y: PH - 160, w: 12, h: 160, color: primary, page: 0 },
		],
		frames: [
			...framePhoto(s, PW - M - 96, M + 6, 96),
			...frameFor(s, "personal", M + 8, M + 10, CW - 130, 92, { hideTitle: true }),
			...frameFor(s, "profile", M + 8, 168, CW - 16, 84, { align: "justify" }),
			...frameFor(s, "experience", M + 8, 268, 420, 460),
			...frameFor(s, "contact", 500, 268, 236, 168, { fontSize: 12 }),
			...frameFor(s, "skills", 500, 452, 236, 130),
			...frameFor(s, "languages", 500, 598, 236, 130),
			...frameFor(s, "education", M + 8, 742, 420, 120),
		],
	}),
	// En-tête coloré terminé par une VAGUE (transition courbe vers le blanc).
	wavehead: (s, primary) => ({
		decor: [
			{ x: 0, y: 0, w: PW, h: 150, color: primary, page: 0 },
			{ x: 0, y: 118, w: PW, h: 74, color: primary, shape: "wave", page: 0 },
		],
		frames: [
			...framePhoto(s, M, 38, 96),
			...frameFor(s, "personal", M + 116, 50, CW - 116, 90, { hideTitle: true, color: "#FFFFFF" }),
			...frameFor(s, "profile", M, 256, 420, 96, { align: "justify" }),
			...frameFor(s, "experience", M, 366, 420, 380),
			...frameFor(s, "contact", 496, 256, 250, 168, { fontSize: 12 }),
			...frameFor(s, "skills", 496, 438, 250, 130),
			...frameFor(s, "languages", 496, 584, 250, 150),
			...frameFor(s, "education", M, 758, 420, 120),
		],
	}),
	// Formes organiques (blobs pastel en coins) — très « créatif Canva ».
	organic: (s, primary) => ({
		decor: [
			{ x: PW - 250, y: -100, w: 340, h: 340, color: mixSoft(primary), shape: "blob", page: 0 },
			{ x: -120, y: PH - 250, w: 300, h: 300, color: mixSoft(primary), shape: "blob2", page: 0 },
			{ x: PW - 148, y: -24, w: 130, h: 130, color: primary, shape: "blob", opacity: 0.92, page: 0 },
		],
		frames: [
			...framePhoto(s, M, M, 120),
			...frameFor(s, "personal", M, 178, 420, 96, { hideTitle: true }),
			...frameFor(s, "contact", M, 286, 250, 158, { fontSize: 12 }),
			...frameFor(s, "profile", 300, 178, PW - 300 - M, 96, { align: "justify" }),
			...frameFor(s, "experience", 300, 290, PW - 300 - M, 400),
			...frameFor(s, "skills", M, 456, 250, 130),
			...frameFor(s, "languages", M, 600, 250, 140),
			...frameFor(s, "education", 300, 706, PW - 300 - M, 110),
		],
	}),
	// Arche centrée (dôme derrière la photo) — élégant et symétrique.
	arch: (s, primary) => ({
		decor: [{ x: PW / 2 - 160, y: 28, w: 320, h: 210, color: primary, shape: "arc", page: 0 }],
		frames: [
			...framePhoto(s, PW / 2 - 66, 56, 132),
			...frameFor(s, "personal", M, 216, CW, 78, { hideTitle: true, align: "center" }),
			...frameFor(s, "profile", 150, 300, PW - 300, 78, { align: "center" }),
			...frameFor(s, "contact", M, 400, 214, 158, { fontSize: 12 }),
			...frameFor(s, "skills", 290, 400, 214, 158),
			...frameFor(s, "languages", 540, 400, 206, 158),
			...frameFor(s, "experience", M, 576, CW, 300),
			...frameFor(s, "education", M, 888, CW, 110),
		],
	}),
	// Sidebar colorée + motif de points en accent.
	dotside: (s, primary) => ({
		decor: [
			{ x: 0, y: 0, w: 262, h: PH, color: primary, page: 0 },
			{ x: 300, y: 40, w: 150, h: 90, color: primary, shape: "dots", opacity: 0.35, page: 0 },
		],
		frames: [
			...framePhoto(s, 71, 44, 120),
			...frameFor(s, "personal", 300, 62, PW - 300 - M, 108, { hideTitle: true }),
			...frameFor(s, "contact", 24, 190, 214, 190, { color: "#FFFFFF", fontSize: 12 }),
			...frameFor(s, "skills", 24, 402, 214, 140, { color: "#FFFFFF" }),
			...frameFor(s, "languages", 24, 558, 214, 160, { color: "#FFFFFF" }),
			...frameFor(s, "education", 24, 734, 214, 140, { color: "#FFFFFF" }),
			...frameFor(s, "profile", 300, 196, PW - 300 - M, 96, { align: "justify" }),
			...frameFor(s, "experience", 300, 310, PW - 300 - M, 420),
		],
	}),
	// Bicolore : bandeau coloré à droite avec photo + contact/compétences en blanc,
	// contenu principal à gauche sur fond clair.
	duo: (s, primary) => {
		const barX = PW - 262;
		return {
			decor: [{ x: barX, y: 0, w: 262, h: PH, color: primary, page: 0 }],
			frames: [
				...framePhoto(s, barX + 71, 44, 120),
				...frameFor(s, "personal", M, 58, barX - M - 24, 112, { hideTitle: true }),
				...frameFor(s, "profile", M, 200, barX - M - 24, 96, { align: "justify" }),
				...frameFor(s, "experience", M, 312, barX - M - 24, 420),
				...frameFor(s, "contact", barX + 24, 190, 214, 190, { color: "#FFFFFF", fontSize: 12 }),
				...frameFor(s, "skills", barX + 24, 402, 214, 140, { color: "#FFFFFF" }),
				...frameFor(s, "languages", barX + 24, 558, 214, 160, { color: "#FFFFFF" }),
				...frameFor(s, "education", barX + 24, 734, 214, 140, { color: "#FFFFFF" }),
			],
		};
	},
};

// Teinte pastel dérivée de la couleur d'accent (pour les fonds décoratifs).
function mixSoft(hex: string): string {
	const n = Number.parseInt(hex.replace("#", ""), 16);
	const r = (n >> 16) & 255;
	const g = (n >> 8) & 255;
	const bl = n & 255;
	const soft = (c: number) => Math.round(c + (255 - c) * 0.88);
	return `#${((soft(r) << 16) | (soft(g) << 8) | soft(bl)).toString(16).padStart(6, "0")}`;
}

/* ===== Thèmes et templates ===== */

const INTER = "'Inter', sans-serif";
const ROBOTO = "'Roboto', sans-serif";
const POPPINS = "'Poppins', sans-serif";
const MONTSERRAT = "'Montserrat', sans-serif";
const PLAYFAIR = "'Playfair Display', serif";
const MERRIWEATHER = "'Merriweather', serif";
const MONO = "'JetBrains Mono', monospace";
const GEORGIA = "Georgia, 'Times New Roman', serif";
// Polices « luxe » (chargées dynamiquement à l'ouverture du CV).
const CORMORANT = "'Cormorant Garamond', serif";
const GARAMOND = "'EB Garamond', serif";
const LORA = "'Lora', serif";
const BASKERVILLE = "'Libre Baskerville', serif";
const RALEWAY_F = "'Raleway', sans-serif";
const LATO_F = "'Lato', sans-serif";

// Thème premium : autorise fond crème/ivoire et texte/gris sur-mesure.
function makeLuxeTheme(
	primary: string,
	fontHeading: string,
	fontBody: string,
	opts?: { page?: string; text?: string; muted?: string },
): Theme {
	return {
		fontHeading,
		fontBody,
		primary,
		text: opts?.text ?? "#1b1e26",
		muted: opts?.muted ?? "#6b7280",
		pageBackground: opts?.page ?? "#FFFFFF",
		baseSize: 13,
		lineHeight: 1.5,
	};
}

function makeTheme(primary: string, fontHeading: string, fontBody: string): Theme {
	return {
		fontHeading,
		fontBody,
		primary,
		text: "#1c2028",
		muted: "#68707e",
		pageBackground: "#FFFFFF",
		baseSize: 13,
		lineHeight: 1.5,
	};
}

export type Template = {
	id: string;
	name: string;
	category: string;
	description: string;
	theme: Theme;
	layoutKey: LayoutKey;
	seed: Seed;
};

type Profession = {
	key: string;
	name: string;
	color: string;
	fontHeading: string;
	fontBody: string;
	seed: Seed;
};

const P = (
	key: string,
	name: string,
	color: string,
	fontHeading: string,
	fontBody: string,
	headline: string,
	skills: string[],
	profile: string,
): Profession => ({ key, name, color, fontHeading, fontBody, seed: { headline, skills, profile } });

const PROFESSIONS: Profession[] = [
	P("developpeur", "Développeur", "#16A34A", MONO, INTER, "Développeur Full-Stack",
		["TypeScript", "React", "Node.js", "PostgreSQL", "Docker", "Git"],
		"Développeur passionné par la qualité logicielle et les architectures modernes. J'aime livrer des produits fiables et performants."),
	P("designer", "Designer", "#E11D62", POPPINS, INTER, "UI/UX Designer",
		["Figma", "Design System", "Prototypage", "UX Research", "Illustration", "Motion"],
		"Designer créatif orienté produit : je transforme des besoins utilisateurs en interfaces élégantes et efficaces."),
	P("marketing", "Marketing", "#D97706", MONTSERRAT, INTER, "Responsable Marketing Digital",
		["SEO/SEA", "Google Analytics", "Content Marketing", "Social Media", "CRM", "Emailing"],
		"Spécialiste marketing digital, orienté données et ROI. J'élabore des stratégies d'acquisition et de fidélisation mesurables."),
	P("commercial", "Commercial", "#2563EB", INTER, INTER, "Responsable Commercial",
		["Négociation", "Prospection", "CRM Salesforce", "Closing", "Gestion de portefeuille", "B2B"],
		"Commercial expérimenté avec un solide historique de dépassement d'objectifs et de fidélisation clients."),
	P("comptabilite", "Comptabilité", "#0F766E", ROBOTO, ROBOTO, "Comptable",
		["Comptabilité générale", "Fiscalité", "Paie", "Sage", "Excel avancé", "Clôtures"],
		"Comptable rigoureux, habitué aux clôtures mensuelles et annuelles, à la fiscalité et au reporting financier."),
	P("finance", "Finance", "#1F4E79", GEORGIA, ROBOTO, "Analyste Financier",
		["Modélisation financière", "Valorisation", "Excel/VBA", "Power BI", "Reporting", "Budgets"],
		"Analyste financier orienté performance : analyses, prévisions et recommandations pour la prise de décision."),
	P("rh", "Ressources Humaines", "#7C3AED", POPPINS, INTER, "Chargé de Ressources Humaines",
		["Recrutement", "Formation", "Droit social", "SIRH", "Paie", "Marque employeur"],
		"Professionnel RH polyvalent : recrutement, développement des talents et qualité de vie au travail."),
	P("juridique", "Juridique", "#334155", GEORGIA, GEORGIA, "Juriste d'Entreprise",
		["Droit des affaires", "Contrats", "Contentieux", "RGPD", "Veille juridique", "Négociation"],
		"Juriste d'entreprise rigoureux, expert en droit des contrats et en conformité réglementaire."),
	P("sante", "Santé", "#0891B2", LATO(), INTER, "Infirmier Diplômé d'État",
		["Soins généraux", "Urgences", "Éducation thérapeutique", "Dossier patient", "Hygiène", "Travail d'équipe"],
		"Professionnel de santé attentif et réactif, engagé pour la qualité des soins et l'accompagnement des patients."),
	P("enseignant", "Enseignant", "#B45309", MERRIWEATHER, INTER, "Enseignant / Formateur",
		["Pédagogie", "Conception de cours", "Évaluation", "Outils numériques", "Gestion de classe", "Tutorat"],
		"Enseignant passionné par la transmission, l'innovation pédagogique et la réussite de chaque apprenant."),
	P("etudiant", "Étudiant", "#8B5CF6", NUNITO(), INTER, "Étudiant en Master — Recherche d'alternance",
		["Bureautique", "Travail d'équipe", "Anglais courant", "Gestion de projet", "Curiosité", "Adaptabilité"],
		"Étudiant motivé, à la recherche d'une alternance pour mettre en pratique mes connaissances et développer mes compétences."),
	P("ingenieur", "Ingénieur", "#475569", RALEWAY(), INTER, "Ingénieur Généraliste",
		["Gestion de projet", "AutoCAD", "Analyse de données", "Qualité", "Lean", "Anglais technique"],
		"Ingénieur méthodique et orienté résultats, expérimenté en conduite de projets techniques complexes."),
	P("chef-projet", "Chef de projet", "#DC2626", MONTSERRAT, INTER, "Chef de Projet",
		["Agile/Scrum", "Planification", "Budget", "Jira", "Gestion des risques", "Communication"],
		"Chef de projet certifié, habitué à piloter des équipes pluridisciplinaires et à livrer dans les délais."),
	P("consultant", "Consultant", "#0F172A", PLAYFAIR, INTER, "Consultant en Stratégie",
		["Analyse stratégique", "Conduite du changement", "Ateliers", "PowerPoint", "Benchmark", "Restitution"],
		"Consultant analytique et orienté client, expert en cadrage, diagnostic et recommandations actionnables."),
	P("ux", "UX Designer", "#0EA5E9", POPPINS, INTER, "UX Researcher / Product Designer",
		["UX Research", "Wireframing", "Tests utilisateurs", "Figma", "Design Thinking", "Accessibilité"],
		"Designer UX centré utilisateur : recherche, prototypage et itération pour des produits utiles et désirables."),
	P("architecte", "Architecte", "#57534E", PLAYFAIR, INTER, "Architecte DE-HMONP",
		["Conception", "AutoCAD/Revit", "Suivi de chantier", "Permis de construire", "BIM", "Maquettes 3D"],
		"Architecte créatif et rigoureux, de l'esquisse à la livraison, attentif aux usages et aux contraintes."),
	P("avocat", "Avocat", "#44403C", GEORGIA, GEORGIA, "Avocat au Barreau",
		["Droit des affaires", "Plaidoirie", "Rédaction d'actes", "Contentieux", "Conseil", "Négociation"],
		"Avocat engagé et méthodique, alliant expertise juridique pointue et sens du conseil stratégique."),
	P("medecin", "Médecin", "#0E7490", LATO(), INTER, "Médecin Généraliste",
		["Diagnostic", "Médecine préventive", "Urgences", "Suivi patient", "Télémédecine", "Recherche clinique"],
		"Médecin attentif et rigoureux, engagé pour un accompagnement humain et une médecine fondée sur les preuves."),
	P("data", "Data Analyst", "#9333EA", INTER, INTER, "Data Analyst",
		["SQL", "Python", "Power BI", "Tableau", "Statistiques", "Data Storytelling"],
		"Analyste de données orienté impact : je transforme des données brutes en décisions actionnables."),
	P("devops", "DevOps", "#EA580C", MONO, INTER, "Ingénieur DevOps / SRE",
		["Kubernetes", "Terraform", "CI/CD", "AWS/GCP", "Monitoring", "Linux"],
		"Ingénieur DevOps passionné d'automatisation, de fiabilité et de culture d'amélioration continue."),
	P("startup", "Startup", "#F43F5E", SORA(), INTER, "Co-fondateur / Employé early-stage",
		["Product Management", "Growth", "No-code", "Pitch", "Lean Startup", "Polyvalence"],
		"Profil entrepreneurial polyvalent, habitué à construire vite, mesurer et itérer avec des ressources limitées."),
	P("infographiste", "Infographiste", "#C026D3", POPPINS, INTER, "Infographiste / Graphiste",
		["Photoshop", "Illustrator", "InDesign", "Identité visuelle", "Print & Web", "Motion Design"],
		"Graphiste créatif maîtrisant la chaîne graphique complète, du concept à la production print et digitale."),
];

function LATO() {
	return "'Lato', sans-serif";
}
function NUNITO() {
	return "'Nunito', sans-serif";
}
function RALEWAY() {
	return "'Raleway', sans-serif";
}
function SORA() {
	return "'Sora', sans-serif";
}

const LAYOUT_VARIANTS: { key: LayoutKey; label: string; description: string }[] = [
	{ key: "sidebar", label: "Sidebar", description: "Sidebar colorée à gauche, contenu à droite." },
	{ key: "banner", label: "Banner", description: "Bandeau d'en-tête, deux colonnes classiques." },
	{ key: "colonne", label: "Colonne ATS", description: "Une colonne sobre, idéal ATS." },
	{ key: "accent", label: "Accent", description: "Filet d'accent, deux colonnes aérées." },
	{ key: "creative", label: "Créatif", description: "En-tête teinté, mise en page asymétrique." },
];

/* Templates inspirés d'écoles et d'entreprises + styles éditoriaux */
type Branded = {
	id: string;
	name: string;
	category: string;
	description: string;
	primary: string;
	fontHeading: string;
	fontBody: string;
	layoutKey: LayoutKey;
};

const BRANDED: Branded[] = [
	{ id: "harvard", name: "Harvard", category: "Écoles & entreprises", description: "Classique académique serif, une colonne ATS.", primary: "#A51C30", fontHeading: GEORGIA, fontBody: GEORGIA, layoutKey: "colonne" },
	{ id: "stanford", name: "Stanford", category: "Écoles & entreprises", description: "Sobriété académique, accent cardinal.", primary: "#8C1515", fontHeading: MERRIWEATHER, fontBody: INTER, layoutKey: "accent" },
	{ id: "oxford", name: "Oxford", category: "Écoles & entreprises", description: "Élégance britannique, bleu profond.", primary: "#002147", fontHeading: PLAYFAIR, fontBody: GEORGIA, layoutKey: "colonne" },
	{ id: "google", name: "Google", category: "Écoles & entreprises", description: "Clair, coloré et lisible.", primary: "#4285F4", fontHeading: POPPINS, fontBody: ROBOTO, layoutKey: "banner" },
	{ id: "apple", name: "Apple", category: "Écoles & entreprises", description: "Minimalisme premium, noir et blanc.", primary: "#1D1D1F", fontHeading: INTER, fontBody: INTER, layoutKey: "colonne" },
	{ id: "microsoft", name: "Microsoft", category: "Écoles & entreprises", description: "Corporate moderne, bleu métro.", primary: "#0078D4", fontHeading: INTER, fontBody: INTER, layoutKey: "banner" },
	{ id: "amazon", name: "Amazon", category: "Écoles & entreprises", description: "Orienté résultats, accents orange.", primary: "#FF9900", fontHeading: INTER, fontBody: ROBOTO, layoutKey: "accent" },
	{ id: "meta", name: "Meta", category: "Écoles & entreprises", description: "Tech moderne, bleu électrique.", primary: "#0866FF", fontHeading: SORA(), fontBody: INTER, layoutKey: "sidebar" },
	{ id: "ats-strict", name: "ATS Strict", category: "Styles", description: "Zéro fioriture — maximise le parsing ATS.", primary: "#111111", fontHeading: "Arial, sans-serif", fontBody: "Arial, sans-serif", layoutKey: "colonne" },
	{ id: "scandinave", name: "Scandinave", category: "Styles", description: "Épuré nordique, tons froids et aérés.", primary: "#5B7C99", fontHeading: "'Work Sans', sans-serif", fontBody: "'Work Sans', sans-serif", layoutKey: "colonne" },
	{ id: "japonais", name: "Japonais", category: "Styles", description: "Minimalisme zen, beaucoup d'espace blanc.", primary: "#B91C1C", fontHeading: "'Noto Sans', sans-serif", fontBody: "'Noto Sans', sans-serif", layoutKey: "colonne" },
	{ id: "premium", name: "Premium", category: "Styles", description: "Or et noir, positionnement haut de gamme.", primary: "#B8860B", fontHeading: PLAYFAIR, fontBody: INTER, layoutKey: "banner" },
	{ id: "infographique", name: "Infographique", category: "Styles", description: "Visuel et dense : jauges, barres, icônes.", primary: "#06B6D4", fontHeading: POPPINS, fontBody: INTER, layoutKey: "sidebar" },
	{ id: "minimaliste", name: "Minimaliste", category: "Styles", description: "Typographie pure, aucun ornement.", primary: "#18181B", fontHeading: INTER, fontBody: INTER, layoutKey: "colonne" },
];

/* Les 5 templates classiques (compatibilité + variété de layouts) */
const CLASSICS: Template[] = [
	{
		id: "minimal", name: "Minimal", category: "Classiques",
		description: "Une colonne, typographie pure, noir & blanc.",
		theme: makeTheme("#1A1D21", INTER, INTER), layoutKey: "colonne", seed: DEFAULT_SEED,
	},
	{
		id: "corporate", name: "Corporate", category: "Classiques",
		description: "Bandeau d'en-tête, deux colonnes classiques.",
		theme: makeTheme("#1F4E79", GEORGIA, ROBOTO), layoutKey: "banner", seed: DEFAULT_SEED,
	},
	{
		id: "developer", name: "Developer", category: "Classiques",
		description: "Accents monospace, tags techniques en avant.",
		theme: makeTheme("#16A34A", MONO, INTER), layoutKey: "accent", seed: DEFAULT_SEED,
	},
	{
		id: "creative", name: "Creative", category: "Classiques",
		description: "Asymétrique, couleur forte, mise en page libre.",
		theme: makeTheme("#E11D62", INTER, INTER), layoutKey: "creative", seed: DEFAULT_SEED,
	},
	{
		id: "sidebar-modern", name: "Modern sidebar", category: "Classiques",
		description: "Sidebar colorée à gauche, contenu aéré à droite.",
		theme: makeTheme("#4F46E5", INTER, INTER), layoutKey: "sidebar", seed: DEFAULT_SEED,
	},
];

const PRO_TEMPLATES: Template[] = PROFESSIONS.flatMap((p) =>
	LAYOUT_VARIANTS.map((v) => ({
		id: `${p.key}-${v.key}`,
		name: `${p.name} — ${v.label}`,
		category: p.name,
		description: v.description,
		theme: makeTheme(p.color, p.fontHeading, p.fontBody),
		layoutKey: v.key,
		seed: p.seed,
	})),
);

const BRANDED_TEMPLATES: Template[] = BRANDED.map((b) => ({
	id: b.id,
	name: b.name,
	category: b.category,
	description: b.description,
	theme: makeTheme(b.primary, b.fontHeading, b.fontBody),
	layoutKey: b.layoutKey,
	seed: DEFAULT_SEED,
}));

const BLANK_TEMPLATE: Template = {
	id: "blank",
	name: "Page blanche",
	category: "Classiques",
	description: "Partez de zéro et construisez votre propre design.",
	theme: makeTheme("#4F46E5", INTER, INTER),
	layoutKey: "colonne",
	seed: DEFAULT_SEED,
};

// Modèles premium/luxe (typographies élégantes, palettes raffinées, layouts riches).
type LuxeDef = {
	id: string;
	name: string;
	description: string;
	primary: string;
	fontHeading: string;
	fontBody: string;
	layoutKey: LayoutKey;
	page?: string;
	text?: string;
	muted?: string;
};

const LUXE: LuxeDef[] = [
	{ id: "luxe-emeraude", name: "Émeraude & Or", description: "Vert profond, serif élégant, fond crème.", primary: "#0B6E4F", fontHeading: PLAYFAIR, fontBody: LATO_F, layoutKey: "elegant", page: "#FBFAF5", text: "#20261F" },
	{ id: "luxe-marine", name: "Marine Prestige", description: "Bleu nuit, bandeau latéral, allure exécutive.", primary: "#16233F", fontHeading: CORMORANT, fontBody: INTER, layoutKey: "duo" },
	{ id: "luxe-bordeaux", name: "Bordeaux Élégant", description: "Bordeaux feutré, éditorial raffiné.", primary: "#6E1423", fontHeading: LORA, fontBody: INTER, layoutKey: "elegant", page: "#FCF9F6", text: "#241318" },
	{ id: "luxe-foret", name: "Forêt Profonde", description: "Vert forêt, sidebar, sobriété chic.", primary: "#14342B", fontHeading: CORMORANT, fontBody: LATO_F, layoutKey: "sidebar" },
	{ id: "luxe-violet", name: "Violet Royal", description: "Violet profond, bicolore, prestige.", primary: "#3B0764", fontHeading: PLAYFAIR, fontBody: RALEWAY_F, layoutKey: "duo" },
	{ id: "luxe-cuivre", name: "Anthracite Cuivre", description: "Cuivre chaud, accent latéral discret.", primary: "#B07040", fontHeading: MONTSERRAT, fontBody: INTER, layoutKey: "accent", text: "#221F1C" },
	{ id: "luxe-rose", name: "Rose Poudré", description: "Rose poudré doux, mise en page créative.", primary: "#B76E79", fontHeading: CORMORANT, fontBody: LATO_F, layoutKey: "creative", page: "#FDF8F7" },
	{ id: "luxe-nuit", name: "Bleu Nuit Exécutif", description: "En-tête bleu nuit, deux colonnes nettes.", primary: "#0F1E3D", fontHeading: PLAYFAIR, fontBody: INTER, layoutKey: "banner" },
	{ id: "luxe-sauge", name: "Sauge Élégant", description: "Vert sauge apaisant, éditorial doux.", primary: "#5E7C63", fontHeading: GARAMOND, fontBody: LATO_F, layoutKey: "elegant", page: "#FAFBF7", text: "#232A24" },
	{ id: "luxe-terracotta", name: "Terracotta Chic", description: "Terracotta chaleureux, bicolore moderne.", primary: "#B04A2F", fontHeading: LORA, fontBody: RALEWAY_F, layoutKey: "duo", page: "#FDF9F6" },
	{ id: "luxe-turquoise", name: "Turquoise Raffiné", description: "Sarcelle profond, sidebar lumineuse.", primary: "#0E6E78", fontHeading: PLAYFAIR, fontBody: LATO_F, layoutKey: "sidebar" },
	{ id: "luxe-champagne", name: "Or Champagne", description: "Doré champagne, en-tête raffiné, crème.", primary: "#A9873F", fontHeading: CORMORANT, fontBody: INTER, layoutKey: "banner", page: "#FCFAF4", text: "#2A2417" },
	{ id: "luxe-ivoire", name: "Ivoire & Encre", description: "Encre bleu-noir sur ivoire, classique.", primary: "#1A1A2E", fontHeading: BASKERVILLE, fontBody: INTER, layoutKey: "elegant", page: "#F7F5EF", text: "#1A1A2E" },
	{ id: "luxe-onyx", name: "Onyx Or", description: "Sidebar noir onyx, accents dorés.", primary: "#161616", fontHeading: PLAYFAIR, fontBody: RALEWAY_F, layoutKey: "sidebar" },
	// En-tête photo (style bannière Canva)
	{ id: "luxe-header-marine", name: "Bannière Marine", description: "En-tête bleu nuit, photo qui déborde.", primary: "#122A4A", fontHeading: PLAYFAIR, fontBody: INTER, layoutKey: "header" },
	{ id: "luxe-header-emeraude", name: "Bannière Émeraude", description: "En-tête vert émeraude, photo ronde.", primary: "#0C6B57", fontHeading: CORMORANT, fontBody: LATO_F, layoutKey: "header" },
	{ id: "luxe-header-plum", name: "Bannière Prune", description: "En-tête prune profond, chic.", primary: "#5B2A4A", fontHeading: PLAYFAIR, fontBody: RALEWAY_F, layoutKey: "header" },
	{ id: "luxe-header-copper", name: "Bannière Cuivre", description: "En-tête cuivre chaleureux, moderne.", primary: "#A45A2A", fontHeading: MONTSERRAT, fontBody: INTER, layoutKey: "header", page: "#FDFaf6" },
	{ id: "luxe-header-noir", name: "Bannière Onyx", description: "En-tête noir intense, prestige.", primary: "#17181C", fontHeading: PLAYFAIR, fontBody: LATO_F, layoutKey: "header" },
	// Angles géométriques
	{ id: "luxe-corner-or", name: "Angles Or", description: "Cadres d'angle dorés, sobriété luxe.", primary: "#A9873F", fontHeading: CORMORANT, fontBody: INTER, layoutKey: "corner", page: "#FCFAF4", text: "#2A2417" },
	{ id: "luxe-corner-marine", name: "Angles Marine", description: "Cadres d'angle bleu nuit, exécutif.", primary: "#16233F", fontHeading: PLAYFAIR, fontBody: INTER, layoutKey: "corner" },
	{ id: "luxe-corner-emeraude", name: "Angles Émeraude", description: "Cadres d'angle vert profond, élégant.", primary: "#0B5E45", fontHeading: GARAMOND, fontBody: LATO_F, layoutKey: "corner", page: "#FAFBF7" },
	{ id: "luxe-corner-bordeaux", name: "Angles Bordeaux", description: "Cadres d'angle bordeaux, raffiné.", primary: "#6E1423", fontHeading: LORA, fontBody: INTER, layoutKey: "corner", page: "#FCF9F6" },
	{ id: "luxe-graphite", name: "Graphite Sauge", description: "Bicolore graphite & sauge, moderne.", primary: "#39463F", fontHeading: CORMORANT, fontBody: RALEWAY_F, layoutKey: "duo" },
];

const LUXE_TEMPLATES: Template[] = LUXE.map((l) => ({
	id: l.id,
	name: l.name,
	category: "Luxe ✨",
	description: l.description,
	theme: makeLuxeTheme(l.primary, l.fontHeading, l.fontBody, {
		page: l.page,
		text: l.text,
		muted: l.muted,
	}),
	layoutKey: l.layoutKey,
	seed: DEFAULT_SEED,
}));

// Modèles « Créatif » avec décors courbes SVG (vagues, blobs, arches, points).
const CREATIF: LuxeDef[] = [
	{ id: "cre-vague-corail", name: "Vague Corail", description: "En-tête corail terminé en vague.", primary: "#F0654A", fontHeading: POPPINS, fontBody: INTER, layoutKey: "wavehead" },
	{ id: "cre-vague-ocean", name: "Vague Océan", description: "En-tête bleu océan, transition courbe.", primary: "#2E86AB", fontHeading: MONTSERRAT, fontBody: INTER, layoutKey: "wavehead" },
	{ id: "cre-vague-menthe", name: "Vague Menthe", description: "En-tête vert menthe, vague douce.", primary: "#12A594", fontHeading: POPPINS, fontBody: LATO_F, layoutKey: "wavehead" },
	{ id: "cre-vague-indigo", name: "Vague Indigo", description: "En-tête indigo, vague élégante.", primary: "#4F46E5", fontHeading: MONTSERRAT, fontBody: INTER, layoutKey: "wavehead" },
	{ id: "cre-blob-lavande", name: "Blob Lavande", description: "Formes organiques lavande en coins.", primary: "#7C6BAF", fontHeading: POPPINS, fontBody: INTER, layoutKey: "organic" },
	{ id: "cre-blob-corail", name: "Blob Corail", description: "Blobs corail doux, style créatif.", primary: "#F0654A", fontHeading: POPPINS, fontBody: LATO_F, layoutKey: "organic" },
	{ id: "cre-blob-sauge", name: "Blob Sauge", description: "Blobs vert sauge, ambiance nature.", primary: "#5E8B6E", fontHeading: RALEWAY_F, fontBody: INTER, layoutKey: "organic" },
	{ id: "cre-arche-sable", name: "Arche Sable", description: "Arche dorée centrée, symétrique.", primary: "#C29A5B", fontHeading: CORMORANT, fontBody: INTER, layoutKey: "arch", page: "#FCFAF4", text: "#2A2417" },
	{ id: "cre-arche-marine", name: "Arche Marine", description: "Arche bleu nuit, en-tête centré.", primary: "#1B3A5B", fontHeading: PLAYFAIR, fontBody: INTER, layoutKey: "arch" },
	{ id: "cre-arche-rose", name: "Arche Rosée", description: "Arche rose poudré, douceur.", primary: "#CC7F87", fontHeading: CORMORANT, fontBody: LATO_F, layoutKey: "arch", page: "#FDF8F7" },
	{ id: "cre-points-emeraude", name: "Points Émeraude", description: "Sidebar émeraude + motif de points.", primary: "#0C6B57", fontHeading: POPPINS, fontBody: INTER, layoutKey: "dotside" },
	{ id: "cre-points-prune", name: "Points Prune", description: "Sidebar prune + points géométriques.", primary: "#6D28D9", fontHeading: MONTSERRAT, fontBody: INTER, layoutKey: "dotside" },
];

const CREATIF_TEMPLATES: Template[] = CREATIF.map((l) => ({
	id: l.id,
	name: l.name,
	category: "Créatif ✨",
	description: l.description,
	theme: makeLuxeTheme(l.primary, l.fontHeading, l.fontBody, {
		page: l.page,
		text: l.text,
		muted: l.muted,
	}),
	layoutKey: l.layoutKey,
	seed: DEFAULT_SEED,
}));

export const TEMPLATE_LIST: Template[] = [
	BLANK_TEMPLATE,
	...LUXE_TEMPLATES,
	...CREATIF_TEMPLATES,
	...CLASSICS,
	...BRANDED_TEMPLATES,
	...PRO_TEMPLATES,
];
export const TEMPLATE_CATEGORIES = [
	"Luxe ✨",
	"Créatif ✨",
	"Classiques",
	"Écoles & entreprises",
	"Styles",
	...PROFESSIONS.map((p) => p.name),
];

export function getTemplate(id: string): Template {
	return TEMPLATE_LIST.find((t) => t.id === id) ?? CLASSICS[0];
}

export function searchTemplates(query: string, category: string | null): Template[] {
	const q = query.trim().toLowerCase();
	return TEMPLATE_LIST.filter(
		(t) =>
			(!category || t.category === category) &&
			(!q || t.name.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)),
	);
}

export function runLayout(layoutKey: LayoutKey, sections: Section[], primary: string): LayoutResult {
	return ENGINES[layoutKey](sections, primary);
}

// Template « page blanche » : juste le nom, pour construire son propre design.
function createBlankCV(name: string): CV {
	const now = new Date().toISOString();
	const personal = defaultSectionOfType("personal");
	return {
		version: "2.0",
		id: uid(),
		name,
		template: "blank",
		createdAt: now,
		updatedAt: now,
		pages: 1,
		pageFormat: "a4",
		pageNumbers: false,
		sections: [personal],
		frames: [{ id: uid(), ref: personal.id, x: M, y: M, w: CW, h: 90, page: 0, style: { hideTitle: true } }],
		decor: [],
		theme: makeTheme("#4F46E5", INTER, INTER),
	};
}

export function createCV(name: string, templateId: string): CV {
	if (templateId === "blank") return createBlankCV(name);
	const template = getTemplate(templateId);
	const sections = defaultSections(template.seed, photoShapeFor(template.layoutKey));
	const { frames, decor } = runLayout(template.layoutKey, sections, template.theme.primary);
	const now = new Date().toISOString();
	return {
		version: "2.0",
		id: uid(),
		name,
		template: template.id,
		createdAt: now,
		updatedAt: now,
		pages: 1,
		pageFormat: "a4",
		pageNumbers: false,
		sections,
		frames,
		decor,
		theme: { ...template.theme },
	};
}

// Construit un modèle réutilisable (avec instantané complet) à partir d'un CV.
export function cvToUserTemplate(cv: CV, name: string): UserTemplate {
	return {
		id: `user-${uid()}`,
		name,
		theme: structuredClone(cv.theme),
		pageFormat: cv.pageFormat,
		decor: structuredClone(cv.decor),
		frameSpecs: cv.frames.map((f) => {
			const section = cv.sections.find((s) => s.id === f.ref);
			return {
				type: section?.type ?? "custom",
				x: f.x,
				y: f.y,
				w: f.w,
				h: f.h,
				page: f.page ?? 0,
				style: f.style ? structuredClone(f.style) : undefined,
			};
		}),
		snapshot: {
			sections: structuredClone(cv.sections),
			frames: structuredClone(cv.frames),
			decor: structuredClone(cv.decor),
			theme: structuredClone(cv.theme),
			pages: cv.pages,
			pageFormat: cv.pageFormat,
		},
	};
}

export function createCVFromUserTemplate(name: string, ut: UserTemplate): CV {
	const now = new Date().toISOString();
	// Instantané complet (template importé d'un PDF) : on clone tout le design.
	if (ut.snapshot) {
		const snap = structuredClone(ut.snapshot);
		const idMap = new Map<string, string>();
		const sections = snap.sections.map((s) => {
			const nid = uid();
			idMap.set(s.id, nid);
			return { ...s, id: nid, blocks: s.blocks.map((b) => ({ ...b, id: uid() })) };
		});
		const frames = snap.frames.map((f) => ({
			...f,
			id: uid(),
			ref: idMap.get(f.ref) ?? f.ref,
		}));
		return {
			version: "2.0",
			id: uid(),
			name,
			template: ut.id,
			createdAt: now,
			updatedAt: now,
			pages: snap.pages,
			pageFormat: snap.pageFormat,
			pageNumbers: false,
			sections,
			frames,
			decor: snap.decor,
			theme: snap.theme,
		};
	}
	const sections: Section[] = [];
	const frames: Frame[] = [];
	let pages = 1;
	for (const spec of ut.frameSpecs) {
		const section = defaultSectionOfType(spec.type);
		sections.push(section);
		frames.push({
			id: uid(),
			ref: section.id,
			x: spec.x,
			y: spec.y,
			w: spec.w,
			h: spec.h,
			page: spec.page,
			style: spec.style ? { ...spec.style } : undefined,
		});
		pages = Math.max(pages, spec.page + 1);
	}
	return {
		version: "2.0",
		id: uid(),
		name,
		template: ut.id,
		createdAt: now,
		updatedAt: now,
		pages,
		pageFormat: ut.pageFormat,
		pageNumbers: false,
		sections,
		frames,
		decor: structuredClone(ut.decor),
		theme: { ...ut.theme },
	};
}
