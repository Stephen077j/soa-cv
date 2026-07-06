export type BlockKind =
	| "title"
	| "text"
	| "list"
	| "tags"
	| "divider"
	| "rating"
	| "bar"
	| "gauge"
	| "dots"
	| "timeline"
	| "quote"
	| "stat"
	| "photo"
	| "icon"
	| "qrcode"
	| "shape"
	| "deco";

export type ShapeKind =
	| "line"
	| "line-double"
	| "line-dotted"
	| "rect"
	| "circle"
	| "badge"
	| "wave"
	| "blob"
	| "triangle"
	| "diagonal"
	| "halfcircle"
	| "hexagon"
	| "octagon"
	| "diamond"
	| "arc"
	| "ribbon";
export type PhotoShape =
	| "circle"
	| "square"
	| "rounded"
	| "hexagon"
	| "octagon"
	| "blob"
	| "wave"
	| "drop"
	| "polaroid"
	| "asymmetric";

export type TitleStyle =
	| "default"
	| "bar"
	| "band"
	| "underline"
	| "plain"
	| "boxed";

export type Block = {
	id: string;
	kind: BlockKind;
	text?: string; // title/text, libellé bar/icon/badge/gauge, URL qrcode
	items?: string[]; // list/tags/timeline
	value?: number; // rating (0–5), bar/gauge (0–100)
	icon?: string; // nom lucide/marque ou caractère emoji
	iconLib?: "lucide" | "emoji" | "brand";
	iconColor?: string; // icônes et formes
	iconSize?: number;
	iconRotation?: number;
	iconStroke?: number; // épaisseur de contour (lucide)
	src?: string; // photo (dataURL)
	shape?: ShapeKind | PhotoShape;
	deco?: string; // id d'illustration décorative (decoAssets)
	listStyle?: "disc" | "square" | "diamond" | "star" | "check" | "decimal";
	zoom?: number; // photo : 1–3
	offsetX?: number; // photo : -50–50 (%)
	offsetY?: number;
	flipH?: boolean;
	flipV?: boolean;
	brightness?: number; // % (100 = neutre)
	contrast?: number;
	saturate?: number;
};

export type SectionType =
	| "personal"
	| "profile"
	| "contact"
	| "experience"
	| "education"
	| "skills"
	| "languages"
	| "certifications"
	| "projects"
	| "publications"
	| "awards"
	| "volunteer"
	| "interests"
	| "references"
	| "social"
	| "portfolio"
	| "custom"
	| "element";

export type Section = {
	id: string;
	type: SectionType;
	title: string;
	blocks: Block[];
};

export type TextAlign = "left" | "center" | "right" | "justify";

export type FrameStyle = {
	fontSize?: number;
	fontFamily?: string;
	color?: string;
	background?: string;
	align?: TextAlign;
	hideTitle?: boolean;
	bold?: boolean;
	italic?: boolean;
	underline?: boolean;
	uppercase?: boolean;
	letterSpacing?: number;
	lineHeight?: number;
	opacity?: number; // 0–100
	rotation?: number; // degrés
	radius?: number;
	padding?: number;
	borderWidth?: number;
	borderColor?: string;
	borderStyle?: "solid" | "dashed" | "dotted";
	shadow?: boolean;
	gradient?: { from: string; to: string; angle: number };
	titleStyle?: TitleStyle;
};

export type Frame = {
	id: string;
	ref: string;
	x: number;
	y: number;
	w: number;
	h: number;
	page?: number;
	locked?: boolean;
	hidden?: boolean;
	group?: string; // identifiant de groupe (grouper/dégrouper)
	componentId?: string; // instance liée à un composant de la bibliothèque
	textStyleId?: string; // lié à un style de texte global
	constraintX?: "left" | "right" | "center" | "stretch"; // ancrage au resize de page
	constraintY?: "top" | "bottom" | "center";
	style?: FrameStyle;
};

// Style de texte global (type « text style » de Figma) : réutilisable et lié.
export type TextStyle = {
	id: string;
	name: string;
	fontFamily?: string;
	fontSize: number;
	bold?: boolean;
	italic?: boolean;
	uppercase?: boolean;
	color?: string;
	letterSpacing?: number;
	lineHeight?: number;
};

export type DecorShape =
	| "rect"
	| "wave"
	| "wave-top"
	| "blob"
	| "blob2"
	| "circle"
	| "arc"
	| "halfcircle"
	| "triangle"
	| "diagonal"
	| "ribbon"
	| "leaf"
	| "dots"
	| "grid"
	| "gradient";

export type Decor = {
	x: number;
	y: number;
	w: number;
	h: number;
	color: string;
	page?: number;
	shape?: DecorShape; // défaut : rectangle
	color2?: string; // fin de dégradé / points secondaires
	opacity?: number; // 0–1
	rotate?: number; // degrés
	bg?: boolean; // motif de fond pleine page (remplaçable/supprimable)
};

export type Theme = {
	fontHeading: string;
	fontBody: string;
	primary: string;
	text: string;
	muted: string;
	pageBackground: string;
	baseSize: number;
	lineHeight: number;
};

export type PageFormat = "a4" | "letter";

export type CV = {
	version: "1.0" | "2.0";
	id: string;
	name: string;
	template: string;
	createdAt: string;
	updatedAt: string;
	favorite?: boolean;
	archived?: boolean;
	pages: number;
	pageFormat: PageFormat;
	pageNumbers?: boolean;
	jobTarget?: string;
	textStyles?: TextStyle[];
	sections: Section[];
	frames: Frame[];
	decor: Decor[];
	theme: Theme;
};

// Composant réutilisable : un bloc enregistré pour être réinséré à volonté.
export type Component = {
	id: string;
	name: string;
	section: Section;
	w: number;
	h: number;
	style?: FrameStyle;
};

export type UserTemplate = {
	id: string;
	name: string;
	theme: Theme;
	pageFormat: PageFormat;
	frameSpecs: {
		type: SectionType;
		x: number;
		y: number;
		w: number;
		h: number;
		page: number;
		style?: FrameStyle;
	}[];
	decor: Decor[];
	// Instantané complet (design importé) : préserve contenu + photo + graphismes.
	snapshot?: {
		sections: Section[];
		frames: Frame[];
		decor: Decor[];
		theme: Theme;
		pages: number;
		pageFormat: PageFormat;
	};
	preview?: string; // vignette dataURL optionnelle
};

export const PAGE_SIZES: Record<PageFormat, { w: number; h: number; label: string }> = {
	a4: { w: 794, h: 1123, label: "A4" },
	letter: { w: 816, h: 1056, label: "Letter" },
};

export const MARGIN = 48;

export function pageSize(cv: Pick<CV, "pageFormat">): { w: number; h: number } {
	return PAGE_SIZES[cv.pageFormat] ?? PAGE_SIZES.a4;
}

export const uid = () => Math.random().toString(36).slice(2, 10);
